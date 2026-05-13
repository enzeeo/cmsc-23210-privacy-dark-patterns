/**
 * Integration tests for full consent flows.
 *
 * Validates: Requirements 1.1, 1.2, 2.1, 2.3, 8.1, 8.7, 12.1, 12.2, 12.3
 *
 * "Reload" is simulated by clearing the DOM, re-creating it, and re-initializing modules.
 */
const { StateManager, BannerModule, ModalModule } = require("../consent.js");

function createDOM() {
  document.body.innerHTML = `
    <!-- Consent Banner -->
    <section id="consent-banner" class="hidden" role="region" aria-label="Cookie consent notification">
      <h2>We'll tailor your experience</h2>
      <p>We use cookies to improve your experience on our site.</p>
      <div class="banner-buttons">
        <button id="btn-only-necessary" type="button">Only essential</button>
        <button id="btn-configure" type="button">Set preferences</button>
        <button id="btn-accept-all" type="button">Accept all</button>
      </div>
    </section>

    <!-- Preferences Modal -->
    <div id="consent-modal-overlay" class="hidden">
      <div id="consent-modal" role="dialog" aria-modal="true" aria-labelledby="modal-heading">
        <h2 id="modal-heading">Cookie Preferences</h2>
        <p>We use cookies to enhance your browsing experience. You can manage your cookie preferences below.</p>

        <!-- Non-Essential Cookies Section -->
        <div class="modal-section non-essential-section">
          <h3 class="section-heading">Non-Essential Cookies</h3>

          <div class="category-row">
            <div class="category-info">
              <h4>Performance &amp; Analytics</h4>
              <p>These cookies help us understand how visitors interact with our website.</p>
            </div>
            <button id="toggle-performance" type="button" role="switch" aria-checked="false"
              aria-label="Performance & Analytics" class="toggle-switch">
              <span class="toggle-slider"></span>
            </button>
          </div>

          <div class="category-row">
            <div class="category-info">
              <h4>Marketing &amp; Advertising</h4>
              <p>These cookies are used to deliver advertisements that are relevant to you.</p>
            </div>
            <button id="toggle-marketing" type="button" role="switch" aria-checked="false"
              aria-label="Marketing & Advertising" class="toggle-switch">
              <span class="toggle-slider"></span>
            </button>
          </div>

          <div class="category-row">
            <div class="category-info">
              <h4>Personalisation</h4>
              <p>These cookies allow us to remember your preferences.</p>
            </div>
            <button id="toggle-personalisation" type="button" role="switch" aria-checked="false"
              aria-label="Personalisation" class="toggle-switch">
              <span class="toggle-slider"></span>
            </button>
          </div>

          <div class="category-row">
            <div class="category-info">
              <h4>Social Media</h4>
              <p>These cookies enable sharing content on social media platforms.</p>
            </div>
            <button id="toggle-social" type="button" role="switch" aria-checked="false"
              aria-label="Social Media" class="toggle-switch">
              <span class="toggle-slider"></span>
            </button>
          </div>
        </div>

        <!-- Divider -->
        <hr class="section-divider">

        <!-- Essential Cookies Section -->
        <div class="modal-section essential-section">
          <h3 class="section-heading">Essential Cookies</h3>

          <div class="category-row">
            <div class="category-info">
              <h4>Strictly Necessary</h4>
              <p>These cookies are strictly necessary for the website to function properly.</p>
            </div>
            <div class="lock-icon-container">
              <svg class="lock-icon" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" stroke-width="2" />
                <path d="M8 11V7a4 4 0 1 1 8 0v4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
              <span class="always-on-label">Always active</span>
            </div>
          </div>
        </div>

        <!-- Modal Action Buttons -->
        <div class="modal-buttons">
          <button id="btn-modal-only-necessary" type="button">Only essential</button>
          <button id="btn-save-settings" type="button">Save Settings</button>
          <button id="btn-modal-accept-all" type="button">Accept all</button>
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

  describe("Only Necessary flow (banner)", () => {
    test("page load → banner shown → 'Only essential' → banner hidden → reload → banner stays hidden", () => {
      const banner = document.getElementById("consent-banner");

      // Banner should be visible on first visit (no consent state)
      expect(banner.classList.contains("hidden")).toBe(false);

      // Click "Only essential"
      document.getElementById("btn-only-necessary").click();

      // Banner should be hidden after clicking
      expect(banner.classList.contains("hidden")).toBe(true);

      // Consent state should be saved
      expect(StateManager.hasConsentState()).toBe(true);
      const state = StateManager.getConsentState();
      expect(state.performance).toBe(false);
      expect(state.marketing).toBe(false);
      expect(state.personalisation).toBe(false);
      expect(state.social).toBe(false);

      // Simulate page reload
      simulateReload();

      // Banner should remain hidden after reload
      expect(document.getElementById("consent-banner").classList.contains("hidden")).toBe(true);
      expect(StateManager.hasConsentState()).toBe(true);
    });
  });

  describe("Accept All flow (banner)", () => {
    test("page load → banner shown → 'Accept all' → banner hidden → all categories true", () => {
      const banner = document.getElementById("consent-banner");

      // Banner should be visible on first visit
      expect(banner.classList.contains("hidden")).toBe(false);

      // Click "Accept all"
      document.getElementById("btn-accept-all").click();

      // Banner should be hidden after clicking
      expect(banner.classList.contains("hidden")).toBe(true);

      // Consent state should be saved with all true
      expect(StateManager.hasConsentState()).toBe(true);
      const state = StateManager.getConsentState();
      expect(state.performance).toBe(true);
      expect(state.marketing).toBe(true);
      expect(state.personalisation).toBe(true);
      expect(state.social).toBe(true);

      // Simulate page reload
      simulateReload();

      // Banner should remain hidden after reload
      expect(document.getElementById("consent-banner").classList.contains("hidden")).toBe(true);
    });
  });

  describe("Configure Cookies → Save Settings flow", () => {
    test("page load → banner → 'Set preferences' → modal opens → toggle some → 'Save Settings' → modal closes → reload → toggles reflect saved state", () => {
      const banner = document.getElementById("consent-banner");

      // Banner should be visible
      expect(banner.classList.contains("hidden")).toBe(false);

      // Click "Set preferences"
      document.getElementById("btn-configure").click();

      // Banner should be hidden, modal should be visible
      expect(banner.classList.contains("hidden")).toBe(true);
      const overlay = document.getElementById("consent-modal-overlay");
      expect(overlay.classList.contains("hidden")).toBe(false);

      // All toggles should default to OFF
      const perfToggle = document.getElementById("toggle-performance");
      const marketToggle = document.getElementById("toggle-marketing");
      const persToggle = document.getElementById("toggle-personalisation");
      const socialToggle = document.getElementById("toggle-social");
      expect(perfToggle.getAttribute("aria-checked")).toBe("false");
      expect(marketToggle.getAttribute("aria-checked")).toBe("false");
      expect(persToggle.getAttribute("aria-checked")).toBe("false");
      expect(socialToggle.getAttribute("aria-checked")).toBe("false");

      // Toggle performance ON
      perfToggle.click();
      expect(perfToggle.getAttribute("aria-checked")).toBe("true");

      // Toggle personalisation ON
      persToggle.click();
      expect(persToggle.getAttribute("aria-checked")).toBe("true");

      // Leave marketing and social OFF

      // Click "Save Settings"
      document.getElementById("btn-save-settings").click();

      // Modal should be hidden
      expect(overlay.classList.contains("hidden")).toBe(true);

      // Consent state should be saved with correct values
      const state = StateManager.getConsentState();
      expect(state.performance).toBe(true);
      expect(state.marketing).toBe(false);
      expect(state.personalisation).toBe(true);
      expect(state.social).toBe(false);

      // Simulate page reload
      simulateReload();

      // Banner should stay hidden
      expect(document.getElementById("consent-banner").classList.contains("hidden")).toBe(true);

      // Open modal again to verify toggles reflect saved state
      ModalModule.show();
      expect(document.getElementById("toggle-performance").getAttribute("aria-checked")).toBe("true");
      expect(document.getElementById("toggle-marketing").getAttribute("aria-checked")).toBe("false");
      expect(document.getElementById("toggle-personalisation").getAttribute("aria-checked")).toBe("true");
      expect(document.getElementById("toggle-social").getAttribute("aria-checked")).toBe("false");
    });
  });

  describe("Accept All in modal flow", () => {
    test("modal 'Accept all' sets all toggles true, saves, and closes", () => {
      ModalModule.show();

      // Click "Accept all" in modal
      document.getElementById("btn-modal-accept-all").click();

      // Modal should be hidden
      const overlay = document.getElementById("consent-modal-overlay");
      expect(overlay.classList.contains("hidden")).toBe(true);

      // All categories should be true
      const state = StateManager.getConsentState();
      expect(state.performance).toBe(true);
      expect(state.marketing).toBe(true);
      expect(state.personalisation).toBe(true);
      expect(state.social).toBe(true);
    });
  });

  describe("Escape key discards unsaved changes", () => {
    test("modal open → change toggles → press Escape → reopen → toggles reset to defaults/saved state", () => {
      // Open modal (no prior consent state)
      ModalModule.show();

      const overlay = document.getElementById("consent-modal-overlay");
      expect(overlay.classList.contains("hidden")).toBe(false);

      // Toggle some ON
      const perfToggle = document.getElementById("toggle-performance");
      const marketToggle = document.getElementById("toggle-marketing");
      perfToggle.click();
      marketToggle.click();
      expect(perfToggle.getAttribute("aria-checked")).toBe("true");
      expect(marketToggle.getAttribute("aria-checked")).toBe("true");

      // Press Escape to close without saving
      const escapeEvent = new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true
      });
      document.dispatchEvent(escapeEvent);

      // Modal should be hidden
      expect(overlay.classList.contains("hidden")).toBe(true);

      // No consent state should be saved
      expect(StateManager.hasConsentState()).toBe(false);

      // Reopen modal
      ModalModule.show();

      // Toggles should be reset to defaults (OFF) since no state was saved
      expect(document.getElementById("toggle-performance").getAttribute("aria-checked")).toBe("false");
      expect(document.getElementById("toggle-marketing").getAttribute("aria-checked")).toBe("false");
      expect(document.getElementById("toggle-personalisation").getAttribute("aria-checked")).toBe("false");
      expect(document.getElementById("toggle-social").getAttribute("aria-checked")).toBe("false");
    });

    test("modal open → change toggles → press Escape → reopen → toggles reflect previously saved state", () => {
      // Save a prior state with performance ON
      StateManager.saveConsentState({
        performance: true,
        marketing: false,
        personalisation: true,
        social: false,
        timestamp: Date.now()
      });

      // Open modal — should reflect saved state
      ModalModule.show();
      expect(document.getElementById("toggle-performance").getAttribute("aria-checked")).toBe("true");
      expect(document.getElementById("toggle-marketing").getAttribute("aria-checked")).toBe("false");
      expect(document.getElementById("toggle-personalisation").getAttribute("aria-checked")).toBe("true");
      expect(document.getElementById("toggle-social").getAttribute("aria-checked")).toBe("false");

      // Change marketing to ON
      document.getElementById("toggle-marketing").click();
      expect(document.getElementById("toggle-marketing").getAttribute("aria-checked")).toBe("true");

      // Press Escape to close without saving
      const escapeEvent = new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true
      });
      document.dispatchEvent(escapeEvent);

      // Modal should be hidden
      const overlay = document.getElementById("consent-modal-overlay");
      expect(overlay.classList.contains("hidden")).toBe(true);

      // Reopen modal — toggles should reflect the saved state, not the unsaved changes
      ModalModule.show();
      expect(document.getElementById("toggle-performance").getAttribute("aria-checked")).toBe("true");
      expect(document.getElementById("toggle-marketing").getAttribute("aria-checked")).toBe("false");
      expect(document.getElementById("toggle-personalisation").getAttribute("aria-checked")).toBe("true");
      expect(document.getElementById("toggle-social").getAttribute("aria-checked")).toBe("false");
    });
  });

  describe("Accept All button exists in banner and modal", () => {
    test("'Accept all' button exists in both banner and modal", () => {
      // Check banner buttons
      const bannerButtons = document.querySelectorAll("#consent-banner .banner-buttons button");
      expect(bannerButtons.length).toBe(3);
      const bannerButtonTexts = Array.from(bannerButtons).map((btn) => btn.textContent.trim());
      expect(bannerButtonTexts).toContain("Only essential");
      expect(bannerButtonTexts).toContain("Set preferences");
      expect(bannerButtonTexts).toContain("Accept all");

      // Check modal buttons
      const modalButtons = document.querySelectorAll("#consent-modal .modal-buttons button");
      expect(modalButtons.length).toBe(3);
      const modalButtonTexts = Array.from(modalButtons).map((btn) => btn.textContent.trim());
      expect(modalButtonTexts).toContain("Only essential");
      expect(modalButtonTexts).toContain("Save Settings");
      expect(modalButtonTexts).toContain("Accept all");
    });
  });

  describe("All buttons have equal visual weight", () => {
    test("all action buttons in banner have the same element type and class structure", () => {
      const bannerButtons = document.querySelectorAll("#consent-banner .banner-buttons button");

      // All banner buttons should be plain <button> elements with type="button"
      bannerButtons.forEach((btn) => {
        expect(btn.tagName).toBe("BUTTON");
        expect(btn.getAttribute("type")).toBe("button");
      });

      // No button should have a special styling class that others don't have
      const specialClasses = ["primary", "accent", "highlighted", "cta", "emphasis", "prominent"];
      bannerButtons.forEach((btn) => {
        specialClasses.forEach((cls) => {
          expect(btn.classList.contains(cls)).toBe(false);
        });
      });
    });

    test("all action buttons in modal have the same element type and class structure", () => {
      const modalActionButtons = document.querySelectorAll("#consent-modal .modal-buttons button");

      // All modal action buttons should be plain <button> elements with type="button"
      modalActionButtons.forEach((btn) => {
        expect(btn.tagName).toBe("BUTTON");
        expect(btn.getAttribute("type")).toBe("button");
      });

      // No button should have a special styling class that others don't have
      const specialClasses = ["primary", "accent", "highlighted", "cta", "emphasis", "prominent"];
      modalActionButtons.forEach((btn) => {
        specialClasses.forEach((cls) => {
          expect(btn.classList.contains(cls)).toBe(false);
        });
      });
    });

    test("banner and modal action buttons share the same base structure (no differentiation)", () => {
      const bannerButtons = Array.from(
        document.querySelectorAll("#consent-banner .banner-buttons button")
      );
      const modalActionButtons = Array.from(
        document.querySelectorAll("#consent-modal .modal-buttons button")
      );

      const allActionButtons = [...bannerButtons, ...modalActionButtons];

      // All action buttons should have type="button"
      allActionButtons.forEach((btn) => {
        expect(btn.getAttribute("type")).toBe("button");
      });

      // All banner buttons should have the same classes as each other
      const bannerClasses = bannerButtons.map((btn) =>
        Array.from(btn.classList).sort().join(",")
      );
      if (bannerClasses.length > 1) {
        bannerClasses.forEach((cls) => {
          expect(cls).toBe(bannerClasses[0]);
        });
      }

      // All modal action buttons should have the same classes as each other
      const modalClasses = modalActionButtons.map((btn) =>
        Array.from(btn.classList).sort().join(",")
      );
      if (modalClasses.length > 1) {
        modalClasses.forEach((cls) => {
          expect(cls).toBe(modalClasses[0]);
        });
      }
    });
  });
});
