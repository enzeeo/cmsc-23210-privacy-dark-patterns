/**
 * Property 1: Banner visibility determined by ConsentState validity
 *
 * For any value stored in localStorage under the consent key, the banner SHALL be
 * visible if and only if the stored value is not a valid ConsentState (absent,
 * malformed JSON, missing required boolean performance or marketing keys, or
 * missing numeric timestamp).
 *
 * Validates: Requirements 1.1, 1.2
 */
const fc = require("fast-check");
const { StateManager, BannerModule } = require("../consent.js");

// Arbitrary for valid ConsentState objects
const validConsentStateArb = fc.record({
  performance: fc.boolean(),
  marketing: fc.boolean(),
  personalisation: fc.boolean(),
  social: fc.boolean(),
  timestamp: fc.integer({ min: 1 })
});

// Arbitrary for invalid localStorage values (various kinds of invalid data)
const invalidLocalStorageValueArb = fc.oneof(
  // null — nothing stored (localStorage.getItem returns null)
  fc.constant(null),
  // Malformed JSON strings that cannot be parsed
  fc.string().filter((s) => {
    try {
      JSON.parse(s);
      return false;
    } catch {
      return true;
    }
  }),
  // Valid JSON but not an object (numbers)
  fc.integer().map((n) => JSON.stringify(n)),
  // Valid JSON but not an object (arrays)
  fc.array(fc.anything()).map((a) => JSON.stringify(a)),
  // Valid JSON but not an object (strings)
  fc.string().map((s) => JSON.stringify(s)),
  // Object missing 'performance' key
  fc.record({
    marketing: fc.boolean(),
    personalisation: fc.boolean(),
    social: fc.boolean(),
    timestamp: fc.integer({ min: 1 })
  }).map((obj) => JSON.stringify(obj)),
  // Object missing 'marketing' key
  fc.record({
    performance: fc.boolean(),
    personalisation: fc.boolean(),
    social: fc.boolean(),
    timestamp: fc.integer({ min: 1 })
  }).map((obj) => JSON.stringify(obj)),
  // Object missing 'personalisation' key
  fc.record({
    performance: fc.boolean(),
    marketing: fc.boolean(),
    social: fc.boolean(),
    timestamp: fc.integer({ min: 1 })
  }).map((obj) => JSON.stringify(obj)),
  // Object missing 'social' key
  fc.record({
    performance: fc.boolean(),
    marketing: fc.boolean(),
    personalisation: fc.boolean(),
    timestamp: fc.integer({ min: 1 })
  }).map((obj) => JSON.stringify(obj)),
  // Object missing 'timestamp' key
  fc.record({
    performance: fc.boolean(),
    marketing: fc.boolean(),
    personalisation: fc.boolean(),
    social: fc.boolean()
  }).map((obj) => JSON.stringify(obj)),
  // Object with non-boolean performance
  fc.record({
    performance: fc.oneof(fc.integer(), fc.string(), fc.constant(null)),
    marketing: fc.boolean(),
    personalisation: fc.boolean(),
    social: fc.boolean(),
    timestamp: fc.integer({ min: 1 })
  }).map((obj) => JSON.stringify(obj)),
  // Object with non-boolean marketing
  fc.record({
    performance: fc.boolean(),
    marketing: fc.oneof(fc.integer(), fc.string(), fc.constant(null)),
    personalisation: fc.boolean(),
    social: fc.boolean(),
    timestamp: fc.integer({ min: 1 })
  }).map((obj) => JSON.stringify(obj)),
  // Object with timestamp <= 0
  fc.record({
    performance: fc.boolean(),
    marketing: fc.boolean(),
    personalisation: fc.boolean(),
    social: fc.boolean(),
    timestamp: fc.integer({ max: 0 })
  }).map((obj) => JSON.stringify(obj)),
  // Empty object
  fc.constant(JSON.stringify({}))
);

const bannerHTML = `
  <section id="consent-banner" class="hidden" role="region" aria-label="Cookie consent notification">
    <h2>We'll tailor your experience</h2>
    <p>We use cookies to improve your experience.</p>
    <div class="banner-buttons">
      <button id="btn-only-necessary" type="button">Only essential</button>
      <button id="btn-configure" type="button">Set preferences</button>
      <button id="btn-accept-all" type="button">Accept all</button>
    </div>
  </section>
`;

describe("Feature: zalando-privacy-consent-ui", () => {
  describe("Property 1: Banner visibility determined by ConsentState validity", () => {
    beforeEach(() => {
      localStorage.clear();
      document.body.innerHTML = bannerHTML;
    });

    afterEach(() => {
      document.body.innerHTML = "";
    });

    test("banner is NOT visible when a valid ConsentState exists in localStorage", () => {
      fc.assert(
        fc.property(validConsentStateArb, (state) => {
          // Reset DOM and localStorage for each iteration
          localStorage.clear();
          document.body.innerHTML = bannerHTML;

          // Store a valid ConsentState
          StateManager.saveConsentState(state);

          // Initialize banner (checks hasConsentState and shows/hides accordingly)
          BannerModule.init();

          const banner = document.getElementById("consent-banner");
          // Banner should remain hidden (has "hidden" class)
          expect(banner.classList.contains("hidden")).toBe(true);
        }),
        { numRuns: 100 }
      );
    });

    test("banner IS visible when no valid ConsentState exists in localStorage", () => {
      fc.assert(
        fc.property(invalidLocalStorageValueArb, (invalidValue) => {
          // Reset DOM and localStorage for each iteration
          localStorage.clear();
          document.body.innerHTML = bannerHTML;

          // Set the invalid value in localStorage (null means nothing stored)
          if (invalidValue !== null) {
            localStorage.setItem(StateManager.STORAGE_KEY, invalidValue);
          }

          // Initialize banner (checks hasConsentState and shows/hides accordingly)
          BannerModule.init();

          const banner = document.getElementById("consent-banner");
          // Banner should be visible (does NOT have "hidden" class)
          expect(banner.classList.contains("hidden")).toBe(false);
        }),
        { numRuns: 100 }
      );
    });

    test("banner visible iff stored value is not a valid ConsentState (combined property)", () => {
      const anyValueArb = fc.oneof(
        validConsentStateArb.map((s) => ({ type: "valid", value: s })),
        invalidLocalStorageValueArb.map((s) => ({ type: "invalid", value: s }))
      );

      fc.assert(
        fc.property(anyValueArb, ({ type, value }) => {
          // Reset DOM and localStorage for each iteration
          localStorage.clear();
          document.body.innerHTML = bannerHTML;

          if (type === "valid") {
            StateManager.saveConsentState(value);
          } else if (value !== null) {
            localStorage.setItem(StateManager.STORAGE_KEY, value);
          }

          // Initialize banner
          BannerModule.init();

          const banner = document.getElementById("consent-banner");
          const bannerVisible = !banner.classList.contains("hidden");
          const hasValidState = StateManager.hasConsentState();

          // Banner visible iff no valid state exists
          expect(bannerVisible).toBe(!hasValidState);
        }),
        { numRuns: 100 }
      );
    });
  });
});
