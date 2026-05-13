/**
 * Unit tests for StateManager module
 */
const { StateManager, PRIVACY_CATEGORIES } = require("../consent.js");

describe("PRIVACY_CATEGORIES", () => {
  test("contains exactly six categories", () => {
    expect(PRIVACY_CATEGORIES).toHaveLength(6);
  });

  test("each category has id, name, key, and description", () => {
    for (const cat of PRIVACY_CATEGORIES) {
      expect(typeof cat.id).toBe("string");
      expect(typeof cat.name).toBe("string");
      expect(typeof cat.key).toBe("string");
      expect(typeof cat.description).toBe("string");
    }
  });

  test("category keys match expected ConsentState properties", () => {
    const keys = PRIVACY_CATEGORIES.map((c) => c.key);
    expect(keys).toEqual([
      "storeAccessDevice",
      "personalisedAdvertising",
      "personalisedContent",
      "analyticsMeasurement",
      "specialPurposes",
      "features"
    ]);
  });
});

describe("StateManager", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("STORAGE_KEY", () => {
    test('equals "privacyConsent"', () => {
      expect(StateManager.STORAGE_KEY).toBe("privacyConsent");
    });
  });

  describe("hasConsentState()", () => {
    test("returns false when no state is stored", () => {
      expect(StateManager.hasConsentState()).toBe(false);
    });

    test("returns true when a valid state is stored", () => {
      const state = StateManager.createUniformState(true);
      StateManager.saveConsentState(state);
      expect(StateManager.hasConsentState()).toBe(true);
    });

    test("returns false when stored data is malformed JSON", () => {
      localStorage.setItem(StateManager.STORAGE_KEY, "not valid json{{{");
      expect(StateManager.hasConsentState()).toBe(false);
    });

    test("returns false when stored data is missing required keys", () => {
      localStorage.setItem(
        StateManager.STORAGE_KEY,
        JSON.stringify({ storeAccessDevice: true, timestamp: 123 })
      );
      expect(StateManager.hasConsentState()).toBe(false);
    });
  });

  describe("getConsentState()", () => {
    test("returns null when nothing is stored", () => {
      expect(StateManager.getConsentState()).toBeNull();
    });

    test("returns the stored state when valid", () => {
      const state = StateManager.createUniformState(false);
      StateManager.saveConsentState(state);
      const retrieved = StateManager.getConsentState();
      expect(retrieved).toEqual(state);
    });

    test("returns null for malformed JSON", () => {
      localStorage.setItem(StateManager.STORAGE_KEY, "}{bad");
      expect(StateManager.getConsentState()).toBeNull();
    });

    test("returns null when a category key has non-boolean value", () => {
      const invalid = {
        storeAccessDevice: "yes",
        personalisedAdvertising: true,
        personalisedContent: true,
        analyticsMeasurement: true,
        specialPurposes: true,
        features: true,
        timestamp: 123
      };
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(invalid));
      expect(StateManager.getConsentState()).toBeNull();
    });

    test("returns null when timestamp is missing", () => {
      const noTimestamp = {
        storeAccessDevice: true,
        personalisedAdvertising: true,
        personalisedContent: true,
        analyticsMeasurement: true,
        specialPurposes: true,
        features: true
      };
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(noTimestamp));
      expect(StateManager.getConsentState()).toBeNull();
    });

    test("returns null when timestamp is not a number", () => {
      const badTimestamp = {
        storeAccessDevice: true,
        personalisedAdvertising: true,
        personalisedContent: true,
        analyticsMeasurement: true,
        specialPurposes: true,
        features: true,
        timestamp: "not-a-number"
      };
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(badTimestamp));
      expect(StateManager.getConsentState()).toBeNull();
    });
  });

  describe("saveConsentState()", () => {
    test("stores state in localStorage under the correct key", () => {
      const state = StateManager.createUniformState(true);
      StateManager.saveConsentState(state);
      const raw = localStorage.getItem(StateManager.STORAGE_KEY);
      expect(JSON.parse(raw)).toEqual(state);
    });

    test("does not throw when localStorage is unavailable", () => {
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = () => {
        throw new Error("QuotaExceededError");
      };
      expect(() => {
        StateManager.saveConsentState(StateManager.createUniformState(true));
      }).not.toThrow();
      localStorage.setItem = originalSetItem;
    });
  });

  describe("createUniformState()", () => {
    test("creates state with all categories true when accepted=true", () => {
      const state = StateManager.createUniformState(true);
      for (const cat of PRIVACY_CATEGORIES) {
        expect(state[cat.key]).toBe(true);
      }
    });

    test("creates state with all categories false when accepted=false", () => {
      const state = StateManager.createUniformState(false);
      for (const cat of PRIVACY_CATEGORIES) {
        expect(state[cat.key]).toBe(false);
      }
    });

    test("includes a numeric timestamp", () => {
      const before = Date.now();
      const state = StateManager.createUniformState(true);
      const after = Date.now();
      expect(typeof state.timestamp).toBe("number");
      expect(state.timestamp).toBeGreaterThanOrEqual(before);
      expect(state.timestamp).toBeLessThanOrEqual(after);
    });

    test("state has exactly the category keys plus timestamp", () => {
      const state = StateManager.createUniformState(true);
      const expectedKeys = [...PRIVACY_CATEGORIES.map((c) => c.key), "timestamp"];
      expect(Object.keys(state).sort()).toEqual(expectedKeys.sort());
    });
  });
});
