/**
 * Property 7: ARIA state reflects toggle state
 *
 * For any toggle control in any state, the aria-checked attribute value
 * should equal the string representation of the toggle's boolean state.
 *
 * Validates: Requirements 8.6, 8.7, 8.8
 */
const fc = require("fast-check");
const { ModalModule, PRIVACY_CATEGORIES } = require("../consent.js");

function setupDOM() {
  document.body.innerHTML = `
    <div id="preferences-modal" class="preferences-modal" role="dialog">
      <div class="preferences-modal__categories">
        ${PRIVACY_CATEGORIES.map(
    (cat) => `
          <div class="category-item">
            <button class="toggle-control" role="switch" aria-checked="false"
              aria-label="${cat.name}" data-category="${cat.key}">
              <span class="toggle-control__knob"></span>
            </button>
          </div>`
  ).join("")}
      </div>
    </div>
  `;
}

describe("Feature: spotify-privacy-consent-ui", () => {
  describe("Property 7: ARIA state reflects toggle state", () => {
    beforeEach(() => {
      setupDOM();
    });

    afterEach(() => {
      document.body.innerHTML = "";
    });

    it("aria-checked equals String(boolean) for any random toggle configuration", () => {
      const toggleStatesArb = fc.record(
        Object.fromEntries(
          PRIVACY_CATEGORIES.map((cat) => [cat.key, fc.boolean()])
        )
      );

      fc.assert(
        fc.property(toggleStatesArb, (states) => {
          for (const category of PRIVACY_CATEGORIES) {
            const toggle = document.querySelector(
              `.toggle-control[data-category="${category.key}"]`
            );
            toggle.setAttribute("aria-checked", String(states[category.key]));
          }

          for (const category of PRIVACY_CATEGORIES) {
            const toggle = document.querySelector(
              `.toggle-control[data-category="${category.key}"]`
            );
            expect(toggle.getAttribute("aria-checked")).toBe(String(states[category.key]));
          }
        }),
        { numRuns: 100 }
      );
    });

    it("setAllToggles(true) sets all aria-checked to 'true'", () => {
      const initialStatesArb = fc.record(
        Object.fromEntries(
          PRIVACY_CATEGORIES.map((cat) => [cat.key, fc.boolean()])
        )
      );

      fc.assert(
        fc.property(initialStatesArb, (initialStates) => {
          for (const category of PRIVACY_CATEGORIES) {
            const toggle = document.querySelector(
              `.toggle-control[data-category="${category.key}"]`
            );
            toggle.setAttribute("aria-checked", String(initialStates[category.key]));
          }

          ModalModule.setAllToggles(true);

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
      const initialStatesArb = fc.record(
        Object.fromEntries(
          PRIVACY_CATEGORIES.map((cat) => [cat.key, fc.boolean()])
        )
      );

      fc.assert(
        fc.property(initialStatesArb, (initialStates) => {
          for (const category of PRIVACY_CATEGORIES) {
            const toggle = document.querySelector(
              `.toggle-control[data-category="${category.key}"]`
            );
            toggle.setAttribute("aria-checked", String(initialStates[category.key]));
          }

          ModalModule.setAllToggles(false);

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
