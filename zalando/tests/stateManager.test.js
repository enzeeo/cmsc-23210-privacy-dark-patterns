/**
 * Unit tests for StateManager module
 * Validates: Requirements 9.1, 9.2, 9.3, 9.5, 9.6
 */
const { StateManager, PRIVACY_CATEGORIES } = require("../consent.js");

describe("PRIVACY_CATEGORIES", () => {
  test("contains exactly four non-essential categories", () => {
    expect(PRIVACY_CATEGORIES).toHaveLength(4);
  });

  test("each category has id, name, key, and description", () => {
    for (const cat of PRIVACY_CATEGORIES) {
      expect(typeof cat.id).toBe("string");
      expect(typeof cat.name).toBe("string");
      expect(typeof cat.key).toBe("string");
      expect(typeof cat.description).toBe("string");
    }
  });

  test("category keys are 'performance', 'marketing', 'personalisation', and 'social'", () => {
    const keys = PRIVACY_CATEGORIES.map((c) => c.key);
    expect(keys).toEqual(["performance", "marketing", "personalisation", "social"]);
  });
});

describe("StateManager", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("STORAGE_KEY", () => {
    test('equals "zalandoPrivacyConsent"', () => {
      expect(StateManager.STORAGE_KEY).toBe("zalandoPrivacyConsent");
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
        JSON.stringify({ performance: true, marketing: true, timestamp: 123 })
      );
      expect(StateManager.hasConsentState()).toBe(false);
    });

    test("returns false gracefully when localStorage is unavailable", () => {
      const spy = jest.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
        throw new Error("SecurityError");
      });
      expect(StateManager.hasConsentState()).toBe(false);
      spy.mockRestore();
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

    test("returns null for empty string", () => {
      localStorage.setItem(StateManager.STORAGE_KEY, "");
      expect(StateManager.getConsentState()).toBeNull();
    });

    test("returns null for null stored as string", () => {
      localStorage.setItem(StateManager.STORAGE_KEY, "null");
      expect(StateManager.getConsentState()).toBeNull();
    });

    test("returns null for a number stored as string", () => {
      localStorage.setItem(StateManager.STORAGE_KEY, "42");
      expect(StateManager.getConsentState()).toBeNull();
    });

    test("returns null when performance key has non-boolean value", () => {
      const invalid = {
        performance: "yes",
        marketing: true,
        personalisation: false,
        social: false,
        timestamp: 123
      };
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(invalid));
      expect(StateManager.getConsentState()).toBeNull();
    });

    test("returns null when marketing key has non-boolean value", () => {
      const invalid = {
        performance: true,
        marketing: 1,
        personalisation: false,
        social: false,
        timestamp: 123
      };
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(invalid));
      expect(StateManager.getConsentState()).toBeNull();
    });

    test("returns null when marketing key is missing", () => {
      const invalid = {
        performance: true,
        personalisation: false,
        social: false,
        timestamp: 123
      };
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(invalid));
      expect(StateManager.getConsentState()).toBeNull();
    });

    test("returns null when personalisation key is missing", () => {
      const invalid = {
        performance: true,
        marketing: false,
        social: false,
        timestamp: 123
      };
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(invalid));
      expect(StateManager.getConsentState()).toBeNull();
    });

    test("returns null when social key is missing", () => {
      const invalid = {
        performance: true,
        marketing: false,
        personalisation: false,
        timestamp: 123
      };
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(invalid));
      expect(StateManager.getConsentState()).toBeNull();
    });

    test("returns null when timestamp is missing", () => {
      const noTimestamp = {
        performance: true,
        marketing: false,
        personalisation: false,
        social: false
      };
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(noTimestamp));
      expect(StateManager.getConsentState()).toBeNull();
    });

    test("returns null when timestamp is not a number", () => {
      const badTimestamp = {
        performance: true,
        marketing: false,
        personalisation: false,
        social: false,
        timestamp: "not-a-number"
      };
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(badTimestamp));
      expect(StateManager.getConsentState()).toBeNull();
    });

    test("returns null when timestamp is 0", () => {
      const zeroTimestamp = {
        performance: true,
        marketing: false,
        personalisation: false,
        social: false,
        timestamp: 0
      };
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(zeroTimestamp));
      expect(StateManager.getConsentState()).toBeNull();
    });

    test("returns null when timestamp is negative", () => {
      const negativeTimestamp = {
        performance: true,
        marketing: false,
        personalisation: false,
        social: false,
        timestamp: -100
      };
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(negativeTimestamp));
      expect(StateManager.getConsentState()).toBeNull();
    });

    test("returns valid state with extra keys (tolerant parsing)", () => {
      const withExtra = {
        performance: true,
        marketing: false,
        personalisation: true,
        social: false,
        timestamp: 1700000000000,
        extraKey: "ignored"
      };
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify(withExtra));
      expect(StateManager.getConsentState()).toEqual(withExtra);
    });

    test("returns null gracefully when localStorage.getItem throws", () => {
      const spy = jest.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
        throw new Error("SecurityError: localStorage is not available");
      });
      expect(StateManager.getConsentState()).toBeNull();
      spy.mockRestore();
    });

    test("returns null for an object stored as an array", () => {
      localStorage.setItem(StateManager.STORAGE_KEY, JSON.stringify([true, false, 123]));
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

    test("returns true on successful save", () => {
      const state = StateManager.createUniformState(true);
      expect(StateManager.saveConsentState(state)).toBe(true);
    });

    test("returns false when localStorage is unavailable", () => {
      const spy = jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("QuotaExceededError");
      });
      const result = StateManager.saveConsentState(StateManager.createUniformState(true));
      expect(result).toBe(false);
      spy.mockRestore();
    });

    test("does not throw when localStorage is unavailable", () => {
      const spy = jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("QuotaExceededError");
      });
      expect(() => {
        StateManager.saveConsentState(StateManager.createUniformState(true));
      }).not.toThrow();
      spy.mockRestore();
    });
  });

  describe("createUniformState()", () => {
    test("creates state with all categories true when accepted=true", () => {
      const state = StateManager.createUniformState(true);
      expect(state.performance).toBe(true);
      expect(state.marketing).toBe(true);
      expect(state.personalisation).toBe(true);
      expect(state.social).toBe(true);
    });

    test("creates state with all categories false when accepted=false", () => {
      const state = StateManager.createUniformState(false);
      expect(state.performance).toBe(false);
      expect(state.marketing).toBe(false);
      expect(state.personalisation).toBe(false);
      expect(state.social).toBe(false);
    });

    test("includes a numeric timestamp greater than 0", () => {
      const before = Date.now();
      const state = StateManager.createUniformState(true);
      const after = Date.now();
      expect(typeof state.timestamp).toBe("number");
      expect(state.timestamp).toBeGreaterThan(0);
      expect(state.timestamp).toBeGreaterThanOrEqual(before);
      expect(state.timestamp).toBeLessThanOrEqual(after);
    });

    test("state has exactly performance, marketing, personalisation, social, and timestamp keys", () => {
      const state = StateManager.createUniformState(true);
      expect(Object.keys(state).sort()).toEqual(["marketing", "performance", "personalisation", "social", "timestamp"]);
    });
  });
});
