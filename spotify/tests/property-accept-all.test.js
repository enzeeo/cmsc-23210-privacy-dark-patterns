/**
 * Property 2: Accept-all produces uniform true state
 *
 * For any random prior state, calling StateManager.createUniformState(true)
 * should produce a ConsentState where every optional category key is true.
 *
 * Validates: Requirements 2.1
 */
const fc = require("fast-check");
const { StateManager, PRIVACY_CATEGORIES } = require("../consent.js");

describe("Feature: spotify-privacy-consent-ui", () => {
  describe("Property 2: Accept-all produces uniform true state", () => {
    it("createUniformState(true) produces all-true state regardless of prior state", () => {
      const priorStateArb = fc.record(
        Object.fromEntries(
          PRIVACY_CATEGORIES.map((cat) => [cat.key, fc.boolean()])
        )
      );

      fc.assert(
        fc.property(priorStateArb, (priorState) => {
          const result = StateManager.createUniformState(true);

          for (const category of PRIVACY_CATEGORIES) {
            expect(result[category.key]).toBe(true);
          }

          expect(typeof result.timestamp).toBe("number");
        }),
        { numRuns: 100 }
      );
    });
  });
});
