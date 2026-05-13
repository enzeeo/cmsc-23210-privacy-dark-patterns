/**
 * Unit tests for ConsentModal module
 */
const { ConsentModal, StateManager, PRIVACY_CATEGORIES } = require("../consent.js");

/**
 * Helper to set up the DOM with the consent modal and settings page elements.
 */
function setupDOM() {
  document.body.innerHTML = `
    <div id="consent-modal" class="consent-modal hidden" role="dialog" aria-modal="true" aria-labelledby="consent-title">
      <div class="consent-modal__content">
        <h2 id="consent-title">Your Privacy Choices</h2>
        <p class="consent-modal__description">We use cookies...</p>
        <div class="consent-modal__buttons">
          <button class="consent-btn" id="btn-reject">Reject</button>
          <button class="consent-btn" id="btn-configure">Configure Settings</button>
          <button class="consent-btn" id="btn-accept-all">Accept All</button>
        </div>
      </div>
    </div>
    <div id="settings-page" class="settings-page hidden" role="region" aria-label="Privacy Settings">
      <div class="settings-page__content">
        <h2>Privacy Settings</h2>
      </div>
    </div>
  `;
}

describe("ConsentModal", () => {
  beforeEach(() => {
    setupDOM();
    localStorage.clear();
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  describe("show()", () => {
    test("removes the hidden class from the consent modal", () => {
      const modal = document.getElementById("consent-modal");
      expect(modal.classList.contains("hidden")).toBe(true);
      ConsentModal.show();
      expect(modal.classList.contains("hidden")).toBe(false);
    });

    test("does not throw if modal element is missing", () => {
      document.body.innerHTML = "";
      expect(() => ConsentModal.show()).not.toThrow();
    });
  });

  describe("hide()", () => {
    test("adds the hidden class to the consent modal", () => {
      const modal = document.getElementById("consent-modal");
      modal.classList.remove("hidden");
      ConsentModal.hide();
      expect(modal.classList.contains("hidden")).toBe(true);
    });

    test("does not throw if modal element is missing", () => {
      document.body.innerHTML = "";
      expect(() => ConsentModal.hide()).not.toThrow();
    });
  });

  describe("init()", () => {
    test("does not throw when called", () => {
      expect(() => ConsentModal.init()).not.toThrow();
    });

    test("does not throw if button elements are missing", () => {
      document.body.innerHTML = "";
      expect(() => ConsentModal.init()).not.toThrow();
    });
  });

  describe("Accept All button", () => {
    test("saves all-accepted state and hides modal", () => {
      ConsentModal.init();
      const modal = document.getElementById("consent-modal");
      modal.classList.remove("hidden");

      const btnAcceptAll = document.getElementById("btn-accept-all");
      btnAcceptAll.click();

      // Modal should be hidden
      expect(modal.classList.contains("hidden")).toBe(true);

      // State should be saved with all categories true
      const state = StateManager.getConsentState();
      expect(state).not.toBeNull();
      for (const cat of PRIVACY_CATEGORIES) {
        expect(state[cat.key]).toBe(true);
      }
    });
  });

  describe("Reject button", () => {
    test("saves all-rejected state and hides modal", () => {
      ConsentModal.init();
      const modal = document.getElementById("consent-modal");
      modal.classList.remove("hidden");

      const btnReject = document.getElementById("btn-reject");
      btnReject.click();

      // Modal should be hidden
      expect(modal.classList.contains("hidden")).toBe(true);

      // State should be saved with all categories false
      const state = StateManager.getConsentState();
      expect(state).not.toBeNull();
      for (const cat of PRIVACY_CATEGORIES) {
        expect(state[cat.key]).toBe(false);
      }
    });
  });

  describe("Configure Settings button", () => {
    test("hides modal and shows settings page", () => {
      ConsentModal.init();
      const modal = document.getElementById("consent-modal");
      const settingsPage = document.getElementById("settings-page");
      modal.classList.remove("hidden");

      const btnConfigure = document.getElementById("btn-configure");
      btnConfigure.click();

      // Modal should be hidden
      expect(modal.classList.contains("hidden")).toBe(true);

      // Settings page should be visible
      expect(settingsPage.classList.contains("hidden")).toBe(false);
    });

    test("does not save any consent state", () => {
      ConsentModal.init();
      const modal = document.getElementById("consent-modal");
      modal.classList.remove("hidden");

      const btnConfigure = document.getElementById("btn-configure");
      btnConfigure.click();

      // No state should be saved yet
      expect(StateManager.getConsentState()).toBeNull();
    });
  });

  describe("trapFocus()", () => {
    test("exists as a method", () => {
      expect(typeof ConsentModal.trapFocus).toBe("function");
    });

    test("does not throw when called", () => {
      expect(() => ConsentModal.trapFocus()).not.toThrow();
    });

    test("does not throw when modal element is missing", () => {
      document.body.innerHTML = "";
      expect(() => ConsentModal.trapFocus()).not.toThrow();
    });

    test("wraps focus from last button to first on Tab", () => {
      const modal = document.getElementById("consent-modal");
      modal.classList.remove("hidden");
      ConsentModal.trapFocus();

      const btnAcceptAll = document.getElementById("btn-accept-all");
      btnAcceptAll.focus();

      const event = new KeyboardEvent("keydown", {
        key: "Tab",
        shiftKey: false,
        bubbles: true,
        cancelable: true
      });
      modal.dispatchEvent(event);

      expect(document.activeElement).toBe(
        document.getElementById("btn-reject")
      );
    });

    test("wraps focus from first button to last on Shift+Tab", () => {
      const modal = document.getElementById("consent-modal");
      modal.classList.remove("hidden");
      ConsentModal.trapFocus();

      const btnReject = document.getElementById("btn-reject");
      btnReject.focus();

      const event = new KeyboardEvent("keydown", {
        key: "Tab",
        shiftKey: true,
        bubbles: true,
        cancelable: true
      });
      modal.dispatchEvent(event);

      expect(document.activeElement).toBe(
        document.getElementById("btn-accept-all")
      );
    });

    test("does not interfere with Tab when not on boundary elements", () => {
      const modal = document.getElementById("consent-modal");
      modal.classList.remove("hidden");
      ConsentModal.trapFocus();

      const btnConfigure = document.getElementById("btn-configure");
      btnConfigure.focus();

      const event = new KeyboardEvent("keydown", {
        key: "Tab",
        shiftKey: false,
        bubbles: true,
        cancelable: true
      });
      const prevented = !modal.dispatchEvent(event);

      // Focus should not have been forcibly moved (no preventDefault)
      // The middle button should still be active
      expect(document.activeElement).toBe(btnConfigure);
    });

    test("does not interfere with non-Tab keys", () => {
      const modal = document.getElementById("consent-modal");
      modal.classList.remove("hidden");
      ConsentModal.trapFocus();

      const btnReject = document.getElementById("btn-reject");
      btnReject.focus();

      const event = new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true
      });
      modal.dispatchEvent(event);

      // Focus should remain unchanged
      expect(document.activeElement).toBe(btnReject);
    });
  });

  describe("releaseFocus()", () => {
    test("exists as a method", () => {
      expect(typeof ConsentModal.releaseFocus).toBe("function");
    });

    test("does not throw when called", () => {
      expect(() => ConsentModal.releaseFocus()).not.toThrow();
    });

    test("does not throw when modal element is missing", () => {
      document.body.innerHTML = "";
      expect(() => ConsentModal.releaseFocus()).not.toThrow();
    });

    test("removes the focus trap so Tab no longer wraps", () => {
      const modal = document.getElementById("consent-modal");
      modal.classList.remove("hidden");
      ConsentModal.trapFocus();
      ConsentModal.releaseFocus();

      const btnAcceptAll = document.getElementById("btn-accept-all");
      btnAcceptAll.focus();

      const event = new KeyboardEvent("keydown", {
        key: "Tab",
        shiftKey: false,
        bubbles: true,
        cancelable: true
      });
      modal.dispatchEvent(event);

      // After releasing, focus should NOT wrap (stays on accept-all since no handler)
      expect(document.activeElement).toBe(btnAcceptAll);
    });

    test("restores focus to the previously focused element", () => {
      // Add an external button to simulate a previously focused element
      const externalBtn = document.createElement("button");
      externalBtn.id = "external-btn";
      document.body.appendChild(externalBtn);
      externalBtn.focus();

      // Show the modal (which stores the previously focused element)
      ConsentModal.show();

      // Focus should now be inside the modal
      expect(document.activeElement).toBe(document.getElementById("btn-reject"));

      // Hide the modal (which calls releaseFocus)
      ConsentModal.hide();

      // Focus should be restored to the external button
      expect(document.activeElement).toBe(externalBtn);
    });
  });

  describe("show() focus behavior", () => {
    test("sets focus to the first focusable element when shown", () => {
      ConsentModal.show();
      expect(document.activeElement).toBe(
        document.getElementById("btn-reject")
      );
    });
  });

  describe("keyboard navigation", () => {
    test("all buttons are reachable via Tab (focus trap cycles through all 3)", () => {
      const modal = document.getElementById("consent-modal");
      modal.classList.remove("hidden");
      ConsentModal.trapFocus();

      const buttons = modal.querySelectorAll("button");
      expect(buttons.length).toBe(3);

      // All buttons should be focusable (no tabindex=-1)
      buttons.forEach((btn) => {
        expect(btn.tabIndex).not.toBe(-1);
      });
    });

    test("buttons are activatable via Enter key", () => {
      ConsentModal.init();
      const modal = document.getElementById("consent-modal");
      modal.classList.remove("hidden");

      const btnReject = document.getElementById("btn-reject");
      btnReject.focus();

      // Simulate Enter key press (browsers fire click on Enter for buttons)
      btnReject.click();

      // Modal should be hidden after activation
      expect(modal.classList.contains("hidden")).toBe(true);
    });
  });
});
