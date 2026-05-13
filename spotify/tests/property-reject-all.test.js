/**
 * Property 3: Reject-all produces uniform false state
 *
 * For any random prior state, calling StateManager.createUniformState(false)
 * should produce a ConsentState where every optional category key is false.
 *
 * Validates: Requirements 2.3, 6.1, 6.2
 */
const fc = require("fast-check");
const { StateManager, PRIVACY_CATEGORIES } = require("../consent.js");

describe("Feature: spotify-privacy-consent-ui", () => {
  describe("Property 3: Reject-all produces uniform false state", () => {
    beforeEach(() => {
      localStorage.clear();
    });

    it("createUniformState(false) produces all-false state regardless of prior state", () => {
      fc.assert(
        fc.property(
          fc.record(
            PRIVACY_CATEGORIES.reduce((acc, cat) => {
              acc[cat.key] = fc.boolean();
              return acc;
            }, { timestamp: fc.nat() })
          ),
          (priorState) => {
            StateManager.saveConsentState(priorState);

            const result = StateManager.createUniformState(false);

            for (const category of PRIVACY_CATEGORIES) {
              expect(result[category.key]).toBe(false);
            }

            expect(typeof result.timestamp).toBe("number");
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
