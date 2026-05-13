// Privacy Consent UI Logic

/**
 * Privacy categories configuration.
 * Each category maps to a key in the ConsentState object.
 */
const PRIVACY_CATEGORIES = [
  {
    id: "store-access-device",
    name: "Store and Access Information on Device",
    key: "storeAccessDevice",
    description: "Allow storage of information on your device, such as cookies and device identifiers."
  },
  {
    id: "personalised-advertising",
    name: "Personalised Advertising",
    key: "personalisedAdvertising",
    description: "Allow personalised ads based on your browsing activity and profile."
  },
  {
    id: "personalised-content",
    name: "Personalised Content",
    key: "personalisedContent",
    description: "Allow content to be tailored to your interests and browsing history."
  },
  {
    id: "analytics-measurement",
    name: "Analytics and Measurement",
    key: "analyticsMeasurement",
    description: "Allow measurement of site usage and performance to improve services."
  },
  {
    id: "special-purposes",
    name: "Special Purposes",
    key: "specialPurposes",
    description: "Allow data processing for security, fraud prevention, and debugging."
  },
  {
    id: "features",
    name: "Features",
    key: "features",
    description: "Allow technical features such as content delivery and geolocation."
  }
];

/**
 * StateManager module.
 * Stores consent state in memory only (not persisted across page loads).
 */
const StateManager = {
  /** In-memory consent state (not persisted across page loads) */
  _consentState: null,

  /**
   * Check if a valid consent state exists in memory.
   * @returns {boolean} true if a valid consent state is stored
   */
  hasConsentState() {
    return this.getConsentState() !== null;
  },

  /**
   * Retrieve stored consent state from memory.
   * Returns null if no state exists or if required keys are missing.
   * @returns {Object|null} The stored ConsentState or null
   */
  getConsentState() {
    if (this._consentState === null) {
      return null;
    }

    const parsed = this._consentState;

    // Validate that all required category keys exist and are booleans
    for (const category of PRIVACY_CATEGORIES) {
      if (typeof parsed[category.key] !== "boolean") {
        return null;
      }
    }

    // Validate timestamp exists and is a number
    if (typeof parsed.timestamp !== "number") {
      return null;
    }

    return parsed;
  },

  /**
   * Save consent state to memory only (not persisted to localStorage).
   * @param {Object} state - The ConsentState object to store
   */
  saveConsentState(state) {
    this._consentState = state;
  },

  /**
   * Create a ConsentState with all categories set to the same value.
   * @param {boolean} accepted - true for all accepted, false for all rejected
   * @returns {Object} A ConsentState object with uniform values and a timestamp
   */
  createUniformState(accepted) {
    const state = {};
    for (const category of PRIVACY_CATEGORIES) {
      state[category.key] = accepted;
    }
    state.timestamp = Date.now();
    return state;
  }
};

/**
 * ConsentModal module.
 * Responsible for displaying and managing the consent banner/modal overlay on the news page.
 */
const ConsentModal = {
  /** @private Reference to the keydown handler for focus trapping */
  _focusTrapHandler: null,

  /** @private Reference to the element that had focus before the modal opened */
  _previouslyFocusedElement: null,

  /**
   * Show the consent modal/banner by removing the hidden class.
   * Sets initial focus to the first focusable element within the modal.
   */
  show() {
    const modal = document.getElementById("consent-modal");
    if (modal) {
      // Store the currently focused element so we can restore it later
      this._previouslyFocusedElement = document.activeElement;
      modal.classList.remove("hidden");
      this.trapFocus();
      // Set focus to the first focusable element in the modal
      const focusable = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length > 0) {
        focusable[0].focus();
      }
    }
  },

  /**
   * Hide the consent modal/banner by adding the hidden class.
   */
  hide() {
    const modal = document.getElementById("consent-modal");
    if (modal) {
      modal.classList.add("hidden");
      this.releaseFocus();
    }
  },

  /**
   * Initialize event listeners for banner buttons.
   */
  init() {
    const btnAcceptAll = document.getElementById("btn-accept-all");
    const btnReject = document.getElementById("btn-reject");
    const btnConfigure = document.getElementById("btn-configure");

    if (btnAcceptAll) {
      btnAcceptAll.addEventListener("click", () => {
        StateManager.saveConsentState(StateManager.createUniformState(true));
        this.hide();
        PrivacySettingsFooter.show();
      });
    }

    if (btnReject) {
      btnReject.addEventListener("click", () => {
        StateManager.saveConsentState(StateManager.createUniformState(false));
        this.hide();
        PrivacySettingsFooter.show();
      });
    }

    if (btnConfigure) {
      btnConfigure.addEventListener("click", () => {
        this.hide();
        SettingsPage.show();
      });
    }
  },

  /**
   * Trap keyboard focus within the modal.
   * Adds a keydown listener that intercepts Tab/Shift+Tab to cycle focus
   * among focusable elements inside the modal.
   */
  trapFocus() {
    const modal = document.getElementById("consent-modal");
    if (!modal) return;

    this._focusTrapHandler = function (e) {
      if (e.key !== "Tab") return;

      const focusableElements = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );

      if (focusableElements.length === 0) return;

      const firstFocusable = focusableElements[0];
      const lastFocusable = focusableElements[focusableElements.length - 1];

      if (e.shiftKey) {
        // Shift+Tab: if on first element, wrap to last
        if (document.activeElement === firstFocusable) {
          e.preventDefault();
          lastFocusable.focus();
        }
      } else {
        // Tab: if on last element, wrap to first
        if (document.activeElement === lastFocusable) {
          e.preventDefault();
          firstFocusable.focus();
        }
      }
    };

    modal.addEventListener("keydown", this._focusTrapHandler);
  },

  /**
   * Release focus trap when modal closes.
   * Removes the keydown event listener that was constraining focus.
   * Restores focus to the element that had focus before the modal opened.
   */
  releaseFocus() {
    const modal = document.getElementById("consent-modal");
    if (modal && this._focusTrapHandler) {
      modal.removeEventListener("keydown", this._focusTrapHandler);
      this._focusTrapHandler = null;
    }
    // Restore focus to the previously focused element if possible
    if (this._previouslyFocusedElement && typeof this._previouslyFocusedElement.focus === "function") {
      this._previouslyFocusedElement.focus();
      this._previouslyFocusedElement = null;
    }
  }
};

/**
 * SettingsPage module.
 * Responsible for displaying the privacy category configuration page.
 */
const SettingsPage = {
  /**
   * Show the settings page by removing the hidden class.
   * Loads stored consent state into toggles if available, otherwise resets to false.
   */
  show() {
    const page = document.getElementById("settings-page");
    if (page) {
      page.classList.remove("hidden");
      const stored = StateManager.getConsentState();
      if (stored) {
        for (const category of PRIVACY_CATEGORIES) {
          const toggle = document.querySelector(
            `.toggle-control[data-category="${category.key}"]`
          );
          if (toggle) {
            toggle.setAttribute("aria-checked", String(stored[category.key]));
          }
        }
      } else {
        this.resetToggles();
      }
    }
  },

  /**
   * Hide the settings page by adding the hidden class.
   */
  hide() {
    const page = document.getElementById("settings-page");
    if (page) {
      page.classList.add("hidden");
    }
  },

  /**
   * Initialize event listeners for the settings page.
   * Wires toggle click handlers and action bar buttons.
   */
  init() {
    // Toggle click handlers: flip aria-checked on click
    const toggles = document.querySelectorAll(".toggle-control");
    toggles.forEach((toggle) => {
      toggle.addEventListener("click", () => {
        const current = toggle.getAttribute("aria-checked") === "true";
        toggle.setAttribute("aria-checked", String(!current));
      });
    });

    // "Save and Close" button
    const btnSaveClose = document.getElementById("btn-save-close");
    if (btnSaveClose) {
      btnSaveClose.addEventListener("click", () => {
        const states = this.getToggleStates();
        states.timestamp = Date.now();
        StateManager.saveConsentState(states);
        this.hide();
        PrivacySettingsFooter.show();
      });
    }

    // "Reject All" button
    const btnRejectAll = document.getElementById("btn-reject-all");
    if (btnRejectAll) {
      btnRejectAll.addEventListener("click", () => {
        this.setAllToggles(false);
        StateManager.saveConsentState({ ...this.getToggleStates(), timestamp: Date.now() });
        this.hide();
        PrivacySettingsFooter.show();
      });
    }

    // "Accept All and Close" button
    const btnAcceptAllClose = document.getElementById("btn-accept-all-close");
    if (btnAcceptAllClose) {
      btnAcceptAllClose.addEventListener("click", () => {
        this.setAllToggles(true);
        StateManager.saveConsentState({ ...this.getToggleStates(), timestamp: Date.now() });
        this.hide();
        PrivacySettingsFooter.show();
      });
    }
  },

  /**
   * Get the current state of all toggles as a ConsentState-like object (without timestamp).
   * Reads the aria-checked attribute from each toggle button.
   * @returns {Object} An object mapping category keys to boolean values
   */
  getToggleStates() {
    const states = {};
    for (const category of PRIVACY_CATEGORIES) {
      const toggle = document.querySelector(
        `.toggle-control[data-category="${category.key}"]`
      );
      if (toggle) {
        states[category.key] = toggle.getAttribute("aria-checked") === "true";
      } else {
        states[category.key] = false;
      }
    }
    return states;
  },

  /**
   * Set all toggles to a given state.
   * Updates the aria-checked attribute on each toggle control.
   * @param {boolean} state - true for accepted, false for rejected
   */
  setAllToggles(state) {
    for (const category of PRIVACY_CATEGORIES) {
      const toggle = document.querySelector(
        `.toggle-control[data-category="${category.key}"]`
      );
      if (toggle) {
        toggle.setAttribute("aria-checked", String(state));
      }
    }
  },

  /**
   * Reset all toggles to rejected (false) state.
   */
  resetToggles() {
    this.setAllToggles(false);
  }
};

/**
 * PrivacySettingsFooter module.
 * Shows a persistent footer button that allows users to re-open privacy settings
 * after they have already made their consent choice.
 */
const PrivacySettingsFooter = {
  /**
   * Show the privacy settings footer button.
   */
  show() {
    const footer = document.getElementById("privacy-settings-footer");
    if (footer) {
      footer.classList.remove("hidden");
    }
  },

  /**
   * Hide the privacy settings footer button.
   */
  hide() {
    const footer = document.getElementById("privacy-settings-footer");
    if (footer) {
      footer.classList.add("hidden");
    }
  },

  /**
   * Initialize the footer button click handler.
   */
  init() {
    const btn = document.getElementById("btn-privacy-settings");
    if (btn) {
      btn.addEventListener("click", () => {
        SettingsPage.show();
        // Load existing consent state into toggles
        const stored = StateManager.getConsentState();
        if (stored) {
          for (const category of PRIVACY_CATEGORIES) {
            const toggle = document.querySelector(
              `.toggle-control[data-category="${category.key}"]`
            );
            if (toggle) {
              toggle.setAttribute("aria-checked", String(stored[category.key]));
            }
          }
        }
      });
    }
  }
};

// Page load initialization
if (typeof window !== 'undefined') {
  document.addEventListener('DOMContentLoaded', function () {
    ConsentModal.init();
    SettingsPage.init();
    PrivacySettingsFooter.init();
    if (!StateManager.hasConsentState()) {
      ConsentModal.show();
    } else {
      // If consent already given, hide the banner and show the settings footer
      const modal = document.getElementById("consent-modal");
      if (modal) {
        modal.classList.add("hidden");
      }
      PrivacySettingsFooter.show();
    }
  });
}

// Export for testing (compatible with both browser and Node.js)
if (typeof module !== "undefined" && module.exports) {
  module.exports = { PRIVACY_CATEGORIES, StateManager, ConsentModal, SettingsPage, PrivacySettingsFooter };
}
