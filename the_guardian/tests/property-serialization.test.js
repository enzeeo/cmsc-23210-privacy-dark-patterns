/**
 * Property-Based Test: Consent state serialization round-trip
 * Feature: privacy-consent-ui, Property 4: Consent state serialization round-trip
 *
 * Validates: Requirements 2.4, 6.2, 6.3
 *
 * For any valid ConsentState object (containing a boolean for each privacy category
 * and a timestamp), serializing it to localStorage and deserializing it back should
 * produce an object deeply equal to the original.
 */
const fc = require("fast-check");
const { StateManager, PRIVACY_CATEGORIES } = require("../consent.js");

/**
 * Arbitrary that generates valid ConsentState objects with random boolean values
 * for each privacy category and a non-negative integer timestamp.
 */
const consentStateArbitrary = fc.record({
  storeAccessDevice: fc.boolean(),
  personalisedAdvertising: fc.boolean(),
  personalisedContent: fc.boolean(),
  analyticsMeasurement: fc.boolean(),
  specialPurposes: fc.boolean(),
  features: fc.boolean(),
  timestamp: fc.integer({ min: 0 })
});

describe("Feature: privacy-consent-ui, Property 4: Consent state serialization round-trip", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("serializing a ConsentState to localStorage and deserializing produces a deeply equal object", () => {
    fc.assert(
      fc.property(consentStateArbitrary, (state) => {
        // Save the state to localStorage
        StateManager.saveConsentState(state);

        // Retrieve the state from localStorage
        const retrieved = StateManager.getConsentState();

        // The retrieved state should be deeply equal to the original
        expect(retrieved).toEqual(state);
      }),
      { numRuns: 100 }
    );
  });
});
