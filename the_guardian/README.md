# Privacy Consent UI — The Guardian (Redesigned)

## Project Overview

A privacy consent UI inspired by The Guardian's cookie consent flow, rebuilt to remove dark patterns. The implementation prioritizes user autonomy through:

- **Three equally-weighted choices** — Reject, Configure Settings, and Accept All buttons share the same visual styling, preventing bias toward any option.
- **Freely accessible settings** — The granular privacy settings page is available without subscription gates or other barriers.
- **Consistent button styling** — All action buttons (including on the settings page) use the same background color, eliminating visual manipulation.

The UI consists of two views: a Consent Modal (initial prompt) and a Settings Page (granular category configuration with toggles for six privacy categories).

## File Structure

```
the_guardian/
├── index.html      — Main HTML with modal and settings page markup
├── styles.css      — All styling including responsive layout
├── consent.js      — Consent logic, state management, event handling
├── tests/          — Jest test files (unit + property-based)
│   ├── consentModal.test.js
│   ├── settingsPage.test.js
│   ├── stateManager.test.js
│   ├── setup.test.js
│   ├── property-accept-all.test.js
│   ├── property-reject-all.test.js
│   ├── property-modal-visibility.test.js
│   ├── property-save-preservation.test.js
│   ├── property-serialization.test.js
│   ├── property-toggle-involution.test.js
│   └── property-aria-consistency.test.js
└── README.md       — This file
```

## How to Run

Open `index.html` in a browser. No build step or server is needed — the project uses plain HTML, CSS, and JavaScript.

## How to Test

From the project root (the parent directory of `the_guardian/`):

```bash
npm install
npm test
```

This runs all unit tests and property-based tests via Jest with jsdom.

## Technology

- **HTML / CSS / JavaScript** — No frameworks or build tools required.
- **Jest + jsdom** — Unit testing with DOM simulation.
- **fast-check** — Property-based testing library for verifying correctness properties across generated inputs.

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| Equal button weight | All consent options are visually identical, preventing dark-pattern nudging toward "Accept All" |
| No subscription gates | Privacy settings are freely accessible to all users without requiring sign-up |
| localStorage persistence | Consent state persists across sessions without server-side dependencies |
| WCAG 2.1 AA compliance | Modal uses `role="dialog"`, `aria-modal`, focus trapping, and keyboard navigation |
| Progressive enhancement | Modal/settings are shown/hidden via CSS classes rather than dynamic DOM creation |
| No frameworks | Keeps the implementation lightweight, dependency-free, and easy to audit |
