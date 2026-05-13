/**
 * Property 4: Consent state serialization round-trip
 *
 * For any valid ConsentState object, serializing to localStorage and
 * deserializing back should produce an object deeply equal to the original.
 *
 * Validates: Requirement 7.4
 */
const fc = require("fast-check");
const { StateManager } = require("../consent.js");

const consentStateArb = fc.record({
  performanceCookies: fc.boolean(),
  functionalCookies: fc.boolean(),
  targetingCookies: fc.boolean(),
  socialMediaCookies: fc.boolean(),
  timestamp: fc.integer({ min: 0 })
});

describe("Feature: spotify-privacy-consent-ui", () => {
  describe("Property 4: Consent state serialization round-trip", () => {
    beforeEach(() => {
      localStorage.clear();
    });

    test("serializing a ConsentState to localStorage and deserializing produces a deeply equal object", () => {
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
