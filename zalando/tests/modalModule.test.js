/**
 * Unit tests for ModalModule
 * Validates: Requirements 3.9, 6.1, 6.2, 7.1, 7.2, 7.5, 8.1, 8.2, 8.3, 8.4, 8.5, 8.7, 10.3, 10.4, 10.5, 10.10
 */

const { StateManager, ModalModule } = require("../consent.js");

function setupModalDOM() {
  document.body.innerHTML = `
    <button id="external-trigger" type="button">Open Settings</button>
    <div id="consent-modal-overlay" class="hidden">
      <div id="consent-modal" role="dialog" aria-modal="true" aria-labelledby="modal-heading">
        <h2 id="modal-heading">Cookie Preferences</h2>
        <p>Manage your cookie preferences below.</p>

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
              <p>These cookies are used to deliver relevant advertisements.</p>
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

        <hr class="section-divider">

        <div class="modal-section essential-section">
          <h3 class="section-heading">Essential Cookies</h3>

          <div class="category-row">
            <div class="category-info">
              <h4>Strictly Necessary</h4>
              <p>These cookies are strictly necessary for the website to function properly.</p>
            </div>
            <div class="lock-icon-container">
              <svg class="lock-icon" aria-hidden="true" width="24" height="24"></svg>
              <span class="always-on-label">Always active</span>
            </div>
          </div>
        </div>

        <div class="modal-buttons">
          <button id="btn-modal-only-necessary" type="button">Only essential</button>
          <button id="btn-save-settings" type="button">Save Settings</button>
          <button id="btn-modal-accept-all" type="button">Accept all</button>
        </div>
      </div>
    </div>
  `;
}

describe("ModalModule", () => {
  beforeEach(() => {
    localStorage.clear();
    setupModalDOM();
    ModalModule.init();
  });

  afterEach(() => {
    // Clean up any lingering event listeners by releasing focus trap
    ModalModule.releaseFocus();
    if (ModalModule._escapeHandler) {
      document.removeEventListener("keydown", ModalModule._escapeHandler);
      ModalModule._escapeHandler = null;
    }
    document.body.innerHTML = "";
  });

  describe("Modal open — focus management (Req 10.3, 10.4)", () => {
    test("modal opens with focus on first focusable element", () => {
      ModalModule.show();

      const modal = document.getElementById("consent-modal");
      const focusableElements = modal.querySelectorAll('button, [role="switch"]');
      const firstFocusable = focusableElements[0];

      expect(document.activeElement).toBe(firstFocusable);
    });

    test("overlay hidden class is removed when modal opens", () => {
      const overlay = document.getElementById("consent-modal-overlay");
      expect(overlay.classList.contains("hidden")).toBe(true);

      ModalModule.show();

      expect(overlay.classList.contains("hidden")).toBe(false);
    });
  });

  describe("Focus trap — Tab/Shift+Tab cycling (Req 10.5)", () => {
    test("Tab on last focusable element wraps to first", () => {
      ModalModule.show();

      const modal = document.getElementById("consent-modal");
      const focusableElements = modal.querySelectorAll('button, [role="switch"]');
      const lastFocusable = focusableElements[focusableElements.length - 1];
      const firstFocusable = focusableElements[0];

      // Focus the last element
      lastFocusable.focus();
      expect(document.activeElement).toBe(lastFocusable);

      // Simulate Tab keydown
      const tabEvent = new KeyboardEvent("keydown", {
        key: "Tab",
        shiftKey: false,
        bubbles: true,
        cancelable: true
      });
      document.dispatchEvent(tabEvent);

      expect(document.activeElement).toBe(firstFocusable);
    });

    test("Shift+Tab on first focusable element wraps to last", () => {
      ModalModule.show();

      const modal = document.getElementById("consent-modal");
      const focusableElements = modal.querySelectorAll('button, [role="switch"]');
      const firstFocusable = focusableElements[0];
      const lastFocusable = focusableElements[focusableElements.length - 1];

      // Focus the first element
      firstFocusable.focus();
      expect(document.activeElement).toBe(firstFocusable);

      // Simulate Shift+Tab keydown
      const shiftTabEvent = new KeyboardEvent("keydown", {
        key: "Tab",
        shiftKey: true,
        bubbles: true,
        cancelable: true
      });
      document.dispatchEvent(shiftTabEvent);

      expect(document.activeElement).toBe(lastFocusable);
    });

    test("Tab in the middle does not wrap (normal behavior)", () => {
      ModalModule.show();

      const modal = document.getElementById("consent-modal");
      const focusableElements = modal.querySelectorAll('button, [role="switch"]');
      const secondFocusable = focusableElements[1];

      // Focus a middle element
      secondFocusable.focus();
      expect(document.activeElement).toBe(secondFocusable);

      // Simulate Tab keydown — should NOT wrap (no preventDefault)
      const tabEvent = new KeyboardEvent("keydown", {
        key: "Tab",
        shiftKey: false,
        bubbles: true,
        cancelable: true
      });
      document.dispatchEvent(tabEvent);

      // Focus should still be on the second element (browser would move it, but jsdom doesn't)
      // The key point is it did NOT wrap to first
      expect(document.activeElement).toBe(secondFocusable);
    });
  });

  describe("Escape key — close without saving (Req 8.7)", () => {
    test("Escape closes modal without saving state", () => {
      ModalModule.show();

      // Set a toggle to true to verify it doesn't get saved
      const perfToggle = document.getElementById("toggle-performance");
      perfToggle.setAttribute("aria-checked", "true");

      // Dispatch Escape keydown
      const escapeEvent = new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true
      });
      document.dispatchEvent(escapeEvent);

      // Modal should be hidden
      const overlay = document.getElementById("consent-modal-overlay");
      expect(overlay.classList.contains("hidden")).toBe(true);

      // No state should be saved
      expect(StateManager.getConsentState()).toBeNull();
    });

    test("Escape does nothing when modal is already hidden", () => {
      // Modal is hidden by default (not opened)
      const overlay = document.getElementById("consent-modal-overlay");
      expect(overlay.classList.contains("hidden")).toBe(true);

      const escapeEvent = new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true
      });
      document.dispatchEvent(escapeEvent);

      // Should still be hidden, no errors
      expect(overlay.classList.contains("hidden")).toBe(true);
      expect(StateManager.getConsentState()).toBeNull();
    });
  });

  describe("Backdrop click — does NOT close modal (Req 3.9)", () => {
    test("clicking the overlay does not close the modal", () => {
      ModalModule.show();

      const overlay = document.getElementById("consent-modal-overlay");

      // Dispatch click on the overlay
      const clickEvent = new MouseEvent("click", {
        bubbles: true,
        cancelable: true
      });
      overlay.dispatchEvent(clickEvent);

      // Modal should still be open (overlay should NOT have hidden class)
      expect(overlay.classList.contains("hidden")).toBe(false);
    });

    test("clicking inside the modal dialog does not close the modal", () => {
      ModalModule.show();

      const modal = document.getElementById("consent-modal");
      const overlay = document.getElementById("consent-modal-overlay");

      // Dispatch click on the modal dialog itself
      const clickEvent = new MouseEvent("click", {
        bubbles: true,
        cancelable: true
      });
      modal.dispatchEvent(clickEvent);

      // Modal should still be open
      expect(overlay.classList.contains("hidden")).toBe(false);
    });
  });

  describe('"Save Settings" button (Req 8.1, 8.2, 8.5)', () => {
    test("saves correct state based on toggle positions and closes modal", () => {
      ModalModule.show();

      // Set toggles to specific states
      const perfToggle = document.getElementById("toggle-performance");
      const marketToggle = document.getElementById("toggle-marketing");
      perfToggle.setAttribute("aria-checked", "true");
      marketToggle.setAttribute("aria-checked", "false");

      // Click Save Settings
      document.getElementById("btn-save-settings").click();

      // Verify saved state
      const state = StateManager.getConsentState();
      expect(state).not.toBeNull();
      expect(state.performance).toBe(true);
      expect(state.marketing).toBe(false);
      expect(state.personalisation).toBe(false);
      expect(state.social).toBe(false);
      expect(state.timestamp).toBeGreaterThan(0);

      // Modal should be hidden
      const overlay = document.getElementById("consent-modal-overlay");
      expect(overlay.classList.contains("hidden")).toBe(true);
    });

    test("saves all-true state when all toggles are on", () => {
      ModalModule.show();

      const perfToggle = document.getElementById("toggle-performance");
      const marketToggle = document.getElementById("toggle-marketing");
      const persToggle = document.getElementById("toggle-personalisation");
      const socialToggle = document.getElementById("toggle-social");
      perfToggle.setAttribute("aria-checked", "true");
      marketToggle.setAttribute("aria-checked", "true");
      persToggle.setAttribute("aria-checked", "true");
      socialToggle.setAttribute("aria-checked", "true");

      document.getElementById("btn-save-settings").click();

      const state = StateManager.getConsentState();
      expect(state.performance).toBe(true);
      expect(state.marketing).toBe(true);
      expect(state.personalisation).toBe(true);
      expect(state.social).toBe(true);
    });

    test("saves all-false state when all toggles are off", () => {
      ModalModule.show();

      // Toggles default to false, just click save
      document.getElementById("btn-save-settings").click();

      const state = StateManager.getConsentState();
      expect(state.performance).toBe(false);
      expect(state.marketing).toBe(false);
      expect(state.personalisation).toBe(false);
      expect(state.social).toBe(false);
    });
  });

  describe('"Only Necessary" button in modal (Req 8.3, 8.4, 8.5)', () => {
    test("sets all toggles to false, saves all-false state, and closes modal", () => {
      ModalModule.show();

      // Set some toggles to true first
      const perfToggle = document.getElementById("toggle-performance");
      const marketToggle = document.getElementById("toggle-marketing");
      const persToggle = document.getElementById("toggle-personalisation");
      const socialToggle = document.getElementById("toggle-social");
      perfToggle.setAttribute("aria-checked", "true");
      marketToggle.setAttribute("aria-checked", "true");
      persToggle.setAttribute("aria-checked", "true");
      socialToggle.setAttribute("aria-checked", "true");

      // Click "Only Necessary"
      document.getElementById("btn-modal-only-necessary").click();

      // Verify toggles are set to false
      expect(perfToggle.getAttribute("aria-checked")).toBe("false");
      expect(marketToggle.getAttribute("aria-checked")).toBe("false");
      expect(persToggle.getAttribute("aria-checked")).toBe("false");
      expect(socialToggle.getAttribute("aria-checked")).toBe("false");

      // Verify saved state has all categories false
      const state = StateManager.getConsentState();
      expect(state).not.toBeNull();
      expect(state.performance).toBe(false);
      expect(state.marketing).toBe(false);
      expect(state.personalisation).toBe(false);
      expect(state.social).toBe(false);
      expect(state.timestamp).toBeGreaterThan(0);

      // Modal should be hidden
      const overlay = document.getElementById("consent-modal-overlay");
      expect(overlay.classList.contains("hidden")).toBe(true);
    });

    test("overrides any prior toggle changes", () => {
      ModalModule.show();

      // Toggle performance on via click
      document.getElementById("toggle-performance").click();
      expect(document.getElementById("toggle-performance").getAttribute("aria-checked")).toBe("true");

      // Click "Only Necessary" — should override
      document.getElementById("btn-modal-only-necessary").click();

      const state = StateManager.getConsentState();
      expect(state.performance).toBe(false);
      expect(state.marketing).toBe(false);
      expect(state.personalisation).toBe(false);
      expect(state.social).toBe(false);
    });
  });

  describe("Focus restoration on close (Req 10.10)", () => {
    test("focus is restored to previously focused element on close", () => {
      const externalBtn = document.getElementById("external-trigger");
      externalBtn.focus();
      expect(document.activeElement).toBe(externalBtn);

      // Open modal (stores previously focused element)
      ModalModule.show();

      // Focus should now be inside the modal
      expect(document.activeElement).not.toBe(externalBtn);

      // Close modal
      ModalModule.hide();

      // Focus should be restored to the external button
      expect(document.activeElement).toBe(externalBtn);
    });

    test("focus is restored after Escape key closes modal", () => {
      const externalBtn = document.getElementById("external-trigger");
      externalBtn.focus();

      ModalModule.show();

      // Close via Escape
      const escapeEvent = new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true
      });
      document.dispatchEvent(escapeEvent);

      expect(document.activeElement).toBe(externalBtn);
    });

    test("focus is restored after Save Settings closes modal", () => {
      const externalBtn = document.getElementById("external-trigger");
      externalBtn.focus();

      ModalModule.show();
      document.getElementById("btn-save-settings").click();

      expect(document.activeElement).toBe(externalBtn);
    });
  });

  describe("Toggle state loading (Req 6.1, 6.2)", () => {
    test("toggles reflect stored state when valid ConsentState exists", () => {
      // Store a valid consent state
      const validState = { performance: true, marketing: false, personalisation: true, social: false, timestamp: Date.now() };
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(validState));

      // Open modal — should load stored states
      ModalModule.show();

      const perfToggle = document.getElementById("toggle-performance");
      const marketToggle = document.getElementById("toggle-marketing");
      const persToggle = document.getElementById("toggle-personalisation");
      const socialToggle = document.getElementById("toggle-social");

      expect(perfToggle.getAttribute("aria-checked")).toBe("true");
      expect(marketToggle.getAttribute("aria-checked")).toBe("false");
      expect(persToggle.getAttribute("aria-checked")).toBe("true");
      expect(socialToggle.getAttribute("aria-checked")).toBe("false");
    });

    test("toggles reflect all-true stored state", () => {
      const validState = { performance: true, marketing: true, personalisation: true, social: true, timestamp: Date.now() };
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(validState));

      ModalModule.show();

      expect(document.getElementById("toggle-performance").getAttribute("aria-checked")).toBe("true");
      expect(document.getElementById("toggle-marketing").getAttribute("aria-checked")).toBe("true");
      expect(document.getElementById("toggle-personalisation").getAttribute("aria-checked")).toBe("true");
      expect(document.getElementById("toggle-social").getAttribute("aria-checked")).toBe("true");
    });

    test("toggles default to OFF when no valid state exists", () => {
      // No state in localStorage
      ModalModule.show();

      const perfToggle = document.getElementById("toggle-performance");
      const marketToggle = document.getElementById("toggle-marketing");
      const persToggle = document.getElementById("toggle-personalisation");
      const socialToggle = document.getElementById("toggle-social");

      expect(perfToggle.getAttribute("aria-checked")).toBe("false");
      expect(marketToggle.getAttribute("aria-checked")).toBe("false");
      expect(persToggle.getAttribute("aria-checked")).toBe("false");
      expect(socialToggle.getAttribute("aria-checked")).toBe("false");
    });

    test("toggles default to OFF when stored state is malformed", () => {
      localStorage.setItem(StateManager.STORAGE_KEY, "not-valid-json{{{");

      ModalModule.show();

      expect(document.getElementById("toggle-performance").getAttribute("aria-checked")).toBe("false");
      expect(document.getElementById("toggle-marketing").getAttribute("aria-checked")).toBe("false");
      expect(document.getElementById("toggle-personalisation").getAttribute("aria-checked")).toBe("false");
      expect(document.getElementById("toggle-social").getAttribute("aria-checked")).toBe("false");
    });

    test("toggles default to OFF when stored state is missing required keys", () => {
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify({ performance: true }));

      ModalModule.show();

      expect(document.getElementById("toggle-performance").getAttribute("aria-checked")).toBe("false");
      expect(document.getElementById("toggle-marketing").getAttribute("aria-checked")).toBe("false");
      expect(document.getElementById("toggle-personalisation").getAttribute("aria-checked")).toBe("false");
      expect(document.getElementById("toggle-social").getAttribute("aria-checked")).toBe("false");
    });
  });

  describe("Toggle click behavior (Req 7.1, 7.2, 7.5)", () => {
    test("clicking a toggle flips aria-checked from false to true", () => {
      ModalModule.show();
      const perfToggle = document.getElementById("toggle-performance");
      expect(perfToggle.getAttribute("aria-checked")).toBe("false");

      perfToggle.click();

      expect(perfToggle.getAttribute("aria-checked")).toBe("true");
    });

    test("clicking a toggle flips aria-checked from true to false", () => {
      ModalModule.show();
      const perfToggle = document.getElementById("toggle-performance");
      perfToggle.setAttribute("aria-checked", "true");

      perfToggle.click();

      expect(perfToggle.getAttribute("aria-checked")).toBe("false");
    });

    test("double-clicking a toggle restores original state", () => {
      ModalModule.show();
      const marketToggle = document.getElementById("toggle-marketing");
      expect(marketToggle.getAttribute("aria-checked")).toBe("false");

      marketToggle.click();
      marketToggle.click();

      expect(marketToggle.getAttribute("aria-checked")).toBe("false");
    });
  });
});
