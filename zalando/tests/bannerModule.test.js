/**
 * Unit tests for BannerModule
 * Validates: Requirements 1.1, 1.2, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6
 */

const { StateManager, BannerModule, ModalModule } = require("../consent.js");

function setupBannerDOM() {
  document.body.innerHTML = `
    <section id="consent-banner" class="hidden" role="region" aria-label="Cookie consent notification">
      <h2>We'll tailor your experience</h2>
      <p>We use cookies to improve your experience on our site.</p>
      <div class="banner-buttons">
        <button id="btn-only-necessary" type="button">Only essential</button>
        <button id="btn-configure" type="button">Set preferences</button>
        <button id="btn-accept-all" type="button">Accept all</button>
      </div>
    </section>
  `;
}

describe("BannerModule", () => {
  beforeEach(() => {
    localStorage.clear();
    setupBannerDOM();
    jest.restoreAllMocks();
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  describe("Banner visibility on page load", () => {
    test("banner shows when no consent state exists (Req 1.1)", () => {
      BannerModule.init();
      const banner = document.getElementById("consent-banner");
      expect(banner.classList.contains("hidden")).toBe(false);
    });

    test("banner stays hidden when valid consent state exists (Req 1.2)", () => {
      // Store a valid consent state before init
      const validState = { performance: false, marketing: false, personalisation: false, social: false, timestamp: Date.now() };
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(validState));

      BannerModule.init();
      const banner = document.getElementById("consent-banner");
      expect(banner.classList.contains("hidden")).toBe(true);
    });

    test("banner shows when stored state is malformed JSON", () => {
      localStorage.setItem(StateManager.STORAGE_KEY, "not-valid-json{{{");
      BannerModule.init();
      const banner = document.getElementById("consent-banner");
      expect(banner.classList.contains("hidden")).toBe(false);
    });

    test("banner shows when stored state is missing required keys", () => {
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify({ performance: true }));
      BannerModule.init();
      const banner = document.getElementById("consent-banner");
      expect(banner.classList.contains("hidden")).toBe(false);
    });
  });

  describe('"Only Necessary" button (Req 2.1, 2.2, 2.6)', () => {
    test("saves all-false state and hides banner on success", () => {
      BannerModule.init();
      const banner = document.getElementById("consent-banner");
      // Banner should be visible (no prior consent)
      expect(banner.classList.contains("hidden")).toBe(false);

      document.getElementById("btn-only-necessary").click();

      // Banner should be hidden after successful save
      expect(banner.classList.contains("hidden")).toBe(true);

      // Verify saved state has all categories false
      const state = StateManager.getConsentState();
      expect(state).not.toBeNull();
      expect(state.performance).toBe(false);
      expect(state.marketing).toBe(false);
      expect(state.personalisation).toBe(false);
      expect(state.social).toBe(false);
      expect(state.timestamp).toBeGreaterThan(0);
    });

    test("banner remains visible on save failure (Req 2.6)", () => {
      BannerModule.init();
      const banner = document.getElementById("consent-banner");
      expect(banner.classList.contains("hidden")).toBe(false);

      // Mock localStorage.setItem to throw (simulating unavailable storage)
      const spy = jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("QuotaExceededError");
      });

      document.getElementById("btn-only-necessary").click();

      // Banner should remain visible because save failed
      expect(banner.classList.contains("hidden")).toBe(false);

      spy.mockRestore();
    });

    test("shows error indication on save failure", () => {
      BannerModule.init();

      const spy = jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("QuotaExceededError");
      });

      document.getElementById("btn-only-necessary").click();

      const banner = document.getElementById("consent-banner");
      // Check for error indication (consent-error class or error message element)
      const hasErrorClass = banner.classList.contains("consent-error");
      const hasErrorMessage = banner.querySelector(".banner-error-message") !== null;
      expect(hasErrorClass || hasErrorMessage).toBe(true);

      spy.mockRestore();
    });
  });

  describe('"Configure Cookies" button (Req 2.3, 2.4)', () => {
    test("hides banner and opens modal", () => {
      const showSpy = jest.spyOn(ModalModule, "show").mockImplementation(() => { });
      BannerModule.init();
      const banner = document.getElementById("consent-banner");
      expect(banner.classList.contains("hidden")).toBe(false);

      document.getElementById("btn-configure").click();

      // Banner should be hidden
      expect(banner.classList.contains("hidden")).toBe(true);
      // ModalModule.show() should have been called
      expect(showSpy).toHaveBeenCalledTimes(1);
      showSpy.mockRestore();
    });

    test("does not save any consent state (Req 2.4)", () => {
      BannerModule.init();

      document.getElementById("btn-configure").click();

      // No consent state should be saved
      expect(StateManager.getConsentState()).toBeNull();
    });
  });

  describe("show() and hide() methods", () => {
    test("show() removes hidden class from banner", () => {
      const banner = document.getElementById("consent-banner");
      expect(banner.classList.contains("hidden")).toBe(true);
      BannerModule.show();
      expect(banner.classList.contains("hidden")).toBe(false);
    });

    test("hide() adds hidden class to banner", () => {
      const banner = document.getElementById("consent-banner");
      banner.classList.remove("hidden");
      BannerModule.hide();
      expect(banner.classList.contains("hidden")).toBe(true);
    });

    test("show() does not throw if banner element is missing", () => {
      document.body.innerHTML = "";
      expect(() => BannerModule.show()).not.toThrow();
    });

    test("hide() does not throw if banner element is missing", () => {
      document.body.innerHTML = "";
      expect(() => BannerModule.hide()).not.toThrow();
    });
  });
});
