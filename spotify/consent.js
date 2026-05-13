// Spotify Privacy Consent UI Logic

/**
 * Optional cookie categories configuration.
 * Strictly Necessary is always active and is NOT included here.
 * Each category maps to a key in the ConsentState object.
 */
const PRIVACY_CATEGORIES = [
  {
    id: "performance-cookies",
    name: "Performance Cookies",
    key: "performanceCookies",
    description:
      "These cookies allow us to count visits and traffic sources so we can measure and improve the performance of our site. They help us know which pages are the most and least popular and see how visitors move around the site."
  },
  {
    id: "functional-cookies",
    name: "Functional Cookies",
    key: "functionalCookies",
    description:
      "These cookies enable the website to provide enhanced functionality and personalisation. They may be set by us or by third-party providers whose services we have added to our pages."
  },
  {
    id: "targeting-cookies",
    name: "Targeting Cookies",
    key: "targetingCookies",
    description:
      "These cookies may be set through our site by our advertising partners. They may be used by those companies to build a profile of your interests and show you relevant adverts on other sites."
  },
  {
    id: "social-media-cookies",
    name: "Social Media Cookies",
    key: "socialMediaCookies",
    description:
      "These cookies are set by a range of social media services that we have added to the site to enable you to share our content with your friends and networks."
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
   * Create a ConsentState with all optional categories set to the same value.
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
 * BannerModule.
 * Responsible for displaying and managing the bottom consent banner.
 */
const BannerModule = {
  /**
   * Show the consent banner by removing the hidden class.
   */
  show() {
    const banner = document.getElementById("consent-banner");
    if (banner) {
      banner.classList.remove("hidden");
    }
  },

  /**
   * Hide the consent banner by adding the hidden class.
   */
  hide() {
    const banner = document.getElementById("consent-banner");
    if (banner) {
      banner.classList.add("hidden");
    }
  },

  /**
   * Initialize event listeners for banner buttons.
   */
  init() {
    const btnAccept = document.getElementById("btn-accept-cookies");
    const btnReject = document.getElementById("btn-reject-all-banner");
    const btnSettings = document.getElementById("btn-cookie-settings");

    if (btnAccept) {
      btnAccept.addEventListener("click", () => {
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

    if (btnSettings) {
      btnSettings.addEventListener("click", () => {
        this.hide();
        ModalModule.show();
      });
    }
  }
};

/**
 * ModalModule.
 * Responsible for displaying and managing the cookie preferences modal.
 */
const ModalModule = {
  /** @private Reference to the keydown handler for focus trapping */
  _focusTrapHandler: null,

  /** @private Reference to the element that had focus before the modal opened */
  _previouslyFocusedElement: null,

  /**
   * Show the preferences modal.
   * Loads stored state into toggles (or defaults all to false).
   * Sets initial focus to the first focusable element.
   */
  show() {
    const modal = document.getElementById("preferences-modal");
    if (modal) {
      this._previouslyFocusedElement = document.activeElement;
      this.loadToggleStates();
      modal.classList.remove("hidden");
      this.trapFocus();
      const focusable = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length > 0) {
        focusable[0].focus();
      }
    }
  },

  /**
   * Hide the preferences modal.
   */
  hide() {
    const modal = document.getElementById("preferences-modal");
    if (modal) {
      modal.classList.add("hidden");
      this.releaseFocus();
    }
  },

  /**
   * Load toggle states from stored ConsentState, or default all to false.
   */
  loadToggleStates() {
    const stored = StateManager.getConsentState();
    for (const category of PRIVACY_CATEGORIES) {
      const toggle = document.querySelector(
        `.toggle-control[data-category="${category.key}"]`
      );
      if (toggle) {
        const value = stored ? stored[category.key] : false;
        toggle.setAttribute("aria-checked", String(value));
      }
    }
  },

  /**
   * Get the current state of all toggles as a ConsentState-like object (without timestamp).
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
   * Set all optional toggles to a given state.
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
   * Reset all optional toggles to false (rejected).
   */
  resetToggles() {
    this.setAllToggles(false);
  },

  /**
   * Initialize event listeners for the modal.
   */
  init() {
    // Toggle click handlers
    const toggles = document.querySelectorAll(".toggle-control");
    toggles.forEach((toggle) => {
      toggle.addEventListener("click", () => {
        const current = toggle.getAttribute("aria-checked") === "true";
        toggle.setAttribute("aria-checked", String(!current));
      });
    });

    // "Reject All" button inside modal
    const btnRejectAll = document.getElementById("btn-reject-all-modal");
    if (btnRejectAll) {
      btnRejectAll.addEventListener("click", () => {
        this.setAllToggles(false);
        StateManager.saveConsentState({
          ...this.getToggleStates(),
          timestamp: Date.now()
        });
        this.hide();
        PrivacySettingsFooter.show();
      });
    }

    // "Confirm My Choices" button
    const btnConfirm = document.getElementById("btn-confirm-choices");
    if (btnConfirm) {
      btnConfirm.addEventListener("click", () => {
        const states = this.getToggleStates();
        states.timestamp = Date.now();
        StateManager.saveConsentState(states);
        this.hide();
        PrivacySettingsFooter.show();
      });
    }
  },

  /**
   * Trap keyboard focus within the modal.
   */
  trapFocus() {
    const modal = document.getElementById("preferences-modal");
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
        if (document.activeElement === firstFocusable) {
          e.preventDefault();
          lastFocusable.focus();
        }
      } else {
        if (document.activeElement === lastFocusable) {
          e.preventDefault();
          firstFocusable.focus();
        }
      }
    };

    modal.addEventListener("keydown", this._focusTrapHandler);
  },

  /**
   * Release focus trap and restore previously focused element.
   */
  releaseFocus() {
    const modal = document.getElementById("preferences-modal");
    if (modal && this._focusTrapHandler) {
      modal.removeEventListener("keydown", this._focusTrapHandler);
      this._focusTrapHandler = null;
    }
    if (
      this._previouslyFocusedElement &&
      typeof this._previouslyFocusedElement.focus === "function"
    ) {
      this._previouslyFocusedElement.focus();
      this._previouslyFocusedElement = null;
    }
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
        ModalModule.show();
      });
    }
  }
};

// Page load initialization
if (typeof window !== "undefined") {
  document.addEventListener("DOMContentLoaded", function () {
    BannerModule.init();
    ModalModule.init();
    PrivacySettingsFooter.init();
    if (!StateManager.hasConsentState()) {
      BannerModule.show();
    } else {
      PrivacySettingsFooter.show();
    }
  });
}

// Export for testing (compatible with both browser and Node.js)
if (typeof module !== "undefined" && module.exports) {
  module.exports = { PRIVACY_CATEGORIES, StateManager, BannerModule, ModalModule, PrivacySettingsFooter };
}
