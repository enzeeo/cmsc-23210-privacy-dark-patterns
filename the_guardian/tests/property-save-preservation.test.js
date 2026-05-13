/**
 * Property 5: Save preserves exact toggle configuration
 *
 * For any combination of boolean toggle states across all privacy categories,
 * invoking the save operation should store a ConsentState whose category values
 * exactly match the toggle states at the time of save.
 *
 * Feature: privacy-consent-ui
 * Property 5: Save preserves exact toggle configuration
 *
 * Validates: Requirements 5.3
 */

const fc = require("fast-check");
const { SettingsPage, StateManager, PRIVACY_CATEGORIES } = require("../consent.js");

/**
 * Helper to set up the DOM with the settings page, toggle controls, and action bar buttons.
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
    <div id="settings-page" class="settings-page" role="region" aria-label="Privacy Settings">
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

describe("Feature: privacy-consent-ui", () => {
  describe("Property 5: Save preserves exact toggle configuration", () => {
    beforeEach(() => {
      setupDOM();
      SettingsPage.init();
      localStorage.clear();
    });

    afterEach(() => {
      document.body.innerHTML = "";
      localStorage.clear();
    });

    it("saving stores a ConsentState that exactly matches the toggle states", () => {
      // Arbitrary for generating a random boolean state for each privacy category
      const toggleConfigArb = fc.record(
        Object.fromEntries(
          PRIVACY_CATEGORIES.map((cat) => [cat.key, fc.boolean()])
        )
      );

      fc.assert(
        fc.property(toggleConfigArb, (toggleConfig) => {
          // Clear any previously stored state
          localStorage.clear();

          // Set each toggle's aria-checked to the generated state
          for (const category of PRIVACY_CATEGORIES) {
            const toggle = document.querySelector(
              `.toggle-control[data-category="${category.key}"]`
            );
            toggle.setAttribute("aria-checked", String(toggleConfig[category.key]));
          }

          // Click the "Save and Close" button to trigger save
          document.getElementById("btn-save-close").click();

          // Retrieve the stored state
          const storedState = StateManager.getConsentState();

          // Verify stored state is not null
          expect(storedState).not.toBeNull();

          // Verify each category in the stored state matches the generated boolean
          for (const category of PRIVACY_CATEGORIES) {
            expect(storedState[category.key]).toBe(toggleConfig[category.key]);
          }

          // Verify timestamp exists and is a number
          expect(typeof storedState.timestamp).toBe("number");
        }),
        { numRuns: 100 }
      );
    });
  });
});
