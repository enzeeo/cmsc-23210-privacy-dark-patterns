/**
 * Property 6: Toggle inverts category state (involution)
 *
 * For any optional category in any boolean state, toggling it should produce
 * the opposite state. Toggling twice should return to the original state.
 *
 * Validates: Requirements 5.1, 5.2, 5.3
 */
const fc = require("fast-check");
const { ModalModule, PRIVACY_CATEGORIES } = require("../consent.js");

describe("Feature: spotify-privacy-consent-ui", () => {
  describe("Property 6: Toggle inverts category state", () => {
    it("toggling a category inverts its state, and double-toggle restores original", () => {
      const categoryIndexArb = fc.integer({ min: 0, max: PRIVACY_CATEGORIES.length - 1 });
      const initialStateArb = fc.boolean();

      fc.assert(
        fc.property(categoryIndexArb, initialStateArb, (categoryIndex, initialState) => {
          const category = PRIVACY_CATEGORIES[categoryIndex];

          document.body.innerHTML = `
            <div id="preferences-modal">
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

          const toggle = document.querySelector(
            `.toggle-control[data-category="${category.key}"]`
          );
          toggle.setAttribute("aria-checked", String(initialState));

          ModalModule.init();

          // First click: should invert
          toggle.click();
          const afterFirst = toggle.getAttribute("aria-checked") === "true";
          expect(afterFirst).toBe(!initialState);

          // Second click: should restore original (involution)
          toggle.click();
          const afterSecond = toggle.getAttribute("aria-checked") === "true";
          expect(afterSecond).toBe(initialState);
        }),
        { numRuns: 100 }
      );
    });
  });
});
