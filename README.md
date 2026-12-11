# Carli Parts Portal – Christmas Theme

A client-side Christmas theme for the Parts Portal (Carli). It runs only in **your** browser,
changes nothing for anyone else, and makes no network calls.

**What you get:** dark (default) or light Christmas colours, falling snow, twinkling lights hanging off the header,
a Santa hat on the logo, a candy-cane header edge, gold trim on dialogs and tables, and a readable selected-row highlight.

---

## 1. Quick start (No installs)

One-time setup:
1. Open the Parts Portal and press **Ctrl+Shift+I** (DevTools).
2. Go to **Sources → Snippets** (if hidden, click the **»** chevron). Click **+ New snippet**, name it `xmas`.
3. Open `christmas.snippet.js` (in `dist/`), copy everything, paste it into the snippet, and save (Ctrl+S).

Each time you visit the portal:
1. DevTools → Sources → Snippets → click `xmas`.
2. Press **Ctrl+Enter** (or the ▶ button, bottom right).

The theme stays on until you reload the page; just run the snippet again after a reload.
Running it twice is safe: it replaces its previous copy.

---

## 2. Controls

| Action | How |
|---|---|
| Theme on/off | **Ctrl+Alt+X**, or the 🎄 button (bottom-left). Choice is remembered. |
| Dark / light | **Ctrl+Alt+D**. Choice is remembered. |

Console commands (DevTools → Console):

```js
__xmas.toggle()          // on/off
__xmas.toggleDark()      // dark <-> light
__xmas.setDark(false)    // force light
__xmas.config.snow = false; __xmas.refresh()     // no snow
__xmas.config.lights = false; __xmas.refresh()   // no lights
__xmas.config.banner = true; __xmas.refresh()    // "Happy Holidays" ribbon
__xmas.setCSS('.pp-header{background:#000!important}')   // try a live CSS tweak
```

Snow respects the OS "reduce motion" setting, pauses in hidden tabs, and everything festive is hidden when printing.

---

## 3. Optional: load it automatically

Managed Chromebooks often block these. If they work for you:

- **Tampermonkey / Violentmonkey:** create a new script, paste `dist/christmas.user.js`.
- **Unpacked extension:** `chrome://extensions` → Developer mode → **Load unpacked** → choose `dist/extension/`.

Both are pre-set to match `https://vbcs-prod.carliatp.carvana.net/ic/builder/rt/partsportal/*`.
Check Carvana's policy on extensions/userscripts for work apps before installing one on a managed machine.

---

---

## 5. Troubleshooting

| Problem | Fix |
|---|---|
| Nothing happens | Make sure you're on the portal tab when you run the snippet, and check the Console for red errors. |
| Theme vanished after page navigation | It re-attaches automatically; if not, re-run the snippet. |
| Want to stop it right now | Ctrl+Alt+X, or reload the page. |
