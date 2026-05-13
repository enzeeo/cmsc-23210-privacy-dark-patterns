/**
 * Property 2: Serialization round-trip
 *
 * For any valid ConsentState object (with boolean performance, boolean marketing,
 * and numeric timestamp > 0), serializing it to localStorage via StateManager.saveConsentState
 * and then deserializing via StateManager.getConsentState SHALL produce an object deeply
 * equal to the original.
 *
 * Validates: Requirements 9.4
 */
const fc = require("fast-check");
const { StateManager } = require("../consent.js");

const consentStateArb = fc.record({
  performance: fc.boolean(),
  marketing: fc.boolean(),
  personalisation: fc.boolean(),
  social: fc.boolean(),
  timestamp: fc.integer({ min: 1 })
});

describe("Feature: zalando-privacy-consent-ui", () => {
  describe("Property 2: Serialization round-trip", () => {
    beforeEach(() => {
      localStorage.clear();
    });

    test("serializing a valid ConsentState to localStorage and deserializing produces a deeply equal object", () => {
      fc.assert(
        fc.property(consentStateArb, (state) => {
          StateManager.saveConsentState(state);
          const retrieved = StateManager.getConsentState();
          expect(retrieved).toEqual(state);
        }),
        { numRuns: 100 }
      );
    });
  });
});
