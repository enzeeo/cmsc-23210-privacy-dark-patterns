/**
 * Property 7: Save preserves current toggle states
 *
 * For any combination of Toggle aria-checked states in the Preferences_Modal,
 * when the user clicks "Save Settings", the ConsentState saved by StateManager
 * SHALL have each Non_Essential_Category value exactly equal to the corresponding
 * Toggle's aria-checked state at the moment of the click.
 *
 * Validates: Requirements 8.1
 */
const fc = require("fast-check");
const { StateManager, ModalModule } = require("../consent.js");

function setupDOM() {
  document.body.innerHTML = `
    <div id="consent-modal-overlay">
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
}

describe("Feature: zalando-privacy-consent-ui", () => {
  describe("Property 7: Save preserves current toggle states", () => {
    beforeEach(() => {
      setupDOM();
      ModalModule.init();
      // Show the modal overlay (remove hidden class) so the button works
      const overlay = document.getElementById("consent-modal-overlay");
      overlay.classList.remove("hidden");
      localStorage.clear();
    });

    afterEach(() => {
      document.body.innerHTML = "";
      localStorage.clear();
    });

    it("clicking Save Settings stores a ConsentState that exactly matches the toggle aria-checked states", () => {
      fc.assert(
        fc.property(
          fc.boolean(),
          fc.boolean(),
          fc.boolean(),
          fc.boolean(),
          (performanceState, marketingState, personalisationState, socialState) => {
            localStorage.clear();

            // Set toggle aria-checked values to generated states
            const perfToggle = document.getElementById("toggle-performance");
            const marketToggle = document.getElementById("toggle-marketing");
            const persToggle = document.getElementById("toggle-personalisation");
            const socialToggle = document.getElementById("toggle-social");
            perfToggle.setAttribute("aria-checked", String(performanceState));
            marketToggle.setAttribute("aria-checked", String(marketingState));
            persToggle.setAttribute("aria-checked", String(personalisationState));
            socialToggle.setAttribute("aria-checked", String(socialState));

            // Click "Save Settings"
            document.getElementById("btn-save-settings").click();

            // Retrieve saved ConsentState from localStorage
            const saved = StateManager.getConsentState();

            // Verify saved state is not null
            expect(saved).not.toBeNull();

            // Verify each category matches the toggle state exactly
            expect(saved.performance).toBe(performanceState);
            expect(saved.marketing).toBe(marketingState);
            expect(saved.personalisation).toBe(personalisationState);
            expect(saved.social).toBe(socialState);

            // Verify timestamp > 0
            expect(saved.timestamp).toBeGreaterThan(0);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
