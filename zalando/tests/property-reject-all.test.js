/**
 * Property 6: Reject-all sets all categories to false
 *
 * For any prior ConsentState (valid or invalid) and any set of current Toggle states
 * in the Preferences_Modal, when the user clicks "Only Necessary" (in the Modal),
 * the StateManager SHALL save a ConsentState where all Non_Essential_Category values
 * are false and the timestamp is a number greater than 0.
 *
 * Validates: Requirements 2.1, 8.3, 8.4
 */
const fc = require("fast-check");
const { StateManager, ModalModule } = require("../consent.js");

const modalHTML = `
  <div id="consent-modal-overlay" class="hidden">
    <div id="consent-modal" role="dialog" aria-modal="true" aria-labelledby="modal-heading">
      <h2 id="modal-heading">Cookie Preferences</h2>
      <p>Manage your cookie preferences below.</p>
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

// Arbitrary for valid prior ConsentState
const validPriorStateArb = fc.record({
  performance: fc.boolean(),
  marketing: fc.boolean(),
  personalisation: fc.boolean(),
  social: fc.boolean(),
  timestamp: fc.integer({ min: 1 })
});

// Arbitrary for optional prior state (either a valid state or nothing)
const optionalPriorStateArb = fc.option(validPriorStateArb, { nil: null });

describe("Feature: zalando-privacy-consent-ui", () => {
  describe("Property 6: Reject-all sets all categories to false", () => {
    beforeEach(() => {
      localStorage.clear();
      document.body.innerHTML = modalHTML;
    });

    afterEach(() => {
      document.body.innerHTML = "";
    });

    test("clicking 'Only Necessary' in modal saves all categories as false with timestamp > 0, regardless of prior state and toggle configuration", () => {
      fc.assert(
        fc.property(
          fc.boolean(), // initial performance toggle state
          fc.boolean(), // initial marketing toggle state
          fc.boolean(), // initial personalisation toggle state
          fc.boolean(), // initial social toggle state
          optionalPriorStateArb, // optional prior ConsentState in localStorage
          (initPerformance, initMarketing, initPersonalisation, initSocial, priorState) => {
            // Reset DOM and localStorage for each iteration
            localStorage.clear();
            document.body.innerHTML = modalHTML;

            // Optionally set prior state in localStorage
            if (priorState !== null) {
              StateManager.saveConsentState(priorState);
            }

            // Show the modal (remove hidden from overlay)
            const overlay = document.getElementById("consent-modal-overlay");
            overlay.classList.remove("hidden");

            // Initialize ModalModule to wire event listeners
            ModalModule.init();

            // Set toggle states to random values
            const perfToggle = document.getElementById("toggle-performance");
            const marketToggle = document.getElementById("toggle-marketing");
            const persToggle = document.getElementById("toggle-personalisation");
            const socialToggle = document.getElementById("toggle-social");
            perfToggle.setAttribute("aria-checked", String(initPerformance));
            marketToggle.setAttribute("aria-checked", String(initMarketing));
            persToggle.setAttribute("aria-checked", String(initPersonalisation));
            socialToggle.setAttribute("aria-checked", String(initSocial));

            // Click "Only Necessary" button
            const btnOnlyNecessary = document.getElementById("btn-modal-only-necessary");
            btnOnlyNecessary.click();

            // Verify the saved ConsentState
            const savedState = StateManager.getConsentState();
            expect(savedState).not.toBeNull();
            expect(savedState.performance).toBe(false);
            expect(savedState.marketing).toBe(false);
            expect(savedState.personalisation).toBe(false);
            expect(savedState.social).toBe(false);
            expect(typeof savedState.timestamp).toBe("number");
            expect(savedState.timestamp).toBeGreaterThan(0);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
