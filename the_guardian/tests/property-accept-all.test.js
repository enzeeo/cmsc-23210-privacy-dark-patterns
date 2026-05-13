/**
 * Property 2: Accept-all produces uniform true state
 *
 * For any random prior state (random booleans for each category),
 * calling StateManager.createUniformState(true) should produce a ConsentState
 * where every category key is true. The prior state is irrelevant — the function
 * should always produce all-true regardless of what was stored before.
 *
 * Feature: privacy-consent-ui
 * Property 2: Accept-all produces uniform true state
 *
 * Validates: Requirements 2.1, 5.5
 */

const fc = require("fast-check");
const { StateManager, PRIVACY_CATEGORIES } = require("../consent.js");

describe("Feature: privacy-consent-ui", () => {
  describe("Property 2: Accept-all produces uniform true state", () => {
    it("createUniformState(true) produces all-true state regardless of prior state", () => {
      // Arbitrary for generating a random prior consent state (one boolean per category)
      const priorStateArb = fc.record(
        Object.fromEntries(
          PRIVACY_CATEGORIES.map((cat) => [cat.key, fc.boolean()])
        )
      );

      fc.assert(
        fc.property(priorStateArb, (priorState) => {
          // The prior state exists but is irrelevant to createUniformState
          // We just demonstrate that no matter what prior state was configured,
          // createUniformState(true) always yields all-true.

          const result = StateManager.createUniformState(true);

          // Every category key must be true
          for (const category of PRIVACY_CATEGORIES) {
            expect(result[category.key]).toBe(true);
          }

          // Verify timestamp is a number
          expect(typeof result.timestamp).toBe("number");
        }),
        { numRuns: 100 }
      );
    });
  });
});
