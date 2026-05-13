/**
 * Integration tests for full consent flows.
 *
 * Validates: Requirements 1.1, 2.1, 2.2, 2.3, 5.3, 6.1, 6.2
 *
 * Since we use jsdom (no actual page reloads), "reload" is simulated by:
 * 1. Clearing the DOM
 * 2. Re-creating the DOM structure
 * 3. Re-initializing modules
 * 4. Checking behavior based on persisted state
 */
const { StateManager, ConsentModal, SettingsPage, PRIVACY_CATEGORIES } = require("../consent.js");

/**
 * Creates the full DOM structure needed for both the consent modal and settings page.
 */
function createDOM() {
  document.body.innerHTML = `
    <div id="consent-modal" class="consent-modal hidden" role="dialog" aria-modal="true" aria-labelledby="consent-title">
      <div class="consent-modal__content">
        <h2 id="consent-title">Your Privacy Choices</h2>
        <p class="consent-modal__description">We use cookies and similar technologies...</p>
        <div class="consent-modal__buttons">
          <button class="consent-btn" id="btn-reject">Reject</button>
          <button class="consent-btn" id="btn-configure">Configure Settings</button>
          <button class="consent-btn" id="btn-accept-all">Accept All</button>
        </div>
      </div>
    </div>
    <div id="settings-page" class="settings-page hidden" role="region" aria-label="Privacy Settings">
      <div class="settings-page__content">
        <h2>Privacy Settings</h2>
        <div class="settings-page__categories">
          <div class="category-item">
            <div class="category-item__info">
              <h3 class="category-item__name">Store and Access Information on Device</h3>
              <p class="category-item__description">Allow storage of information on your device.</p>
            </div>
            <button class="toggle-control" role="switch" aria-checked="false" aria-label="Store and Access Information on Device" data-category="storeAccessDevice">
              <span class="toggle-control__slider"></span>
            </button>
          </div>
          <div class="category-item">
            <div class="category-item__info">
              <h3 class="category-item__name">Personalised Advertising</h3>
              <p class="category-item__description">Allow personalised ads.</p>
            </div>
            <button class="toggle-control" role="switch" aria-checked="false" aria-label="Personalised Advertising" data-category="personalisedAdvertising">
              <span class="toggle-control__slider"></span>
            </button>
          </div>
          <div class="category-item">
            <div class="category-item__info">
              <h3 class="category-item__name">Personalised Content</h3>
              <p class="category-item__description">Allow content tailored to your interests.</p>
            </div>
            <button class="toggle-control" role="switch" aria-checked="false" aria-label="Personalised Content" data-category="personalisedContent">
              <span class="toggle-control__slider"></span>
            </button>
          </div>
          <div class="category-item">
            <div class="category-item__info">
              <h3 class="category-item__name">Analytics and Measurement</h3>
              <p class="category-item__description">Allow measurement of site usage.</p>
            </div>
            <button class="toggle-control" role="switch" aria-checked="false" aria-label="Analytics and Measurement" data-category="analyticsMeasurement">
              <span class="toggle-control__slider"></span>
            </button>
          </div>
          <div class="category-item">
            <div class="category-item__info">
              <h3 class="category-item__name">Special Purposes</h3>
              <p class="category-item__description">Allow data processing for security.</p>
            </div>
            <button class="toggle-control" role="switch" aria-checked="false" aria-label="Special Purposes" data-category="specialPurposes">
              <span class="toggle-control__slider"></span>
            </button>
          </div>
          <div class="category-item">
            <div class="category-item__info">
              <h3 class="category-item__name">Features</h3>
              <p class="category-item__description">Allow technical features.</p>
            </div>
            <button class="toggle-control" role="switch" aria-checked="false" aria-label="Features" data-category="features">
              <span class="toggle-control__slider"></span>
            </button>
          </div>
        </div>
        <div class="settings-page__action-bar">
          <button class="action-btn" id="btn-save-close">Save and Close</button>
          <button class="action-btn" id="btn-reject-all">Reject All</button>
          <button class="action-btn" id="btn-accept-all-close">Accept All and Close</button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Simulates a page reload by clearing the DOM, re-creating it, and re-initializing modules.
 */
function simulateReload() {
  document.body.innerHTML = "";
  createDOM();
  ConsentModal.init();
  SettingsPage.init();
}

describe("Integration: Full Consent Flows", () => {
  beforeEach(() => {
    localStorage.clear();
    createDOM();
    ConsentModal.init();
    SettingsPage.init();
  });

  afterEach(() => {
    document.body.innerHTML = "";
    localStorage.clear();
  });

  describe("Accept All flow", () => {
    test("page load → modal appears → Accept All → modal closes → reload → no modal", () => {
      const modal = document.getElementById("consent-modal");

      // No consent state exists, so modal should show
      expect(StateManager.hasConsentState()).toBe(false);
      ConsentModal.show();
      expect(modal.classList.contains("hidden")).toBe(false);

      // Click "Accept All"
      document.getElementById("btn-accept-all").click();

      // Modal should be hidden
      expect(modal.classList.contains("hidden")).toBe(true);

      // Consent state should now exist
      expect(StateManager.hasConsentState()).toBe(true);

      // Simulate reload
      simulateReload();

      // After reload, consent state exists so modal should NOT show
      expect(StateManager.hasConsentState()).toBe(true);
      const reloadedModal = document.getElementById("consent-modal");
      expect(reloadedModal.classList.contains("hidden")).toBe(true);
    });
  });

  describe("Configure → Save flow", () => {
    test("modal → Configure → toggle categories → Save → reload → state preserved", () => {
      const modal = document.getElementById("consent-modal");

      // Show modal
      ConsentModal.show();
      expect(modal.classList.contains("hidden")).toBe(false);

      // Click "Configure Settings"
      document.getElementById("btn-configure").click();

      // Modal should be hidden, settings page should be visible
      expect(modal.classList.contains("hidden")).toBe(true);
      const settingsPage = document.getElementById("settings-page");
      expect(settingsPage.classList.contains("hidden")).toBe(false);

      // Toggle some categories: enable storeAccessDevice and personalisedContent
      const toggleStore = document.querySelector('.toggle-control[data-category="storeAccessDevice"]');
      const toggleContent = document.querySelector('.toggle-control[data-category="personalisedContent"]');
      toggleStore.click();
      toggleContent.click();

      // Verify toggles are now checked
      expect(toggleStore.getAttribute("aria-checked")).toBe("true");
      expect(toggleContent.getAttribute("aria-checked")).toBe("true");

      // Click "Save and Close"
      document.getElementById("btn-save-close").click();

      // Settings page should be hidden
      expect(document.getElementById("settings-page").classList.contains("hidden")).toBe(true);

      // Simulate reload
      simulateReload();

      // Consent state should exist
      expect(StateManager.hasConsentState()).toBe(true);

      // Verify the stored state preserves the exact toggle configuration
      const state = StateManager.getConsentState();
      expect(state.storeAccessDevice).toBe(true);
      expect(state.personalisedAdvertising).toBe(false);
      expect(state.personalisedContent).toBe(true);
      expect(state.analyticsMeasurement).toBe(false);
      expect(state.specialPurposes).toBe(false);
      expect(state.features).toBe(false);

      // Modal should not appear after reload
      const reloadedModal = document.getElementById("consent-modal");
      expect(reloadedModal.classList.contains("hidden")).toBe(true);
    });
  });

  describe("Reject flow", () => {
    test("modal → Reject → modal closes → reload → no modal, all categories rejected", () => {
      const modal = document.getElementById("consent-modal");

      // Show modal
      ConsentModal.show();
      expect(modal.classList.contains("hidden")).toBe(false);

      // Click "Reject"
      document.getElementById("btn-reject").click();

      // Modal should be hidden
      expect(modal.classList.contains("hidden")).toBe(true);

      // Simulate reload
      simulateReload();

      // Consent state should exist
      expect(StateManager.hasConsentState()).toBe(true);

      // Modal should not appear
      const reloadedModal = document.getElementById("consent-modal");
      expect(reloadedModal.classList.contains("hidden")).toBe(true);

      // All categories should be rejected (false)
      const state = StateManager.getConsentState();
      for (const category of PRIVACY_CATEGORIES) {
        expect(state[category.key]).toBe(false);
      }
    });
  });
});
