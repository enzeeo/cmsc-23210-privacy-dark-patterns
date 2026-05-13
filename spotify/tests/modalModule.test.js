/**
 * Unit tests for ModalModule
 * Validates: Requirements 3.1–3.6, 4.1–4.4, 5.1–5.4, 6.1–6.5, 8.2–8.8
 */
const { ModalModule, StateManager, PRIVACY_CATEGORIES } = require("../consent.js");

function setupDOM() {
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
    <div id="preferences-modal" class="preferences-modal hidden"
      role="dialog" aria-modal="true" aria-labelledby="modal-heading">
      <div class="preferences-modal__dialog">
        <h2 id="modal-heading">Cookie Preferences</h2>
        <div class="preferences-modal__categories">
          <div class="category-item category-item--always-active">
            <div class="category-item__header">
              <h3 class="category-item__name">Strictly Necessary Cookies</h3>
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

describe("ModalModule", () => {
  beforeEach(() => {
    setupDOM();
    localStorage.clear();
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  describe("show()", () => {
    test("removes the hidden class from the modal", () => {
      const modal = document.getElementById("preferences-modal");
      expect(modal.classList.contains("hidden")).toBe(true);
      ModalModule.show();
      expect(modal.classList.contains("hidden")).toBe(false);
    });

    test("defaults all toggles to false when no prior state exists", () => {
      ModalModule.show();
      const toggles = document.querySelectorAll(".toggle-control");
      toggles.forEach((toggle) => {
        expect(toggle.getAttribute("aria-checked")).toBe("false");
      });
    });

    test("loads stored toggle states when prior ConsentState exists", () => {
      const stored = {
        performanceCookies: true,
        functionalCookies: false,
        targetingCookies: true,
        socialMediaCookies: false,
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
        document.querySelector('[data-category="targetingCookies"]').getAttribute("aria-checked")
      ).toBe("true");
      expect(
        document.querySelector('[data-category="socialMediaCookies"]').getAttribute("aria-checked")
      ).toBe("false");
    });

    test("sets focus to the first focusable element", () => {
      ModalModule.show();
      const modal = document.getElementById("preferences-modal");
      const firstFocusable = modal.querySelector(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      expect(document.activeElement).toBe(firstFocusable);
    });

    test("does not throw if modal element is missing", () => {
      document.body.innerHTML = "";
      expect(() => ModalModule.show()).not.toThrow();
    });
  });

  describe("hide()", () => {
    test("adds the hidden class to the modal", () => {
      const modal = document.getElementById("preferences-modal");
      modal.classList.remove("hidden");
      ModalModule.hide();
      expect(modal.classList.contains("hidden")).toBe(true);
    });

    test("does not throw if modal element is missing", () => {
      document.body.innerHTML = "";
      expect(() => ModalModule.hide()).not.toThrow();
    });
  });

  describe("init()", () => {
    test("does not throw when called", () => {
      expect(() => ModalModule.init()).not.toThrow();
    });

    test("does not throw if DOM elements are missing", () => {
      document.body.innerHTML = "";
      expect(() => ModalModule.init()).not.toThrow();
    });
  });

  describe("toggle click handlers", () => {
    beforeEach(() => {
      ModalModule.init();
    });

    test("clicking a toggle flips aria-checked from false to true", () => {
      const toggle = document.querySelector('[data-category="performanceCookies"]');
      expect(toggle.getAttribute("aria-checked")).toBe("false");
      toggle.click();
      expect(toggle.getAttribute("aria-checked")).toBe("true");
    });

    test("clicking a toggle flips aria-checked from true to false", () => {
      const toggle = document.querySelector('[data-category="targetingCookies"]');
      toggle.setAttribute("aria-checked", "true");
      toggle.click();
      expect(toggle.getAttribute("aria-checked")).toBe("false");
    });

    test("double-clicking a toggle restores original state", () => {
      const toggle = document.querySelector('[data-category="functionalCookies"]');
      expect(toggle.getAttribute("aria-checked")).toBe("false");
      toggle.click();
      toggle.click();
      expect(toggle.getAttribute("aria-checked")).toBe("false");
    });
  });

  describe("Reject All button (modal)", () => {
    beforeEach(() => {
      localStorage.clear();
      ModalModule.init();
      document.getElementById("preferences-modal").classList.remove("hidden");
    });

    test("sets all toggles to false, saves state, and hides modal", () => {
      ModalModule.setAllToggles(true);

      document.getElementById("btn-reject-all-modal").click();

      const stored = StateManager.getConsentState();
      for (const cat of PRIVACY_CATEGORIES) {
        expect(stored[cat.key]).toBe(false);
      }
      expect(typeof stored.timestamp).toBe("number");
      expect(
        document.getElementById("preferences-modal").classList.contains("hidden")
      ).toBe(true);
    });
  });

  describe("Confirm My Choices button", () => {
    beforeEach(() => {
      localStorage.clear();
      ModalModule.init();
      document.getElementById("preferences-modal").classList.remove("hidden");
    });

    test("saves current toggle states and hides modal", () => {
      const toggle1 = document.querySelector('[data-category="performanceCookies"]');
      const toggle2 = document.querySelector('[data-category="socialMediaCookies"]');
      toggle1.setAttribute("aria-checked", "true");
      toggle2.setAttribute("aria-checked", "true");

      document.getElementById("btn-confirm-choices").click();

      const stored = StateManager.getConsentState();
      expect(stored.performanceCookies).toBe(true);
      expect(stored.functionalCookies).toBe(false);
      expect(stored.targetingCookies).toBe(false);
      expect(stored.socialMediaCookies).toBe(true);
      expect(typeof stored.timestamp).toBe("number");
      expect(
        document.getElementById("preferences-modal").classList.contains("hidden")
      ).toBe(true);
    });
  });

  describe("getToggleStates()", () => {
    test("returns an object with all four category keys", () => {
      const states = ModalModule.getToggleStates();
      for (const cat of PRIVACY_CATEGORIES) {
        expect(states).toHaveProperty(cat.key);
      }
      expect(Object.keys(states).length).toBe(4);
    });

    test("returns false for all categories when toggles are in default state", () => {
      const states = ModalModule.getToggleStates();
      for (const cat of PRIVACY_CATEGORIES) {
        expect(states[cat.key]).toBe(false);
      }
    });

    test("returns true for categories with aria-checked set to true", () => {
      const toggle = document.querySelector('[data-category="targetingCookies"]');
      toggle.setAttribute("aria-checked", "true");

      const states = ModalModule.getToggleStates();
      expect(states.targetingCookies).toBe(true);
      expect(states.performanceCookies).toBe(false);
    });
  });

  describe("setAllToggles()", () => {
    test("sets all toggles to true", () => {
      ModalModule.setAllToggles(true);
      const toggles = document.querySelectorAll(".toggle-control");
      toggles.forEach((toggle) => {
        expect(toggle.getAttribute("aria-checked")).toBe("true");
      });
    });

    test("sets all toggles to false", () => {
      ModalModule.setAllToggles(true);
      ModalModule.setAllToggles(false);
      const toggles = document.querySelectorAll(".toggle-control");
      toggles.forEach((toggle) => {
        expect(toggle.getAttribute("aria-checked")).toBe("false");
      });
    });
  });

  describe("resetToggles()", () => {
    test("sets all toggles to false", () => {
      ModalModule.setAllToggles(true);
      ModalModule.resetToggles();
      const toggles = document.querySelectorAll(".toggle-control");
      toggles.forEach((toggle) => {
        expect(toggle.getAttribute("aria-checked")).toBe("false");
      });
    });
  });

  describe("DOM structure", () => {
    test("all four optional categories have toggle controls", () => {
      const toggles = document.querySelectorAll(".toggle-control");
      expect(toggles.length).toBe(4);
    });

    test("each toggle has role=switch", () => {
      const toggles = document.querySelectorAll(".toggle-control");
      toggles.forEach((toggle) => {
        expect(toggle.getAttribute("role")).toBe("switch");
      });
    });

    test("each toggle has a data-category attribute matching a PRIVACY_CATEGORIES key", () => {
      const categoryKeys = PRIVACY_CATEGORIES.map((c) => c.key);
      const toggles = document.querySelectorAll(".toggle-control");
      toggles.forEach((toggle) => {
        expect(categoryKeys).toContain(toggle.getAttribute("data-category"));
      });
    });

    test("each toggle has an aria-checked attribute", () => {
      const toggles = document.querySelectorAll(".toggle-control");
      toggles.forEach((toggle) => {
        expect(toggle.hasAttribute("aria-checked")).toBe(true);
      });
    });
  });

  describe("trapFocus()", () => {
    test("exists as a method", () => {
      expect(typeof ModalModule.trapFocus).toBe("function");
    });

    test("does not throw when called", () => {
      expect(() => ModalModule.trapFocus()).not.toThrow();
    });

    test("does not throw when modal element is missing", () => {
      document.body.innerHTML = "";
      expect(() => ModalModule.trapFocus()).not.toThrow();
    });

    test("wraps focus from last button to first on Tab", () => {
      const modal = document.getElementById("preferences-modal");
      modal.classList.remove("hidden");
      ModalModule.trapFocus();

      const buttons = modal.querySelectorAll("button");
      const lastBtn = buttons[buttons.length - 1];
      lastBtn.focus();

      const event = new KeyboardEvent("keydown", {
        key: "Tab",
        shiftKey: false,
        bubbles: true,
        cancelable: true
      });
      modal.dispatchEvent(event);

      expect(document.activeElement).toBe(buttons[0]);
    });

    test("wraps focus from first button to last on Shift+Tab", () => {
      const modal = document.getElementById("preferences-modal");
      modal.classList.remove("hidden");
      ModalModule.trapFocus();

      const buttons = modal.querySelectorAll("button");
      buttons[0].focus();

      const event = new KeyboardEvent("keydown", {
        key: "Tab",
        shiftKey: true,
        bubbles: true,
        cancelable: true
      });
      modal.dispatchEvent(event);

      expect(document.activeElement).toBe(buttons[buttons.length - 1]);
    });
  });

  describe("releaseFocus()", () => {
    test("exists as a method", () => {
      expect(typeof ModalModule.releaseFocus).toBe("function");
    });

    test("does not throw when called", () => {
      expect(() => ModalModule.releaseFocus()).not.toThrow();
    });

    test("restores focus to the previously focused element", () => {
      const externalBtn = document.createElement("button");
      externalBtn.id = "external-btn";
      document.body.appendChild(externalBtn);
      externalBtn.focus();

      ModalModule.show();
      ModalModule.hide();

      expect(document.activeElement).toBe(externalBtn);
    });
  });
});
