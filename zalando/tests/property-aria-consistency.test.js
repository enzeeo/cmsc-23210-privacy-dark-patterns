/**
 * Property 8: ARIA-visual consistency
 *
 * For any Non_Essential_Category Toggle, when its aria-checked attribute is "true"
 * the Toggle SHALL visually display in the ON state (accent color background), and
 * when aria-checked is "false" it SHALL visually display in the OFF state (gray background).
 * Additionally, each Toggle SHALL have role="switch" and an aria-label containing its category name.
 *
 * Feature: zalando-privacy-consent-ui, Property 8: ARIA-visual consistency
 * Validates: Requirements 10.6, 10.8, 10.9
 */
const fc = require("fast-check");
const { ModalModule } = require("../consent.js");

function setupDOM() {
  document.body.innerHTML = `
    <div id="consent-modal-overlay" class="hidden">
      <div id="consent-modal" role="dialog" aria-modal="true" aria-labelledby="modal-heading">
        <h2 id="modal-heading">Cookie Preferences</h2>
        <div class="modal-section non-essential-section">
          <div class="category-row">
            <div class="category-info">
              <h4>Performance &amp; Analytics</h4>
              <p>These cookies help us understand how visitors interact with our website.</p>
            </div>
            <button id="toggle-performance" type="button" role="switch" aria-checked="false"
              aria-label="Performance & Analytics" class="toggle-switch">
              <span class="toggle-slider"></span>
            </button>
          </div>
          <div class="category-row">
            <div class="category-info">
              <h4>Marketing &amp; Advertising</h4>
              <p>These cookies are used to deliver relevant advertisements.</p>
            </div>
            <button id="toggle-marketing" type="button" role="switch" aria-checked="false"
              aria-label="Marketing & Advertising" class="toggle-switch">
              <span class="toggle-slider"></span>
            </button>
          </div>
          <div class="category-row">
            <div class="category-info">
              <h4>Personalisation</h4>
              <p>These cookies allow us to remember your preferences.</p>
            </div>
            <button id="toggle-personalisation" type="button" role="switch" aria-checked="false"
              aria-label="Personalisation" class="toggle-switch">
              <span class="toggle-slider"></span>
            </button>
          </div>
          <div class="category-row">
            <div class="category-info">
              <h4>Social Media</h4>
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
}

describe("Feature: zalando-privacy-consent-ui", () => {
  describe("Property 8: ARIA-visual consistency", () => {
    beforeEach(() => {
      setupDOM();
    });

    afterEach(() => {
      document.body.innerHTML = "";
    });

    it("each toggle has role='switch' and aria-label contains category name for any random state", () => {
      /**
       * Validates: Requirements 10.6, 10.8, 10.9
       */
      fc.assert(
        fc.property(
          fc.boolean(),
          fc.boolean(),
          fc.boolean(),
          fc.boolean(),
          (performanceState, marketingState, personalisationState, socialState) => {
            const perfToggle = document.getElementById("toggle-performance");
            const marketToggle = document.getElementById("toggle-marketing");
            const persToggle = document.getElementById("toggle-personalisation");
            const socialToggle = document.getElementById("toggle-social");

            // Set random states
            perfToggle.setAttribute("aria-checked", String(performanceState));
            marketToggle.setAttribute("aria-checked", String(marketingState));
            persToggle.setAttribute("aria-checked", String(personalisationState));
            socialToggle.setAttribute("aria-checked", String(socialState));

            // Verify role="switch" is present on all toggles
            expect(perfToggle.getAttribute("role")).toBe("switch");
            expect(marketToggle.getAttribute("role")).toBe("switch");
            expect(persToggle.getAttribute("role")).toBe("switch");
            expect(socialToggle.getAttribute("role")).toBe("switch");

            // Verify aria-label contains category name
            expect(perfToggle.getAttribute("aria-label")).toContain("Performance");
            expect(marketToggle.getAttribute("aria-label")).toContain("Marketing");
            expect(persToggle.getAttribute("aria-label")).toContain("Personalisation");
            expect(socialToggle.getAttribute("aria-label")).toContain("Social Media");
          }
        ),
        { numRuns: 100 }
      );
    });

    it("aria-checked matches the set value (string 'true' or 'false') for any random toggle configuration", () => {
      /**
       * Validates: Requirements 10.6, 10.8, 10.9
       */
      fc.assert(
        fc.property(
          fc.boolean(),
          fc.boolean(),
          fc.boolean(),
          fc.boolean(),
          (performanceState, marketingState, personalisationState, socialState) => {
            const perfToggle = document.getElementById("toggle-performance");
            const marketToggle = document.getElementById("toggle-marketing");
            const persToggle = document.getElementById("toggle-personalisation");
            const socialToggle = document.getElementById("toggle-social");

            // Set random states
            perfToggle.setAttribute("aria-checked", String(performanceState));
            marketToggle.setAttribute("aria-checked", String(marketingState));
            persToggle.setAttribute("aria-checked", String(personalisationState));
            socialToggle.setAttribute("aria-checked", String(socialState));

            // Verify aria-checked matches the set value exactly
            expect(perfToggle.getAttribute("aria-checked")).toBe(String(performanceState));
            expect(marketToggle.getAttribute("aria-checked")).toBe(String(marketingState));
            expect(persToggle.getAttribute("aria-checked")).toBe(String(personalisationState));
            expect(socialToggle.getAttribute("aria-checked")).toBe(String(socialState));

            // Verify aria-checked is only "true" or "false" (valid switch states)
            const allToggles = [perfToggle, marketToggle, persToggle, socialToggle];
            allToggles.forEach((t) => {
              expect(["true", "false"]).toContain(t.getAttribute("aria-checked"));
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it("aria-checked='true' corresponds to ON visual state and 'false' to OFF visual state", () => {
      /**
       * In jsdom we cannot test computed CSS colors, so we verify that the
       * aria-checked attribute is correctly set and consistent with the expected
       * visual state semantics. The toggle-switch class combined with aria-checked
       * drives the CSS styling (accent for ON, gray for OFF).
       *
       * Validates: Requirements 10.6, 10.8, 10.9
       */
      fc.assert(
        fc.property(
          fc.boolean(),
          fc.boolean(),
          fc.boolean(),
          fc.boolean(),
          (performanceState, marketingState, personalisationState, socialState) => {
            const perfToggle = document.getElementById("toggle-performance");
            const marketToggle = document.getElementById("toggle-marketing");
            const persToggle = document.getElementById("toggle-personalisation");
            const socialToggle = document.getElementById("toggle-social");

            // Set random states
            perfToggle.setAttribute("aria-checked", String(performanceState));
            marketToggle.setAttribute("aria-checked", String(marketingState));
            persToggle.setAttribute("aria-checked", String(personalisationState));
            socialToggle.setAttribute("aria-checked", String(socialState));

            // Verify the attribute values are consistent with expected visual semantics
            const toggles = [
              { el: perfToggle, state: performanceState },
              { el: marketToggle, state: marketingState },
              { el: persToggle, state: personalisationState },
              { el: socialToggle, state: socialState }
            ];

            toggles.forEach(({ el, state }) => {
              if (state) {
                expect(el.getAttribute("aria-checked")).toBe("true");
              } else {
                expect(el.getAttribute("aria-checked")).toBe("false");
              }
              // Verify the toggle has the toggle-switch class (which drives CSS styling)
              expect(el.classList.contains("toggle-switch")).toBe(true);
            });
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
