# Privacy Consent UI — Spotify (Redesigned)

## Project Overview

A privacy-friendly remake of Spotify's cookie consent UI, built with plain HTML, CSS, and JavaScript. The implementation closely mirrors Spotify's dark-themed aesthetic while eliminating the dark pattern of pre-selected consent toggles.

**Key design difference from Spotify's real UI:** Spotify's current implementation defaults most optional cookie categories to ON, nudging users toward accepting data collection. This remake defaults all optional toggles to OFF, giving users genuine informed consent.

### Privacy-Friendly Design Goals

| Dark Pattern (Spotify's real UI) | This Remake |
|----------------------------------|-------------|
| Optional cookies pre-checked ON  | All optional toggles default to OFF |
| "Accept All" visually dominant   | All banner buttons have equal weight |
| Confusing category descriptions  | Clear, plain-language descriptions |
| No easy one-click reject         | "Reject All" prominently available on both banner and modal |

## File Structure

```
spotify/
├── index.html          — Main HTML with banner and preferences modal markup
├── styles.css          — Spotify-themed dark UI styles (WCAG 2.1 AA)
├── consent.js          — Consent logic, state management, event handling
├── package.json        — Jest + fast-check test configuration
├── README.md           — This file
└── tests/
    ├── setup.test.js                      — Framework verification
    ├── stateManager.test.js               — StateManager unit tests
    ├── bannerModule.test.js               — BannerModule unit tests
    ├── modalModule.test.js                — ModalModule unit tests
    ├── integration.test.js                — Full consent flow integration tests
    ├── property-banner-visibility.test.js — PBT: banner shown iff no consent state
    ├── property-accept-all.test.js        — PBT: accept-all produces uniform true state
    ├── property-reject-all.test.js        — PBT: reject-all produces uniform false state
    ├── property-serialization.test.js     — PBT: round-trip serialization
    ├── property-save-preservation.test.js — PBT: save preserves exact toggle config
    ├── property-toggle-involution.test.js — PBT: toggle is its own inverse
    ├── property-aria-consistency.test.js  — PBT: aria-checked reflects toggle state
    └── property-defaults-off.test.js      — PBT: all toggles default to OFF
```

## How to Run

Open `index.html` in a browser. No build step or server is needed.

To reset the banner (clear stored consent), open DevTools → Application → Local Storage → delete the `spotifyPrivacyConsent` key, then reload.

## How to Test

From the `spotify/` directory:

```bash
npm install
npm test
```

This runs all 84 tests (unit + property-based) via Jest with jsdom.

## UI Components

### Consent Banner

Fixed to the bottom of the viewport. Shown only on first visit (no stored consent).

- **"Reject All"** — saves all-false state, dismisses banner
- **"Cookie Settings"** — opens the Preferences Modal without saving state
- **"Accept Cookies"** — saves all-true state, dismisses banner

### Preferences Modal

Opened via "Cookie Settings". Contains:

- **Strictly Necessary Cookies** — always active, no toggle, labeled "Always Active"
- **Performance Cookies** — toggle, defaults OFF
- **Functional Cookies** — toggle, defaults OFF
- **Targeting Cookies** — toggle, defaults OFF
- **Social Media Cookies** — toggle, defaults OFF
- **"Reject All"** — sets all toggles to false, saves, closes modal
- **"Confirm My Choices"** — saves current toggle states, closes modal

## Technology

- **HTML / CSS / JavaScript** — No frameworks or build tools required
- **Jest + jsdom** — Unit and integration testing with DOM simulation
- **fast-check** — Property-based testing (8 properties, 100 runs each)

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| All optional toggles default to OFF | Eliminates the dark pattern of pre-selected consent; users must actively opt in |
| Equal button weight on banner | Prevents visual nudging toward "Accept Cookies" |
| Strictly Necessary shown without toggle | Honest communication — these cannot be disabled |
| `localStorage` persistence | Consent persists across sessions without server dependencies |
| WCAG 2.1 AA compliance | `role="dialog"`, `aria-modal`, focus trapping, `role="switch"` on toggles |
| No frameworks | Lightweight, dependency-free, easy to audit |
| Spotify green (`#1DB954`) for primary actions | Matches Spotify's brand while keeping the UI familiar |
