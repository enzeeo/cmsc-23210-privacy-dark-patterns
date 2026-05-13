// Zalando Privacy Consent UI

/**
 * Cookie categories configuration.
 * Essential cookies are always active and NOT included here.
 * Each category maps to a key in the ConsentState object.
 */
const PRIVACY_CATEGORIES = [
  {
    id: "performance-analytics",
    name: "Performance & Analytics",
    key: "performance",
    description:
      "These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously."
  },
  {
    id: "marketing",
    name: "Marketing & Advertising",
    key: "marketing",
    description:
      "These cookies are used to deliver advertisements that are relevant to you and your interests."
  },
  {
    id: "personalisation",
    name: "Personalisation",
    key: "personalisation",
    description:
      "These cookies allow us to remember your preferences and tailor content and recommendations to your interests."
  },
  {
    id: "social",
    name: "Social Media",
    key: "social",
    description:
      "These cookies enable sharing content on social media platforms and may track your browsing activity across other websites."
  }
];

/**
 * StateManager module.
 * Responsible for reading, writing, and validating ConsentState in localStorage.
 */
const StateManager = {
  /** Storage key for localStorage */
  STORAGE_KEY: "zalandoPrivacyConsent",

  /**
   * Check if a valid consent state exists in localStorage.
   * @returns {boolean} true if a valid consent state is stored
   */
  hasConsentState() {
    return this.getConsentState() !== null;
  },

  /**
   * Retrieve and validate stored consent state from localStorage.
   * Returns null if absent, malformed JSON, or missing required keys.
   * @returns {Object|null} The stored ConsentState or null
   */
  getConsentState() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw === null) {
        return null;
      }

      const parsed = JSON.parse(raw);

      // Validate that parsed is an object
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        return null;
      }

      // Validate performance is a boolean
      if (typeof parsed.performance !== "boolean") {
        return null;
      }

      // Validate marketing is a boolean
      if (typeof parsed.marketing !== "boolean") {
        return null;
      }

      // Validate personalisation is a boolean
      if (typeof parsed.personalisation !== "boolean") {
        return null;
      }

      // Validate social is a boolean
      if (typeof parsed.social !== "boolean") {
        return null;
      }

      // Validate timestamp is a number greater than 0
      if (typeof parsed.timestamp !== "number" || parsed.timestamp <= 0) {
        return null;
      }

      return parsed;
    } catch (e) {
      // JSON parse error or localStorage unavailable
      return null;
    }
  },

  /**
   * Save consent state to localStorage.
   * Returns true on success, false if localStorage is unavailable or write fails.
   * @param {Object} state - The ConsentState object to store
   * @returns {boolean} true on success, false on failure
   */
  saveConsentState(state) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      // localStorage unavailable or quota exceeded
      return false;
    }
  },

  /**
   * Create a ConsentState with all non-essential categories set to the same value.
   * @param {boolean} accepted - true for all accepted, false for all rejected
   * @returns {Object} A ConsentState object with uniform values and a timestamp
   */
  createUniformState(accepted) {
    return {
      performance: accepted,
      marketing: accepted,
      personalisation: accepted,
      social: accepted,
      timestamp: Date.now()
    };
  }
};

/**
 * BannerModule.
 * Responsible for showing/hiding the consent banner and wiring button event handlers.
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
   * - "Only essential": saves all-false state, hides banner on success
   * - "Set preferences": hides banner, opens modal
   * - "Accept all": saves all-true state, hides banner on success
   */
  init() {
    const btnOnlyNecessary = document.getElementById("btn-only-necessary");
    const btnConfigure = document.getElementById("btn-configure");
    const btnAcceptAll = document.getElementById("btn-accept-all");

    if (btnOnlyNecessary) {
      btnOnlyNecessary.addEventListener("click", () => {
        const state = StateManager.createUniformState(false);
        const success = StateManager.saveConsentState(state);
        if (success) {
          this.hide();
          PrivacySettingsFooter.show();
          // Remove any previous error indication
          const banner = document.getElementById("consent-banner");
          if (banner) {
            banner.classList.remove("consent-error");
            const errorMsg = banner.querySelector(".banner-error-message");
            if (errorMsg) {
              errorMsg.remove();
            }
          }
        } else {
          this._showError();
        }
      });
    }

    if (btnAcceptAll) {
      btnAcceptAll.addEventListener("click", () => {
        const state = StateManager.createUniformState(true);
        const success = StateManager.saveConsentState(state);
        if (success) {
          this.hide();
          PrivacySettingsFooter.show();
          // Remove any previous error indication
          const banner = document.getElementById("consent-banner");
          if (banner) {
            banner.classList.remove("consent-error");
            const errorMsg = banner.querySelector(".banner-error-message");
            if (errorMsg) {
              errorMsg.remove();
            }
          }
        } else {
          this._showError();
        }
      });
    }

    if (btnConfigure) {
      btnConfigure.addEventListener("click", () => {
        this.hide();
        ModalModule.show();
      });
    }

    // On init: check if consent state exists, show banner if not
    if (!StateManager.hasConsentState()) {
      this.show();
    }
  },

  /**
   * Show error message on the banner when save fails.
   * @private
   */
  _showError() {
    const banner = document.getElementById("consent-banner");
    if (banner) {
      banner.classList.add("consent-error");
      if (!banner.querySelector(".banner-error-message")) {
        const errorEl = document.createElement("p");
        errorEl.className = "banner-error-message";
        errorEl.textContent = "Unable to save your preferences. Please try again.";
        errorEl.setAttribute("role", "alert");
        banner.appendChild(errorEl);
      }
    }
  }
};

/**
 * ModalModule.
 * Responsible for displaying and managing the cookie preferences modal,
 * toggle state management, focus trapping, and action buttons.
 */
const ModalModule = {
  /** @private Reference to the element that had focus before the modal opened */
  _previouslyFocusedElement: null,

  /** @private Reference to the keydown handler for focus trapping */
  _focusTrapHandler: null,

  /** @private Reference to the Escape key handler */
  _escapeHandler: null,

  /**
   * Show the preferences modal.
   */
  show() {
    const overlay = document.getElementById("consent-modal-overlay");
    const modal = document.getElementById("consent-modal");
    if (!overlay || !modal) return;

    // Store the currently focused element to restore later
    this._previouslyFocusedElement = document.activeElement;

    // Load toggle states from stored ConsentState or default to OFF
    this.loadToggleStates();

    // Show the modal overlay
    overlay.classList.remove("hidden");

    // Set up focus trap
    this.trapFocus();

    // Move focus to the first focusable element inside the modal dialog
    const focusable = modal.querySelectorAll('button, [role="switch"]');
    if (focusable.length > 0) {
      focusable[0].focus();
    }
  },

  /**
   * Hide the preferences modal.
   */
  hide() {
    const overlay = document.getElementById("consent-modal-overlay");
    if (!overlay) return;

    // Hide the modal overlay
    overlay.classList.add("hidden");

    // Release focus trap
    this.releaseFocus();
  },

  /**
   * Load toggle states from stored ConsentState.
   */
  loadToggleStates() {
    const stored = StateManager.getConsentState();
    const perfToggle = document.getElementById("toggle-performance");
    const marketToggle = document.getElementById("toggle-marketing");
    const persToggle = document.getElementById("toggle-personalisation");
    const socialToggle = document.getElementById("toggle-social");

    if (stored) {
      if (perfToggle) perfToggle.setAttribute("aria-checked", String(stored.performance));
      if (marketToggle) marketToggle.setAttribute("aria-checked", String(stored.marketing));
      if (persToggle) persToggle.setAttribute("aria-checked", String(stored.personalisation));
      if (socialToggle) socialToggle.setAttribute("aria-checked", String(stored.social));
    } else {
      if (perfToggle) perfToggle.setAttribute("aria-checked", "false");
      if (marketToggle) marketToggle.setAttribute("aria-checked", "false");
      if (persToggle) persToggle.setAttribute("aria-checked", "false");
      if (socialToggle) socialToggle.setAttribute("aria-checked", "false");
    }
  },

  /**
   * Get current toggle states as an object.
   * @returns {{ performance: boolean, marketing: boolean, personalisation: boolean, social: boolean }}
   */
  getToggleStates() {
    const perfToggle = document.getElementById("toggle-performance");
    const marketToggle = document.getElementById("toggle-marketing");
    const persToggle = document.getElementById("toggle-personalisation");
    const socialToggle = document.getElementById("toggle-social");

    return {
      performance: perfToggle ? perfToggle.getAttribute("aria-checked") === "true" : false,
      marketing: marketToggle ? marketToggle.getAttribute("aria-checked") === "true" : false,
      personalisation: persToggle ? persToggle.getAttribute("aria-checked") === "true" : false,
      social: socialToggle ? socialToggle.getAttribute("aria-checked") === "true" : false
    };
  },

  /**
   * Set all non-essential toggles to a given boolean state.
   * @param {boolean} state - true for ON, false for OFF
   */
  setAllToggles(state) {
    const perfToggle = document.getElementById("toggle-performance");
    const marketToggle = document.getElementById("toggle-marketing");
    const persToggle = document.getElementById("toggle-personalisation");
    const socialToggle = document.getElementById("toggle-social");

    if (perfToggle) perfToggle.setAttribute("aria-checked", String(state));
    if (marketToggle) marketToggle.setAttribute("aria-checked", String(state));
    if (persToggle) persToggle.setAttribute("aria-checked", String(state));
    if (socialToggle) socialToggle.setAttribute("aria-checked", String(state));
  },

  /**
   * Trap keyboard focus within the modal dialog.
   */
  trapFocus() {
    const modal = document.getElementById("consent-modal");
    if (!modal) return;

    this._focusTrapHandler = function (e) {
      if (e.key !== "Tab") return;

      const focusableElements = modal.querySelectorAll(
        'button, [role="switch"]'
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

    document.addEventListener("keydown", this._focusTrapHandler);
  },

  /**
   * Release focus trap by removing the keydown handler.
   */
  releaseFocus() {
    if (this._focusTrapHandler) {
      document.removeEventListener("keydown", this._focusTrapHandler);
      this._focusTrapHandler = null;
    }

    if (
      this._previouslyFocusedElement &&
      typeof this._previouslyFocusedElement.focus === "function"
    ) {
      this._previouslyFocusedElement.focus();
      this._previouslyFocusedElement = null;
    }
  },

  /**
   * Initialize event listeners for the modal.
   */
  init() {
    // Toggle click handlers
    const toggles = document.querySelectorAll('[role="switch"]');
    toggles.forEach((toggle) => {
      toggle.addEventListener("click", () => {
        const current = toggle.getAttribute("aria-checked") === "true";
        toggle.setAttribute("aria-checked", String(!current));
      });

      toggle.addEventListener("keydown", (e) => {
        if (e.key === " " || e.key === "Spacebar") {
          e.preventDefault();
          toggle.click();
        }
      });
    });

    // "Save Settings" button
    const btnSave = document.getElementById("btn-save-settings");
    if (btnSave) {
      btnSave.addEventListener("click", () => {
        const states = this.getToggleStates();
        StateManager.saveConsentState({
          performance: states.performance,
          marketing: states.marketing,
          personalisation: states.personalisation,
          social: states.social,
          timestamp: Date.now()
        });
        this.hide();
        PrivacySettingsFooter.show();
      });
    }

    // "Only essential" button in modal
    const btnOnlyNecessary = document.getElementById("btn-modal-only-necessary");
    if (btnOnlyNecessary) {
      btnOnlyNecessary.addEventListener("click", () => {
        this.setAllToggles(false);
        StateManager.saveConsentState(StateManager.createUniformState(false));
        this.hide();
        PrivacySettingsFooter.show();
      });
    }

    // "Accept all" button in modal
    const btnAcceptAll = document.getElementById("btn-modal-accept-all");
    if (btnAcceptAll) {
      btnAcceptAll.addEventListener("click", () => {
        this.setAllToggles(true);
        StateManager.saveConsentState(StateManager.createUniformState(true));
        this.hide();
        PrivacySettingsFooter.show();
      });
    }

    // Escape key: hides modal without saving
    this._escapeHandler = (e) => {
      if (e.key === "Escape") {
        const overlay = document.getElementById("consent-modal-overlay");
        if (overlay && !overlay.classList.contains("hidden")) {
          this.hide();
        }
      }
    };
    document.addEventListener("keydown", this._escapeHandler);

    // Backdrop click prevention
    const overlay = document.getElementById("consent-modal-overlay");
    const modal = document.getElementById("consent-modal");

    if (overlay && modal) {
      modal.addEventListener("click", (e) => {
        e.stopPropagation();
      });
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

// Initialize on page load (browser environment only)
if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    BannerModule.init();
    ModalModule.init();
    PrivacySettingsFooter.init();
    if (StateManager.hasConsentState()) {
      PrivacySettingsFooter.show();
    }
  });
}

// Export for testing (compatible with both browser and Node.js)
if (typeof module !== "undefined" && module.exports) {
  module.exports = { PRIVACY_CATEGORIES, StateManager, BannerModule, ModalModule, PrivacySettingsFooter };
}
