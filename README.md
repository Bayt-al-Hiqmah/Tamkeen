# Bayt al-Hikmah — Modular Edition (Option A)

Zero-build vanilla HTML5, Tailwind CSS (CDN), and ES Modules architecture engineered for direct smartphone editing and GitHub Pages deployment.

## Folder Structure

```text
bayt-al-hikmah/
├── index.html               # Complete 7-view UI shell, SVG Seerah map & modals
├── css/
│   └── sanctuary.css        # Custom radial gradients, .glass-panel & animations
├── js/
│   ├── i18n.js              # EN / FR / AR localization strings & language switcher
│   └── app.js               # View router, modal controller & dynamic DOM renderers
└── data/
    ├── curriculum.js        # 7 Sacred & Scientific curriculum syllabi
    ├── seerah.js            # 13 SVG map coordinates & 32 Seerah milestones
    ├── aqeedah.js           # 5 theological schools, comparison data & quiz
    ├── anbiya.js            # 8 Mi'raj prophets, multi-prophet arcs & quiz
    ├── dalail.js            # 6 Dalā'il al-Nubuwwah study unit titles
    └── science.js           # Human Origins evolutionary stages
```

## Local & GitHub Pages Usage

Because this project uses standard ES Modules (`<script type="module">`), browsers require an HTTP server (rather than opening via `file://`):
- **GitHub Pages:** Upload the contents of this folder to your repository root (or `docs/`) and enable GitHub Pages.
- **Local Testing:** Run `python3 -m http.server 8080` inside the folder and open `http://localhost:8080`.
