/**
 * Property 5: Save preserves exact toggle configuration
 *
 * For any combination of boolean toggle states across all optional categories,
 * clicking "Confirm My Choices" should store a ConsentState whose category values
 * exactly match the toggle states at the time of save.
 *
 * Validates: Requirement 6.4
 */
const fc = require("fast-check");
const { ModalModule, StateManager, PRIVACY_CATEGORIES } = require("../consent.js");

function setupDOM() {
  const categoriesHTML = PRIVACY_CATEGORIES.map(
    (cat) => `
    <div class="category-item">
      <button class="toggle-control" role="switch" aria-checked="false"
        aria-label="${cat.name}" data-category="${cat.key}">
        <span class="toggle-control__knob"></span>
      </button>
    </div>`
  ).join("");

  document.body.innerHTML = `
    <div id="preferences-modal" class="preferences-modal" role="dialog">
      <div class="preferences-modal__dialog">
        <div class="preferences-modal__categories">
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

describe("Feature: spotify-privacy-consent-ui", () => {
  describe("Property 5: Save preserves exact toggle configuration", () => {
    beforeEach(() => {
      setupDOM();
      ModalModule.init();
      localStorage.clear();
    });

    afterEach(() => {
      document.body.innerHTML = "";
      localStorage.clear();
    });

    it("saving stores a ConsentState that exactly matches the toggle states", () => {
      const toggleConfigArb = fc.record(
        Object.fromEntries(
          PRIVACY_CATEGORIES.map((cat) => [cat.key, fc.boolean()])
        )
      );

      fc.assert(
        fc.property(toggleConfigArb, (toggleConfig) => {
          localStorage.clear();

          for (const category of PRIVACY_CATEGORIES) {
            const toggle = document.querySelector(
              `.toggle-control[data-category="${category.key}"]`
            );
            toggle.setAttribute("aria-checked", String(toggleConfig[category.key]));
          }

          document.getElementById("btn-confirm-choices").click();

          const storedState = StateManager.getConsentState();
          expect(storedState).not.toBeNull();

          for (const category of PRIVACY_CATEGORIES) {
            expect(storedState[category.key]).toBe(toggleConfig[category.key]);
          }

          expect(typeof storedState.timestamp).toBe("number");
        }),
        { numRuns: 100 }
      );
    });
  });
});
