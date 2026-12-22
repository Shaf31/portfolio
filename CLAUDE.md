# Elshafey Ahmed portfolio

Static HTML, CSS and vanilla JS, published by GitHub Pages from `main` at https://shaf31.github.io/portfolio/.

## Structure
- `index.html`: landing page ("Two Personalities One Destination"). Links to the two versions and to `contact-me.html` (black, minimal contact page).
- **Bold** (the electric blue version: grainy paper, ultramarine, sharp corners, interactive hero): `home.html`, `about.html`, `work.html` + `work-<sector>.html`, `experience.html`, `skills.html`, `contact.html`. Styles in `blue.css`, behaviour in `blue.js`, theme in `theme.js`.
- **Calm** (minimal): the same pages inside `calm/`, styles in `calm/v2.css`.
- **Dark** (draft, `noindex`, not linked from anywhere): `dark/`, a single page styled after dark.netflix.io. `data.js` lists the work and `atlas.webp` holds the tree thumbnails; run `python3 dark/build.py` when work changes. Images on the tree are never cropped. `gl.js` draws the background and artwork, `dark.js` the rest.
- `bold-archive/`: the previous neobrutalist Bold, kept as is with `noindex`. Nothing links to it; do not update it.
- Work images: `assets/work/hd/full` (up to 2400px) and `assets/work/hd/thumb` (720px), listed in `assets/work/hd/manifest.json`. Client marks: `assets/clients/`.
- Work is sorted by shape: anything not horizontal goes in Social Media (except Posters and Packaging); wide pieces go in KVs.

## Rules from the owner
- Any change made to one version must also be made to the other, adapted to that version's own style and layout.
- Push only when the owner asks.
- Visible copy uses no dashes. Never invent clients, metrics or testimonials.
- Dark mode is pitch black in both versions.
