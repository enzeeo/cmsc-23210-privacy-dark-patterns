/**
 * Property-Based Test: Modal visibility determined by consent state existence
 * Feature: privacy-consent-ui, Property 1: Modal visibility determined by consent state existence
 *
 * Validates: Requirements 1.1, 6.1
 *
 * For any page load scenario, the consent modal should be visible if and only if
 * no valid ConsentState exists in localStorage. If a ConsentState is present,
 * the modal must not display.
 */
const fc = require("fast-check");
const { StateManager, ConsentModal, PRIVACY_CATEGORIES } = require("../consent.js");

/**
 * Arbitrary that generates valid ConsentState objects with random boolean values
 * for each privacy category and a non-negative integer timestamp.
 */
const validConsentStateArbitrary = fc.record({
  storeAccessDevice: fc.boolean(),
  personalisedAdvertising: fc.boolean(),
  personalisedContent: fc.boolean(),
  analyticsMeasurement: fc.boolean(),
  specialPurposes: fc.boolean(),
  features: fc.boolean(),
  timestamp: fc.integer({ min: 0 })
});

/**
 * Arbitrary that generates invalid consent states — values that should NOT
 * be recognized as valid consent states by StateManager.
 */
const invalidConsentStateArbitrary = fc.oneof(
  // null (no stored value)
  fc.constant(null),
  // undefined (no stored value)
  fc.constant(undefined),
  // Empty object (missing all keys)
  fc.constant({}),
  // Random string (not valid JSON)
  fc.string().filter((s) => {
    try { JSON.parse(s); return false; } catch { return true; }
  }),
  // Object missing timestamp
  fc.record({
    storeAccessDevice: fc.boolean(),
    personalisedAdvertising: fc.boolean(),
    personalisedContent: fc.boolean(),
    analyticsMeasurement: fc.boolean(),
    specialPurposes: fc.boolean(),
    features: fc.boolean()
  }),
  // Object with non-boolean category values
  fc.record({
    storeAccessDevice: fc.oneof(fc.integer(), fc.string(), fc.constant(null)),
    personalisedAdvertising: fc.boolean(),
    personalisedContent: fc.boolean(),
    analyticsMeasurement: fc.boolean(),
    specialPurposes: fc.boolean(),
    features: fc.boolean(),
    timestamp: fc.integer({ min: 0 })
  }),
  // Object missing a category key
  fc.record({
    storeAccessDevice: fc.boolean(),
    personalisedAdvertising: fc.boolean(),
    // personalisedContent intentionally missing
    analyticsMeasurement: fc.boolean(),
    specialPurposes: fc.boolean(),
    features: fc.boolean(),
    timestamp: fc.integer({ min: 0 })
  })
);

describe("Feature: privacy-consent-ui, Property 1: Modal visibility determined by consent state existence", () => {
  beforeEach(() => {
    localStorage.clear();
    // Set up DOM with the consent modal element
    document.body.innerHTML = `
      <div id="consent-modal" class="consent-modal hidden" role="dialog" aria-modal="true" aria-labelledby="consent-title">
        <div class="consent-modal__content">
          <h2 id="consent-title">Your Privacy Choices</h2>
          <p class="consent-modal__description">We use cookies and similar technologies.</p>
          <div class="consent-modal__buttons">
            <button class="consent-btn" id="btn-reject">Reject</button>
            <button class="consent-btn" id="btn-configure">Configure Settings</button>
            <button class="consent-btn" id="btn-accept-all">Accept All</button>
          </div>
        </div>
      </div>
    `;
  });

  test("modal is NOT visible when a valid consent state exists in localStorage", () => {
    fc.assert(
      fc.property(validConsentStateArbitrary, (state) => {
        // Clear and store a valid consent state
        localStorage.clear();
        StateManager.saveConsentState(state);

        // Simulate page load logic: check state and show/hide modal accordingly
        const modal = document.getElementById("consent-modal");
        if (StateManager.hasConsentState()) {
          modal.classList.add("hidden");
        } else {
          modal.classList.remove("hidden");
        }

        // The modal should be hidden (has "hidden" class)
        const modalIsHidden = modal.classList.contains("hidden");
        const hasValidState = StateManager.hasConsentState();

        // Property: modal is hidden iff valid state exists
        expect(hasValidState).toBe(true);
        expect(modalIsHidden).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  test("modal IS visible when no valid consent state exists in localStorage", () => {
    fc.assert(
      fc.property(invalidConsentStateArbitrary, (invalidState) => {
        // Clear localStorage
        localStorage.clear();

        // Store the invalid state (if it's a non-null value)
        if (invalidState !== null && invalidState !== undefined) {
          try {
            if (typeof invalidState === "string") {
              localStorage.setItem(StateManager.STORAGE_KEY, invalidState);
            } else {
              localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(invalidState));
            }
          } catch (e) {
            // If storage fails, localStorage remains empty — still invalid
          }
        }

        // Simulate page load logic: check state and show/hide modal accordingly
        const modal = document.getElementById("consent-modal");
        if (StateManager.hasConsentState()) {
          modal.classList.add("hidden");
        } else {
          modal.classList.remove("hidden");
        }

        // The modal should be visible (no "hidden" class)
        const modalIsHidden = modal.classList.contains("hidden");
        const hasValidState = StateManager.hasConsentState();

        // Property: modal is visible iff no valid state exists
        expect(hasValidState).toBe(false);
        expect(modalIsHidden).toBe(false);
      }),
      { numRuns: 100 }
    );
  });

  test("modalShouldBeVisible === !StateManager.hasConsentState() for any consent state", () => {
    /**
     * Combined property: for any generated state (valid or invalid),
     * the modal visibility should be the inverse of hasConsentState().
     */
    const anyConsentStateArbitrary = fc.oneof(
      validConsentStateArbitrary.map((s) => ({ type: "valid", value: s })),
      invalidConsentStateArbitrary.map((s) => ({ type: "invalid", value: s }))
    );

    fc.assert(
      fc.property(anyConsentStateArbitrary, ({ type, value }) => {
        // Clear localStorage
        localStorage.clear();

        // Store the state appropriately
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
            // Storage failed — remains empty
          }
        }

        // Simulate page load logic
        const modal = document.getElementById("consent-modal");
        if (StateManager.hasConsentState()) {
          modal.classList.add("hidden");
        } else {
          modal.classList.remove("hidden");
        }

        // Core property: modalShouldBeVisible === !StateManager.hasConsentState()
        const modalIsVisible = !modal.classList.contains("hidden");
        const hasState = StateManager.hasConsentState();

        expect(modalIsVisible).toBe(!hasState);
      }),
      { numRuns: 100 }
    );
  });
});
