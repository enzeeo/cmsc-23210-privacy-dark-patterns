/**
 * Property 6: Toggle inverts category state
 *
 * For any privacy category in any boolean state (accepted or rejected),
 * toggling it should produce the opposite boolean state. Toggling twice
 * should return to the original state (involution).
 *
 * Feature: privacy-consent-ui
 * Property 6: Toggle inverts category state
 *
 * Validates: Requirements 4.1
 */

const fc = require("fast-check");
const { SettingsPage, PRIVACY_CATEGORIES } = require("../consent.js");

describe("Feature: privacy-consent-ui", () => {
  describe("Property 6: Toggle inverts category state", () => {
    beforeEach(() => {
      // Set up DOM with settings page and toggle controls for each category
      document.body.innerHTML = `
        <div id="settings-page">
          <div class="settings-page__categories">
            ${PRIVACY_CATEGORIES.map(
        (cat) => `
              <div class="category-item">
                <button class="toggle-control" role="switch" aria-checked="false"
                  aria-label="${cat.name}" data-category="${cat.key}">
                  <span class="toggle-control__slider"></span>
                </button>
              </div>`
      ).join("")}
          </div>
        </div>
      `;
    });

    afterEach(() => {
      document.body.innerHTML = "";
    });

    it("toggling a category inverts its state, and double-toggle restores original", () => {
      // Arbitrary: random index into PRIVACY_CATEGORIES and a random initial boolean state
      const categoryIndexArb = fc.integer({ min: 0, max: PRIVACY_CATEGORIES.length - 1 });
      const initialStateArb = fc.boolean();

      fc.assert(
        fc.property(categoryIndexArb, initialStateArb, (categoryIndex, initialState) => {
          const category = PRIVACY_CATEGORIES[categoryIndex];

          // Reset DOM for each iteration to avoid stale event listeners
          document.body.innerHTML = `
            <div id="settings-page">
              <div class="settings-page__categories">
                ${PRIVACY_CATEGORIES.map(
            (cat) => `
                  <div class="category-item">
                    <button class="toggle-control" role="switch" aria-checked="false"
                      aria-label="${cat.name}" data-category="${cat.key}">
                      <span class="toggle-control__slider"></span>
                    </button>
                  </div>`
          ).join("")}
              </div>
            </div>
          `;

          // Set the initial aria-checked state for the target toggle
          const toggle = document.querySelector(
            `.toggle-control[data-category="${category.key}"]`
          );
          toggle.setAttribute("aria-checked", String(initialState));

          // Initialize SettingsPage to wire up click handlers
          SettingsPage.init();

          // First click: should invert the state
          toggle.click();
          const afterFirstClick = toggle.getAttribute("aria-checked") === "true";
          expect(afterFirstClick).toBe(!initialState);

          // Second click: should restore the original state (involution)
          toggle.click();
          const afterSecondClick = toggle.getAttribute("aria-checked") === "true";
          expect(afterSecondClick).toBe(initialState);
        }),
        { numRuns: 100 }
      );
    });
  });
});
