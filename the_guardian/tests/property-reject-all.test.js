/**
 * Property 3: Reject-all produces uniform false state
 *
 * For any random prior state (random booleans for each category),
 * calling StateManager.createUniformState(false) should produce a ConsentState
 * where every category key is false. The prior state is irrelevant —
 * the function should always produce all-false regardless of what was stored before.
 *
 * Validates: Requirements 2.2, 5.4
 */

const fc = require("fast-check");
const { StateManager, PRIVACY_CATEGORIES } = require("../consent.js");

describe("Feature: privacy-consent-ui", () => {
  describe("Property 3: Reject-all produces uniform false state", () => {
    beforeEach(() => {
      localStorage.clear();
    });

    it("createUniformState(false) produces all-false state regardless of prior state", () => {
      fc.assert(
        fc.property(
          // Generate a random prior state: random boolean for each category
          fc.record(
            PRIVACY_CATEGORIES.reduce((acc, cat) => {
              acc[cat.key] = fc.boolean();
              return acc;
            }, { timestamp: fc.nat() })
          ),
          (priorState) => {
            // Save a random prior state to localStorage
            StateManager.saveConsentState(priorState);

            // Invoke reject-all (createUniformState(false))
            const result = StateManager.createUniformState(false);

            // Verify every category key is false
            for (const category of PRIVACY_CATEGORIES) {
              expect(result[category.key]).toBe(false);
            }

            // Verify timestamp exists and is a number
            expect(typeof result.timestamp).toBe("number");
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
