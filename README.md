# CMSC 23210 — Privacy, Dark Patterns, and Consumer Protections

Please find the PDF with my report under the `REPORT.pdf` and the website improvements can be explored below. 

| Project | Folder |
|---------|--------|
| Spotify Privacy Consent UI | `spotify/` |
| The Guardian Privacy Consent UI | `the_guardian/` |
| Zalando Privacy Consent UI | `zolando/` | 

---

## Opening the HTML Pages

Neither project requires a build step or server. Just open the HTML file directly in your browser.

### Spotify

```
spotify/index.html
```

**Option 1 — File Explorer / Finder:**  
Navigate to the `spotify/` folder and double-click `index.html`.

**Option 2 — Terminal:**
```bash
open spotify/index.html
```

---

### The Guardian

```
the_guardian/index.html
```

**Option 1 — File Explorer / Finder:**  
Navigate to the `the_guardian/` folder and double-click `index.html`.

**Option 2 — Terminal:**
```bash
open the_guardian/index.html
```

---

### Zalando

```
zolando/index.html
```

**Option 1 — File Explorer / Finder:**  
Navigate to the `zalando/` folder and double-click `index.html`.

**Option 2 — Terminal:**
```bash
open zalando/index.html
```

---

## Consent State (Non-Persistent)

All projects store consent **in memory only**. Preferences are never written to `localStorage`. This means every time you close and reopen a page, the privacy consent banner/modal will appear again, requiring you to re-select your options. No manual reset is needed.

---

See each project's `README.md` for full details.
