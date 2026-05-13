/**
 * Property 8: All optional toggles default to OFF
 *
 * When the modal is opened with no prior ConsentState, every optional
 * category toggle must have aria-checked="false". This is the core
 * privacy-friendly invariant of this implementation.
 *
 * Validates: Requirements 4.1, 4.4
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
    <div id="preferences-modal" class="preferences-modal hidden" role="dialog">
      <div class="preferences-modal__dialog">
        <div class="preferences-modal__categories">
          ${categoriesHTML}
        </div>
        <button id="btn-reject-all-modal">Reject All</button>
        <button id="btn-confirm-choices">Confirm My Choices</button>
      </div>
    </div>
  `;
}

describe("Feature: spotify-privacy-consent-ui", () => {
  describe("Property 8: All optional toggles default to OFF", () => {
    beforeEach(() => {
      setupDOM();
      localStorage.clear();
    });

    afterEach(() => {
      document.body.innerHTML = "";
      localStorage.clear();
    });

    it("all optional toggles are false when modal opens with no prior consent state", () => {
      /**
       * We generate random DOM states (some toggles pre-set to true) to verify
       * that ModalModule.show() always resets them to false when no ConsentState exists.
       */
      const preSetStatesArb = fc.record(
        Object.fromEntries(
          PRIVACY_CATEGORIES.map((cat) => [cat.key, fc.boolean()])
        )
      );

      fc.assert(
        fc.property(preSetStatesArb, (preSetStates) => {
          // Ensure no consent state is stored
          localStorage.clear();

          // Pre-set toggles to random values (simulating stale DOM state)
          for (const category of PRIVACY_CATEGORIES) {
            const toggle = document.querySelector(
              `.toggle-control[data-category="${category.key}"]`
            );
            toggle.setAttribute("aria-checked", String(preSetStates[category.key]));
          }

          // Open the modal — should reset all to false since no ConsentState
          ModalModule.show();

          // All toggles must be false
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
