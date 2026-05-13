/**
 * Property 4: Toggle isolation
 *
 * For any Non_Essential_Category Toggle that is clicked, the aria-checked values
 * of all other Toggles SHALL remain unchanged after the click.
 *
 * Validates: Requirements 7.4
 */
const fc = require("fast-check");
const { ModalModule } = require("../consent.js");

const modalHTML = `
  <div id="consent-modal-overlay" class="hidden">
    <div id="consent-modal" role="dialog" aria-modal="true" aria-labelledby="modal-heading">
      <h2 id="modal-heading">Cookie Preferences</h2>
      <div class="modal-section non-essential-section">
        <div class="category-row">
          <div class="category-info">
            <h3>Performance &amp; Analytics</h3>
            <p>These cookies help us understand how visitors interact with our website.</p>
          </div>
          <button id="toggle-performance" type="button" role="switch" aria-checked="false"
            aria-label="Performance & Analytics" class="toggle-switch">
            <span class="toggle-slider"></span>
          </button>
        </div>
        <div class="category-row">
          <div class="category-info">
            <h3>Marketing</h3>
            <p>These cookies are used to deliver relevant advertisements.</p>
          </div>
          <button id="toggle-marketing" type="button" role="switch" aria-checked="false"
            aria-label="Marketing" class="toggle-switch">
            <span class="toggle-slider"></span>
          </button>
        </div>
        <div class="category-row">
          <div class="category-info">
            <h3>Personalisation</h3>
            <p>These cookies allow us to remember your preferences.</p>
          </div>
          <button id="toggle-personalisation" type="button" role="switch" aria-checked="false"
            aria-label="Personalisation" class="toggle-switch">
            <span class="toggle-slider"></span>
          </button>
        </div>
        <div class="category-row">
          <div class="category-info">
            <h3>Social Media</h3>
            <p>These cookies enable sharing content on social media platforms.</p>
          </div>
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

describe("Feature: zalando-privacy-consent-ui", () => {
  describe("Property 4: Toggle isolation", () => {
    beforeEach(() => {
      localStorage.clear();
      document.body.innerHTML = modalHTML;
      ModalModule.init();
    });

    afterEach(() => {
      document.body.innerHTML = "";
    });

    test("clicking one toggle does not change the aria-checked value of the other toggles", () => {
      fc.assert(
        fc.property(
          fc.boolean(),
          fc.boolean(),
          fc.boolean(),
          fc.boolean(),
          fc.constantFrom("toggle-performance", "toggle-marketing", "toggle-personalisation", "toggle-social"),
          (perfInitial, marketInitial, persInitial, socialInitial, toggleToClick) => {
            // Reset DOM and re-init for each iteration
            document.body.innerHTML = modalHTML;
            ModalModule.init();

            const allToggleIds = ["toggle-performance", "toggle-marketing", "toggle-personalisation", "toggle-social"];
            const initialStates = [perfInitial, marketInitial, persInitial, socialInitial];

            // Set initial states
            allToggleIds.forEach((id, i) => {
              document.getElementById(id).setAttribute("aria-checked", String(initialStates[i]));
            });

            // Record states of all OTHER toggles before click
            const otherToggleIds = allToggleIds.filter((id) => id !== toggleToClick);
            const otherStatesBefore = otherToggleIds.map((id) =>
              document.getElementById(id).getAttribute("aria-checked")
            );

            // Click the chosen toggle
            document.getElementById(toggleToClick).click();

            // Verify all OTHER toggles' aria-checked are unchanged
            otherToggleIds.forEach((id, i) => {
              expect(document.getElementById(id).getAttribute("aria-checked")).toBe(otherStatesBefore[i]);
            });
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
