/**
 * Unit tests for BannerModule
 * Validates: Requirements 1.1, 1.2, 2.1–2.6
 */
const { BannerModule, ModalModule, StateManager, PRIVACY_CATEGORIES } = require("../consent.js");

function setupDOM() {
  document.body.innerHTML = `
    <div id="consent-banner" class="consent-banner hidden" role="region" aria-label="Cookie consent">
      <div class="consent-banner__inner">
        <div class="consent-banner__text">
          <h2 class="consent-banner__heading">We Care About Your Privacy</h2>
        </div>
        <div class="consent-banner__actions">
          <button id="btn-reject-all-banner">Reject All</button>
          <button id="btn-cookie-settings">Cookie Settings</button>
          <button id="btn-accept-cookies">Accept Cookies</button>
        </div>
      </div>
    </div>
    <div id="preferences-modal" class="preferences-modal hidden" role="dialog" aria-modal="true" aria-labelledby="modal-heading">
      <div class="preferences-modal__dialog">
        <h2 id="modal-heading">Cookie Preferences</h2>
        ${PRIVACY_CATEGORIES.map(
    (cat) => `
          <div class="category-item">
            <button class="toggle-control" role="switch" aria-checked="false"
              aria-label="${cat.name}" data-category="${cat.key}">
              <span class="toggle-control__knob"></span>
            </button>
          </div>`
  ).join("")}
        <button id="btn-reject-all-modal">Reject All</button>
        <button id="btn-confirm-choices">Confirm My Choices</button>
      </div>
    </div>
  `;
}

describe("BannerModule", () => {
  beforeEach(() => {
    setupDOM();
    localStorage.clear();
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  describe("show()", () => {
    test("removes the hidden class from the banner", () => {
      const banner = document.getElementById("consent-banner");
      expect(banner.classList.contains("hidden")).toBe(true);
      BannerModule.show();
      expect(banner.classList.contains("hidden")).toBe(false);
    });

    test("does not throw if banner element is missing", () => {
      document.body.innerHTML = "";
      expect(() => BannerModule.show()).not.toThrow();
    });
  });

  describe("hide()", () => {
    test("adds the hidden class to the banner", () => {
      const banner = document.getElementById("consent-banner");
      banner.classList.remove("hidden");
      BannerModule.hide();
      expect(banner.classList.contains("hidden")).toBe(true);
    });

    test("does not throw if banner element is missing", () => {
      document.body.innerHTML = "";
      expect(() => BannerModule.hide()).not.toThrow();
    });
  });

  describe("init()", () => {
    test("does not throw when called", () => {
      expect(() => BannerModule.init()).not.toThrow();
    });

    test("does not throw if button elements are missing", () => {
      document.body.innerHTML = "";
      expect(() => BannerModule.init()).not.toThrow();
    });
  });

  describe("Accept Cookies button", () => {
    test("saves all-accepted state and hides banner", () => {
      BannerModule.init();
      const banner = document.getElementById("consent-banner");
      banner.classList.remove("hidden");

      document.getElementById("btn-accept-cookies").click();

      expect(banner.classList.contains("hidden")).toBe(true);

      const state = StateManager.getConsentState();
      expect(state).not.toBeNull();
      for (const cat of PRIVACY_CATEGORIES) {
        expect(state[cat.key]).toBe(true);
      }
    });
  });

  describe("Reject All button (banner)", () => {
    test("saves all-rejected state and hides banner", () => {
      BannerModule.init();
      const banner = document.getElementById("consent-banner");
      banner.classList.remove("hidden");

      document.getElementById("btn-reject-all-banner").click();

      expect(banner.classList.contains("hidden")).toBe(true);

      const state = StateManager.getConsentState();
      expect(state).not.toBeNull();
      for (const cat of PRIVACY_CATEGORIES) {
        expect(state[cat.key]).toBe(false);
      }
    });
  });

  describe("Cookie Settings button", () => {
    test("hides banner and shows preferences modal", () => {
      BannerModule.init();
      ModalModule.init();
      const banner = document.getElementById("consent-banner");
      const modal = document.getElementById("preferences-modal");
      banner.classList.remove("hidden");

      document.getElementById("btn-cookie-settings").click();

      expect(banner.classList.contains("hidden")).toBe(true);
      expect(modal.classList.contains("hidden")).toBe(false);
    });

    test("does not save any consent state", () => {
      BannerModule.init();
      ModalModule.init();
      const banner = document.getElementById("consent-banner");
      banner.classList.remove("hidden");

      document.getElementById("btn-cookie-settings").click();

      expect(StateManager.getConsentState()).toBeNull();
    });
  });
});
