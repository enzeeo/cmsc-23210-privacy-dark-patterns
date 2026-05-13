# Privacy Consent UI — Zalando (Redesigned)

## Project Overview

A privacy-friendly cookie consent UI inspired by Zalando's clean, minimal aesthetic, built with plain HTML, CSS, and JavaScript. The implementation eliminates common dark patterns found in consent UIs by defaulting all optional cookies to OFF, giving all buttons equal visual weight, and omitting an "Accept All" button entirely.

**Key design differences from typical consent UIs:**

| Dark Pattern (Common Practice) | This Remake |
|-------------------------------|-------------|
| Optional cookies pre-checked ON | All optional toggles default to OFF |
| "Accept All" visually dominant or present | No "Accept All" button anywhere |
| Buttons with unequal visual weight | All buttons are white with identical styling |
| Backdrop click dismisses modal | Backdrop click does NOT close modal — forces explicit choice |
| Essential cookies mixed with optional | Clear visual separation with lock icon for essential cookies |

## File Structure

```
zolando/
├── index.html          — Main HTML with banner and preferences modal markup
├── styles.css          — Zalando-inspired light theme styles
├── consent.js          — Consent logic (StateManager, BannerModule, ModalModule)
├── package.json        — Jest + fast-check test configuration
├── README.md           — This file
└── tests/
    ├── setup.test.js                      — Framework verification
    ├── stateManager.test.js               — StateManager unit tests
    ├── bannerModule.test.js               — BannerModule unit tests
    ├── modalModule.test.js                — ModalModule unit tests
    ├── integration.test.js                — Full consent flow integration tests
    ├── property-serialization.test.js     — PBT: round-trip serialization
    ├── property-banner-visibility.test.js — PBT: banner shown iff no valid consent state
    ├── property-toggle-involution.test.js — PBT: toggle is its own inverse
    ├── property-toggle-isolation.test.js  — PBT: toggling one doesn't affect others
    ├── property-defaults-off.test.js      — PBT: all toggles default to OFF
    ├── property-reject-all.test.js        — PBT: reject-all produces uniform false state
    ├── property-save-preservation.test.js — PBT: save preserves exact toggle config
    └── property-aria-consistency.test.js  — PBT: ARIA attributes consistent with state
```

## How to Run

Open `index.html` in a browser. No build step or server is needed.

To reset the banner (clear stored consent), open DevTools → Application → Local Storage → delete the `zalandoPrivacyConsent` key, then reload.

## How to Test

From the `zolando/` directory:

```bash
npm install
npm test
```

This runs all 94 tests (unit + property-based + integration) via Jest with jsdom.

## UI Components

### Consent Banner

Fixed to the bottom of the viewport. Shown only on first visit (no stored consent).

- **"Only Necessary"** — saves all-false state, dismisses banner
- **"Configure Cookies"** — opens the Preferences Modal without saving state

### Preferences Modal

Opened via "Configure Cookies". Contains two distinct sections:

**Non-Essential Cookies (top section):**
- **Performance & Analytics** — toggle, defaults OFF
- **Marketing** — toggle, defaults OFF

**Essential Cookies (bottom section):**
- Displayed with a padlock icon (no toggle) — always active, cannot be disabled

**Action buttons:**
- **"Save Settings"** — saves current toggle states, closes modal
- **"Only Necessary"** — sets all toggles to false, saves, closes modal

## Technology

- **HTML / CSS / JavaScript** — No frameworks or build tools required
- **Jest + jsdom** — Unit and integration testing with DOM simulation
- **fast-check** — Property-based testing (8 properties, 100 runs each)

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| All optional toggles default to OFF | Users must actively opt in — no pre-selected consent |
| No "Accept All" button | Removes the most common dark pattern nudge entirely |
| Equal button weight (all white) | Prevents visual hierarchy that could bias user choice |
| Backdrop click does NOT close modal | Forces explicit action — no accidental dismissal |
| Padlock icon for essential cookies | Clear visual metaphor that these cannot be disabled |
| Two categories only | Matches Zalando's simplified approach — easy to understand |
| `localStorage` persistence | Consent persists across sessions without server dependencies |
| WCAG 2.1 AA compliance | `role="dialog"`, `aria-modal`, focus trapping, `role="switch"` on toggles |
| No frameworks | Lightweight, dependency-free, easy to audit |
| Zalando orange (`#FF6900`) for toggle accent | Matches Zalando's brand while keeping the UI familiar |
