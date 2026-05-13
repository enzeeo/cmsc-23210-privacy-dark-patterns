/**
 * Property 5: Non-essential toggles default to OFF
 *
 * For any invalid or absent ConsentState in localStorage (including null,
 * malformed JSON, objects missing required keys, or objects with non-boolean
 * category values), when the Preferences_Modal is opened, all Non_Essential_Category
 * Toggles SHALL have aria-checked set to "false".
 *
 * Validates: Requirements 6.1, 6.3, 6.4, 12.6
 */
const fc = require("fast-check");
const { StateManager, ModalModule } = require("../consent.js");

function setupDOM() {
  document.body.innerHTML = `
    <div id="consent-modal-overlay" class="hidden">
      <div id="consent-modal" role="dialog" aria-modal="true" aria-labelledby="modal-heading">
        <h2 id="modal-heading">Cookie Preferences</h2>
        <div class="modal-section non-essential-section">
          <div class="category-row">
            <button id="toggle-performance" type="button" role="switch" aria-checked="false"
              aria-label="Performance & Analytics" class="toggle-switch">
              <span class="toggle-slider"></span>
            </button>
          </div>
          <div class="category-row">
            <button id="toggle-marketing" type="button" role="switch" aria-checked="false"
              aria-label="Marketing" class="toggle-switch">
              <span class="toggle-slider"></span>
            </button>
          </div>
          <div class="category-row">
            <button id="toggle-personalisation" type="button" role="switch" aria-checked="false"
              aria-label="Personalisation" class="toggle-switch">
              <span class="toggle-slider"></span>
            </button>
          </div>
          <div class="category-row">
            <button id="toggle-social" type="button" role="switch" aria-checked="false"
              aria-label="Social Media" class="toggle-switch">
              <span class="toggle-slider"></span>
            </button>
          </div>
        </div>
        <div class="modal-buttons">
          <button id="btn-modal-only-necessary" type="button">Only essential</button>
          <button id="btn-save-settings" type="button">Save Settings</button>
          <button id="btn-modal-accept-all" type="button">Accept all</button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Arbitrary that generates random invalid localStorage values.
 * These represent all the ways a stored ConsentState can be invalid:
 * - null (absent)
 * - malformed JSON strings
 * - objects missing required keys
 * - objects with non-boolean category values
 * - objects with timestamp <= 0
 * - empty strings
 * - numbers
 * - arrays
 */
const invalidConsentStateArb = fc.oneof(
  // null (absent — nothing stored)
  fc.constant(null),
  // empty string
  fc.constant(""),
  // random non-JSON strings (malformed JSON)
  fc.string().filter((s) => {
    try { JSON.parse(s); return false; } catch { return true; }
  }),
  // numbers stored as strings
  fc.integer().map((n) => String(n)),
  // arrays stored as JSON
  fc.array(fc.anything()).map((arr) => JSON.stringify(arr)),
  // objects missing the "performance" key
  fc.record({
    marketing: fc.boolean(),
    timestamp: fc.integer({ min: 1 })
  }).map((obj) => JSON.stringify(obj)),
  // objects missing the "marketing" key
  fc.record({
    performance: fc.boolean(),
    timestamp: fc.integer({ min: 1 })
  }).map((obj) => JSON.stringify(obj)),
  // objects missing the "timestamp" key
  fc.record({
    performance: fc.boolean(),
    marketing: fc.boolean()
  }).map((obj) => JSON.stringify(obj)),
  // objects with non-boolean performance value
  fc.record({
    performance: fc.oneof(fc.integer(), fc.string(), fc.constant(null)),
    marketing: fc.boolean(),
    timestamp: fc.integer({ min: 1 })
  }).map((obj) => JSON.stringify(obj)),
  // objects with non-boolean marketing value
  fc.record({
    performance: fc.boolean(),
    marketing: fc.oneof(fc.integer(), fc.string(), fc.constant(null)),
    timestamp: fc.integer({ min: 1 })
  }).map((obj) => JSON.stringify(obj)),
  // objects with timestamp <= 0
  fc.record({
    performance: fc.boolean(),
    marketing: fc.boolean(),
    timestamp: fc.integer({ max: 0 })
  }).map((obj) => JSON.stringify(obj))
);

describe("Feature: zalando-privacy-consent-ui", () => {
  describe("Property 5: Non-essential toggles default to OFF", () => {
    beforeEach(() => {
      setupDOM();
      localStorage.clear();
    });

    afterEach(() => {
      document.body.innerHTML = "";
      localStorage.clear();
    });

    it("all non-essential toggles have aria-checked='false' when modal opens with invalid/absent ConsentState", () => {
      fc.assert(
        fc.property(invalidConsentStateArb, (invalidValue) => {
          // Reset DOM toggles to random "true" state to ensure show() resets them
          const perfToggle = document.getElementById("toggle-performance");
          const marketToggle = document.getElementById("toggle-marketing");
          const persToggle = document.getElementById("toggle-personalisation");
          const socialToggle = document.getElementById("toggle-social");
          perfToggle.setAttribute("aria-checked", "true");
          marketToggle.setAttribute("aria-checked", "true");
          persToggle.setAttribute("aria-checked", "true");
          socialToggle.setAttribute("aria-checked", "true");

          // Set localStorage to the invalid value (or remove if null)
          if (invalidValue === null) {
            localStorage.removeItem(StateManager.STORAGE_KEY);
          } else {
            localStorage.setItem(StateManager.STORAGE_KEY, invalidValue);
          }

          // Open the modal — should load toggle states and default all to OFF
          ModalModule.show();

          // Verify all non-essential toggles are OFF
          expect(perfToggle.getAttribute("aria-checked")).toBe("false");
          expect(marketToggle.getAttribute("aria-checked")).toBe("false");
          expect(persToggle.getAttribute("aria-checked")).toBe("false");
          expect(socialToggle.getAttribute("aria-checked")).toBe("false");
        }),
        { numRuns: 100 }
      );
    });
  });
});
