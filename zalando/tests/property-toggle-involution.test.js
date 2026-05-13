/**
 * Property 3: Toggle involution
 *
 * For any Non_Essential_Category Toggle in any initial aria-checked state,
 * clicking the Toggle twice SHALL restore aria-checked to its value before
 * the first click.
 *
 * Validates: Requirements 7.1, 7.2, 7.3
 */
const fc = require("fast-check");
const { ModalModule } = require("../consent.js");

describe("Feature: zalando-privacy-consent-ui", () => {
  describe("Property 3: Toggle involution", () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <div id="consent-modal-overlay" class="hidden">
          <div id="consent-modal" role="dialog" aria-modal="true" aria-labelledby="modal-heading">
            <h2 id="modal-heading">Cookie Preferences</h2>
            <div class="modal-section non-essential-section">
              <div class="category-row">
                <button id="toggle-performance" type="button" role="switch" aria-checked="false"
                  aria-label="Performance & Analytics" class="toggle-switch">
                  <span class="toggle-slider"></span>
                </button>
              </div>
              <div class="category-row">
                <button id="toggle-marketing" type="button" role="switch" aria-checked="false"
                  aria-label="Marketing" class="toggle-switch">
                  <span class="toggle-slider"></span>
                </button>
              </div>
              <div class="category-row">
                <button id="toggle-personalisation" type="button" role="switch" aria-checked="false"
                  aria-label="Personalisation" class="toggle-switch">
                  <span class="toggle-slider"></span>
                </button>
              </div>
              <div class="category-row">
                <button id="toggle-social" type="button" role="switch" aria-checked="false"
                  aria-label="Social Media" class="toggle-switch">
                  <span class="toggle-slider"></span>
                </button>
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
      ModalModule.init();
    });

    test("clicking a toggle twice restores aria-checked to its original value", () => {
      fc.assert(
        fc.property(
          fc.constantFrom("toggle-performance", "toggle-marketing", "toggle-personalisation", "toggle-social"),
          fc.boolean(),
          (toggleId, initialState) => {
            const toggle = document.getElementById(toggleId);

            // Set the initial aria-checked state
            toggle.setAttribute("aria-checked", String(initialState));

            // Click once — should invert
            toggle.click();
            const afterFirstClick = toggle.getAttribute("aria-checked") === "true";
            expect(afterFirstClick).toBe(!initialState);

            // Click twice — should restore original (involution)
            toggle.click();
            const afterSecondClick = toggle.getAttribute("aria-checked") === "true";
            expect(afterSecondClick).toBe(initialState);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
