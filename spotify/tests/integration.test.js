/**
 * Integration tests for full consent flows.
 *
 * Validates: Requirements 1.1, 1.2, 2.1–2.6, 6.4, 6.5
 *
 * "Reload" is simulated by clearing the DOM, re-creating it, and re-initializing modules.
 */
const { StateManager, BannerModule, ModalModule, PRIVACY_CATEGORIES } = require("../consent.js");

function createDOM() {
  const categoriesHTML = PRIVACY_CATEGORIES.map(
    (cat) => `
    <div class="category-item">
      <div class="category-item__header">
        <h3 class="category-item__name">${cat.name}</h3>
        <button class="toggle-control" role="switch" aria-checked="false"
          aria-label="${cat.name}" data-category="${cat.key}">
          <span class="toggle-control__knob"></span>
        </button>
      </div>
      <p class="category-item__description">${cat.description}</p>
    </div>`
  ).join("");

  document.body.innerHTML = `
    <div id="consent-banner" class="consent-banner hidden" role="region" aria-label="Cookie consent">
      <div class="consent-banner__inner">
        <h2 class="consent-banner__heading">We Care About Your Privacy</h2>
        <div class="consent-banner__actions">
          <button id="btn-reject-all-banner">Reject All</button>
          <button id="btn-cookie-settings">Cookie Settings</button>
          <button id="btn-accept-cookies">Accept Cookies</button>
        </div>
      </div>
    </div>
    <div id="preferences-modal" class="preferences-modal hidden"
      role="dialog" aria-modal="true" aria-labelledby="modal-heading">
      <div class="preferences-modal__dialog">
        <h2 id="modal-heading">Cookie Preferences</h2>
        <div class="preferences-modal__categories">
          <div class="category-item category-item--always-active">
            <div class="category-item__header">
              <h3>Strictly Necessary Cookies</h3>
              <span class="always-active-label">Always Active</span>
            </div>
          </div>
          ${categoriesHTML}
        </div>
        <div class="preferences-modal__actions">
          <button id="btn-reject-all-modal">Reject All</button>
          <button id="btn-confirm-choices">Confirm My Choices</button>
        </div>
      </div>
    </div>
  `;
}

function simulateReload() {
  document.body.innerHTML = "";
  createDOM();
  BannerModule.init();
  ModalModule.init();
}

describe("Integration: Full Consent Flows", () => {
  beforeEach(() => {
    localStorage.clear();
    createDOM();
    BannerModule.init();
    ModalModule.init();
  });

  afterEach(() => {
    document.body.innerHTML = "";
    localStorage.clear();
  });

  describe("Accept Cookies flow", () => {
    test("page load → banner appears → Accept Cookies → banner closes → reload → no banner", () => {
      const banner = document.getElementById("consent-banner");

      expect(StateManager.hasConsentState()).toBe(false);
      BannerModule.show();
      expect(banner.classList.contains("hidden")).toBe(false);

      document.getElementById("btn-accept-cookies").click();

      expect(banner.classList.contains("hidden")).toBe(true);
      expect(StateManager.hasConsentState()).toBe(true);

      simulateReload();

      expect(StateManager.hasConsentState()).toBe(true);
      expect(document.getElementById("consent-banner").classList.contains("hidden")).toBe(true);
    });

    test("Accept Cookies saves all categories as true", () => {
      BannerModule.show();
      document.getElementById("btn-accept-cookies").click();

      const state = StateManager.getConsentState();
      for (const cat of PRIVACY_CATEGORIES) {
        expect(state[cat.key]).toBe(true);
      }
    });
  });

  describe("Reject All flow (banner)", () => {
    test("banner → Reject All → banner closes → reload → no banner, all rejected", () => {
      const banner = document.getElementById("consent-banner");
      BannerModule.show();
      expect(banner.classList.contains("hidden")).toBe(false);

      document.getElementById("btn-reject-all-banner").click();

      expect(banner.classList.contains("hidden")).toBe(true);

      simulateReload();

      expect(StateManager.hasConsentState()).toBe(true);
      expect(document.getElementById("consent-banner").classList.contains("hidden")).toBe(true);

      const state = StateManager.getConsentState();
      for (const cat of PRIVACY_CATEGORIES) {
        expect(state[cat.key]).toBe(false);
      }
    });
  });

  describe("Cookie Settings → Confirm My Choices flow", () => {
    test("banner → Cookie Settings → toggle categories → Confirm → reload → state preserved", () => {
      const banner = document.getElementById("consent-banner");
      BannerModule.show();

      document.getElementById("btn-cookie-settings").click();

      expect(banner.classList.contains("hidden")).toBe(true);
      const modal = document.getElementById("preferences-modal");
      expect(modal.classList.contains("hidden")).toBe(false);

      // All toggles should default to false
      const toggles = document.querySelectorAll(".toggle-control");
      toggles.forEach((t) => {
        expect(t.getAttribute("aria-checked")).toBe("false");
      });

      // Enable performance and targeting
      document.querySelector('[data-category="performanceCookies"]').click();
      document.querySelector('[data-category="targetingCookies"]').click();

      document.getElementById("btn-confirm-choices").click();

      expect(modal.classList.contains("hidden")).toBe(true);

      simulateReload();

      expect(StateManager.hasConsentState()).toBe(true);
      const state = StateManager.getConsentState();
      expect(state.performanceCookies).toBe(true);
      expect(state.functionalCookies).toBe(false);
      expect(state.targetingCookies).toBe(true);
      expect(state.socialMediaCookies).toBe(false);

      expect(document.getElementById("consent-banner").classList.contains("hidden")).toBe(true);
    });
  });

  describe("Cookie Settings → Reject All (modal) flow", () => {
    test("banner → Cookie Settings → Reject All → reload → all rejected", () => {
      BannerModule.show();
      document.getElementById("btn-cookie-settings").click();

      // Enable some toggles first
      document.querySelector('[data-category="performanceCookies"]').click();
      document.querySelector('[data-category="socialMediaCookies"]').click();

      document.getElementById("btn-reject-all-modal").click();

      simulateReload();

      const state = StateManager.getConsentState();
      for (const cat of PRIVACY_CATEGORIES) {
        expect(state[cat.key]).toBe(false);
      }
    });
  });

  describe("Modal defaults to OFF on first open", () => {
    test("opening modal with no prior state shows all toggles as false", () => {
      BannerModule.show();
      document.getElementById("btn-cookie-settings").click();

      const toggles = document.querySelectorAll(".toggle-control");
      toggles.forEach((toggle) => {
        expect(toggle.getAttribute("aria-checked")).toBe("false");
      });
    });
  });

  describe("Modal loads stored state on subsequent open", () => {
    test("opening modal after prior partial consent shows stored values", () => {
      const stored = {
        performanceCookies: true,
        functionalCookies: false,
        targetingCookies: false,
        socialMediaCookies: true,
        timestamp: Date.now()
      };
      StateManager.saveConsentState(stored);

      ModalModule.show();

      expect(
        document.querySelector('[data-category="performanceCookies"]').getAttribute("aria-checked")
      ).toBe("true");
      expect(
        document.querySelector('[data-category="functionalCookies"]').getAttribute("aria-checked")
      ).toBe("false");
      expect(
        document.querySelector('[data-category="socialMediaCookies"]').getAttribute("aria-checked")
      ).toBe("true");
    });
  });
});
