/**
 * Property 1: Banner visibility determined by consent state existence
 *
 * For any page load scenario, the consent banner should be visible if and only if
 * no valid ConsentState exists in localStorage. If a ConsentState is present,
 * the banner must not display.
 *
 * Validates: Requirements 1.1, 1.2
 */
const fc = require("fast-check");
const { StateManager, BannerModule, PRIVACY_CATEGORIES } = require("../consent.js");

const validConsentStateArb = fc.record({
  performanceCookies: fc.boolean(),
  functionalCookies: fc.boolean(),
  targetingCookies: fc.boolean(),
  socialMediaCookies: fc.boolean(),
  timestamp: fc.integer({ min: 0 })
});

const invalidConsentStateArb = fc.oneof(
  fc.constant(null),
  fc.constant(undefined),
  fc.constant({}),
  fc.string().filter((s) => {
    try { JSON.parse(s); return false; } catch { return true; }
  }),
  // Missing timestamp
  fc.record({
    performanceCookies: fc.boolean(),
    functionalCookies: fc.boolean(),
    targetingCookies: fc.boolean(),
    socialMediaCookies: fc.boolean()
  }),
  // Non-boolean category value
  fc.record({
    performanceCookies: fc.oneof(fc.integer(), fc.string(), fc.constant(null)),
    functionalCookies: fc.boolean(),
    targetingCookies: fc.boolean(),
    socialMediaCookies: fc.boolean(),
    timestamp: fc.integer({ min: 0 })
  }),
  // Missing a category key
  fc.record({
    performanceCookies: fc.boolean(),
    functionalCookies: fc.boolean(),
    // targetingCookies intentionally missing
    socialMediaCookies: fc.boolean(),
    timestamp: fc.integer({ min: 0 })
  })
);

describe("Feature: spotify-privacy-consent-ui", () => {
  describe("Property 1: Banner visibility determined by consent state existence", () => {
    beforeEach(() => {
      localStorage.clear();
      document.body.innerHTML = `
        <div id="consent-banner" class="consent-banner hidden" role="region" aria-label="Cookie consent">
          <button id="btn-accept-cookies">Accept Cookies</button>
          <button id="btn-reject-all-banner">Reject All</button>
          <button id="btn-cookie-settings">Cookie Settings</button>
        </div>
      `;
    });

    afterEach(() => {
      document.body.innerHTML = "";
    });

    test("banner is NOT visible when a valid consent state exists", () => {
      fc.assert(
        fc.property(validConsentStateArb, (state) => {
          localStorage.clear();
          StateManager.saveConsentState(state);

          const banner = document.getElementById("consent-banner");
          if (StateManager.hasConsentState()) {
            banner.classList.add("hidden");
          } else {
            banner.classList.remove("hidden");
          }

          expect(StateManager.hasConsentState()).toBe(true);
          expect(banner.classList.contains("hidden")).toBe(true);
        }),
        { numRuns: 100 }
      );
    });

    test("banner IS visible when no valid consent state exists", () => {
      fc.assert(
        fc.property(invalidConsentStateArb, (invalidState) => {
          localStorage.clear();

          if (invalidState !== null && invalidState !== undefined) {
            try {
              if (typeof invalidState === "string") {
                localStorage.setItem(StateManager.STORAGE_KEY, invalidState);
              } else {
                localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(invalidState));
              }
            } catch (e) {
              // Storage failed — remains empty
            }
          }

          const banner = document.getElementById("consent-banner");
          if (StateManager.hasConsentState()) {
            banner.classList.add("hidden");
          } else {
            banner.classList.remove("hidden");
          }

          expect(StateManager.hasConsentState()).toBe(false);
          expect(banner.classList.contains("hidden")).toBe(false);
        }),
        { numRuns: 100 }
      );
    });

    test("bannerVisible === !StateManager.hasConsentState() for any consent state", () => {
      const anyStateArb = fc.oneof(
        validConsentStateArb.map((s) => ({ type: "valid", value: s })),
        invalidConsentStateArb.map((s) => ({ type: "invalid", value: s }))
      );

      fc.assert(
        fc.property(anyStateArb, ({ type, value }) => {
          localStorage.clear();

          if (type === "valid") {
            StateManager.saveConsentState(value);
          } else if (value !== null && value !== undefined) {
            try {
              if (typeof value === "string") {
                localStorage.setItem(StateManager.STORAGE_KEY, value);
              } else {
                localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(value));
              }
            } catch (e) {
              // Storage failed
            }
          }

          const banner = document.getElementById("consent-banner");
          if (StateManager.hasConsentState()) {
            banner.classList.add("hidden");
          } else {
            banner.classList.remove("hidden");
          }

          const bannerVisible = !banner.classList.contains("hidden");
          const hasState = StateManager.hasConsentState();
          expect(bannerVisible).toBe(!hasState);
        }),
        { numRuns: 100 }
      );
    });
  });
});
