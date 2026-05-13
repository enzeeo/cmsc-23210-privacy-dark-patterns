/**
 * Unit tests for SettingsPage module
 * Validates: Requirements 3.1, 3.2, 3.3, 3.4, 4.2, 4.3, 7.3
 */
const { SettingsPage, PRIVACY_CATEGORIES } = require("../consent.js");

/**
 * Helper to set up the DOM with the settings page and all toggle controls.
 */
function setupDOM() {
  const categoriesHTML = PRIVACY_CATEGORIES.map(
    (cat) => `
    <div class="category-item">
      <div class="category-item__info">
        <h3 class="category-item__name">${cat.name}</h3>
        <p class="category-item__description">${cat.description}</p>
      </div>
      <button class="toggle-control" role="switch" aria-checked="false" aria-label="${cat.name}" data-category="${cat.key}">
        <span class="toggle-control__slider"></span>
      </button>
    </div>
  `
  ).join("");

  document.body.innerHTML = `
    <div id="settings-page" class="settings-page hidden" role="region" aria-label="Privacy Settings">
      <div class="settings-page__content">
        <h2>Privacy Settings</h2>
        <div class="settings-page__categories">
          ${categoriesHTML}
        </div>
        <div class="settings-page__action-bar">
          <button class="action-btn" id="btn-save-close">Save and Close</button>
          <button class="action-btn" id="btn-reject-all">Reject All</button>
          <button class="action-btn" id="btn-accept-all-close">Accept All and Close</button>
        </div>
      </div>
    </div>
  `;
}

describe("SettingsPage", () => {
  beforeEach(() => {
    setupDOM();
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  describe("show()", () => {
    test("removes the hidden class from the settings page", () => {
      const page = document.getElementById("settings-page");
      expect(page.classList.contains("hidden")).toBe(true);
      SettingsPage.show();
      expect(page.classList.contains("hidden")).toBe(false);
    });

    test("resets all toggles to false when shown", () => {
      // Set some toggles to true first
      const toggles = document.querySelectorAll(".toggle-control");
      toggles[0].setAttribute("aria-checked", "true");
      toggles[1].setAttribute("aria-checked", "true");

      SettingsPage.show();

      // All toggles should be reset to false
      toggles.forEach((toggle) => {
        expect(toggle.getAttribute("aria-checked")).toBe("false");
      });
    });

    test("does not throw if settings page element is missing", () => {
      document.body.innerHTML = "";
      expect(() => SettingsPage.show()).not.toThrow();
    });
  });

  describe("hide()", () => {
    test("adds the hidden class to the settings page", () => {
      const page = document.getElementById("settings-page");
      page.classList.remove("hidden");
      SettingsPage.hide();
      expect(page.classList.contains("hidden")).toBe(true);
    });

    test("does not throw if settings page element is missing", () => {
      document.body.innerHTML = "";
      expect(() => SettingsPage.hide()).not.toThrow();
    });
  });

  describe("init()", () => {
    test("does not throw when called", () => {
      expect(() => SettingsPage.init()).not.toThrow();
    });

    test("does not throw if DOM elements are missing", () => {
      document.body.innerHTML = "";
      expect(() => SettingsPage.init()).not.toThrow();
    });
  });

  describe("init() - toggle click handlers", () => {
    beforeEach(() => {
      SettingsPage.init();
    });

    test("clicking a toggle flips aria-checked from false to true", () => {
      const toggle = document.querySelector('[data-category="storeAccessDevice"]');
      expect(toggle.getAttribute("aria-checked")).toBe("false");
      toggle.click();
      expect(toggle.getAttribute("aria-checked")).toBe("true");
    });

    test("clicking a toggle flips aria-checked from true to false", () => {
      const toggle = document.querySelector('[data-category="personalisedAdvertising"]');
      toggle.setAttribute("aria-checked", "true");
      toggle.click();
      expect(toggle.getAttribute("aria-checked")).toBe("false");
    });

    test("double-clicking a toggle restores original state", () => {
      const toggle = document.querySelector('[data-category="personalisedContent"]');
      expect(toggle.getAttribute("aria-checked")).toBe("false");
      toggle.click();
      toggle.click();
      expect(toggle.getAttribute("aria-checked")).toBe("false");
    });
  });

  describe("init() - action bar buttons", () => {
    const { StateManager } = require("../consent.js");

    beforeEach(() => {
      localStorage.clear();
      SettingsPage.init();
      // Make settings page visible for testing
      document.getElementById("settings-page").classList.remove("hidden");
    });

    test("Save and Close stores current toggle states and hides page", () => {
      // Set some toggles to true
      const toggle1 = document.querySelector('[data-category="storeAccessDevice"]');
      const toggle2 = document.querySelector('[data-category="analyticsMeasurement"]');
      toggle1.setAttribute("aria-checked", "true");
      toggle2.setAttribute("aria-checked", "true");

      document.getElementById("btn-save-close").click();

      const stored = StateManager.getConsentState();
      expect(stored.storeAccessDevice).toBe(true);
      expect(stored.personalisedAdvertising).toBe(false);
      expect(stored.personalisedContent).toBe(false);
      expect(stored.analyticsMeasurement).toBe(true);
      expect(stored.specialPurposes).toBe(false);
      expect(stored.features).toBe(false);
      expect(typeof stored.timestamp).toBe("number");
      expect(document.getElementById("settings-page").classList.contains("hidden")).toBe(true);
    });

    test("Reject All sets all toggles to false, stores state, and hides page", () => {
      // Set some toggles to true first
      SettingsPage.setAllToggles(true);

      document.getElementById("btn-reject-all").click();

      const stored = StateManager.getConsentState();
      for (const cat of PRIVACY_CATEGORIES) {
        expect(stored[cat.key]).toBe(false);
      }
      expect(typeof stored.timestamp).toBe("number");
      expect(document.getElementById("settings-page").classList.contains("hidden")).toBe(true);
    });

    test("Accept All and Close sets all toggles to true, stores state, and hides page", () => {
      // All toggles start as false
      document.getElementById("btn-accept-all-close").click();

      const stored = StateManager.getConsentState();
      for (const cat of PRIVACY_CATEGORIES) {
        expect(stored[cat.key]).toBe(true);
      }
      expect(typeof stored.timestamp).toBe("number");
      expect(document.getElementById("settings-page").classList.contains("hidden")).toBe(true);
    });
  });

  describe("getToggleStates()", () => {
    test("returns an object with all six category keys", () => {
      const states = SettingsPage.getToggleStates();
      for (const cat of PRIVACY_CATEGORIES) {
        expect(states).toHaveProperty(cat.key);
      }
      expect(Object.keys(states).length).toBe(6);
    });

    test("returns false for all categories when toggles are in default state", () => {
      const states = SettingsPage.getToggleStates();
      for (const cat of PRIVACY_CATEGORIES) {
        expect(states[cat.key]).toBe(false);
      }
    });

    test("returns true for categories with aria-checked set to true", () => {
      const toggle = document.querySelector('[data-category="storeAccessDevice"]');
      toggle.setAttribute("aria-checked", "true");

      const states = SettingsPage.getToggleStates();
      expect(states.storeAccessDevice).toBe(true);
      expect(states.personalisedAdvertising).toBe(false);
    });

    test("returns false for missing toggle elements", () => {
      document.body.innerHTML = '<div id="settings-page" class="settings-page"></div>';
      const states = SettingsPage.getToggleStates();
      for (const cat of PRIVACY_CATEGORIES) {
        expect(states[cat.key]).toBe(false);
      }
    });
  });

  describe("setAllToggles()", () => {
    test("sets all toggles to true", () => {
      SettingsPage.setAllToggles(true);
      const toggles = document.querySelectorAll(".toggle-control");
      toggles.forEach((toggle) => {
        expect(toggle.getAttribute("aria-checked")).toBe("true");
      });
    });

    test("sets all toggles to false", () => {
      // First set to true, then back to false
      SettingsPage.setAllToggles(true);
      SettingsPage.setAllToggles(false);
      const toggles = document.querySelectorAll(".toggle-control");
      toggles.forEach((toggle) => {
        expect(toggle.getAttribute("aria-checked")).toBe("false");
      });
    });

    test("updates aria-checked attribute correctly for each category", () => {
      SettingsPage.setAllToggles(true);
      for (const cat of PRIVACY_CATEGORIES) {
        const toggle = document.querySelector(`[data-category="${cat.key}"]`);
        expect(toggle.getAttribute("aria-checked")).toBe("true");
      }
    });
  });

  describe("resetToggles()", () => {
    test("sets all toggles to rejected (false) state", () => {
      // Set some to true first
      SettingsPage.setAllToggles(true);
      SettingsPage.resetToggles();

      const toggles = document.querySelectorAll(".toggle-control");
      toggles.forEach((toggle) => {
        expect(toggle.getAttribute("aria-checked")).toBe("false");
      });
    });
  });

  describe("renders all six privacy categories", () => {
    test("all six categories have toggle controls in the DOM", () => {
      const toggles = document.querySelectorAll(".toggle-control");
      expect(toggles.length).toBe(6);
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
});
