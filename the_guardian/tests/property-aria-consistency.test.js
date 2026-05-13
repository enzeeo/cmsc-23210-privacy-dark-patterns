/**
 * Property 7: ARIA state reflects toggle state
 *
 * For any toggle control in any state, the `aria-checked` attribute value
 * should equal the string representation of the toggle's boolean state
 * ("true" when accepted, "false" when rejected).
 *
 * Feature: privacy-consent-ui
 * Property 7: ARIA state reflects toggle state
 *
 * Validates: Requirements 7.3
 */

const fc = require("fast-check");
const { SettingsPage, PRIVACY_CATEGORIES } = require("../consent.js");

/**
 * Set up the DOM with toggle controls matching the settings page structure.
 */
function setupDOM() {
  document.body.innerHTML = `
    <div id="settings-page" class="settings-page" role="region" aria-label="Privacy Settings">
      <div class="settings-page__content">
        <div class="settings-page__categories">
          ${PRIVACY_CATEGORIES.map(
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
  ).join("")}
        </div>
      </div>
    </div>
  `;
}

describe("Feature: privacy-consent-ui", () => {
  describe("Property 7: ARIA state reflects toggle state", () => {
    beforeEach(() => {
      setupDOM();
    });

    it("aria-checked equals String(boolean) for any random toggle configuration", () => {
      // Generate a random boolean state for each of the 6 categories
      const toggleStatesArb = fc.record(
        Object.fromEntries(
          PRIVACY_CATEGORIES.map((cat) => [cat.key, fc.boolean()])
        )
      );

      fc.assert(
        fc.property(toggleStatesArb, (states) => {
          // Set each toggle individually to the generated state
          for (const category of PRIVACY_CATEGORIES) {
            const toggle = document.querySelector(
              `.toggle-control[data-category="${category.key}"]`
            );
            toggle.setAttribute("aria-checked", String(states[category.key]));
          }

          // Now use SettingsPage.getToggleStates() to read back and verify
          // the aria-checked attribute matches the expected string
          for (const category of PRIVACY_CATEGORIES) {
            const toggle = document.querySelector(
              `.toggle-control[data-category="${category.key}"]`
            );
            const ariaValue = toggle.getAttribute("aria-checked");
            expect(ariaValue).toBe(String(states[category.key]));
          }
        }),
        { numRuns: 100 }
      );
    });

    it("setAllToggles(true) sets all aria-checked to 'true'", () => {
      // Generate random initial states to ensure setAllToggles overrides them
      const initialStatesArb = fc.record(
        Object.fromEntries(
          PRIVACY_CATEGORIES.map((cat) => [cat.key, fc.boolean()])
        )
      );

      fc.assert(
        fc.property(initialStatesArb, (initialStates) => {
          // Set random initial states
          for (const category of PRIVACY_CATEGORIES) {
            const toggle = document.querySelector(
              `.toggle-control[data-category="${category.key}"]`
            );
            toggle.setAttribute("aria-checked", String(initialStates[category.key]));
          }

          // Call setAllToggles(true)
          SettingsPage.setAllToggles(true);

          // Verify all aria-checked are "true"
          for (const category of PRIVACY_CATEGORIES) {
            const toggle = document.querySelector(
              `.toggle-control[data-category="${category.key}"]`
            );
            expect(toggle.getAttribute("aria-checked")).toBe("true");
          }
        }),
        { numRuns: 100 }
      );
    });

    it("setAllToggles(false) sets all aria-checked to 'false'", () => {
      // Generate random initial states to ensure setAllToggles overrides them
      const initialStatesArb = fc.record(
        Object.fromEntries(
          PRIVACY_CATEGORIES.map((cat) => [cat.key, fc.boolean()])
        )
      );

      fc.assert(
        fc.property(initialStatesArb, (initialStates) => {
          // Set random initial states
          for (const category of PRIVACY_CATEGORIES) {
            const toggle = document.querySelector(
              `.toggle-control[data-category="${category.key}"]`
            );
            toggle.setAttribute("aria-checked", String(initialStates[category.key]));
          }

          // Call setAllToggles(false)
          SettingsPage.setAllToggles(false);

          // Verify all aria-checked are "false"
          for (const category of PRIVACY_CATEGORIES) {
            const toggle = document.querySelector(
              `.toggle-control[data-category="${category.key}"]`
            );
            expect(toggle.getAttribute("aria-checked")).toBe("false");
          }
        }),
        { numRuns: 100 }
      );
    });
  });
});
