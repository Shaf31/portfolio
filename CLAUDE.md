# Elshafey Ahmed portfolio

Static HTML, CSS and vanilla JS, published by GitHub Pages from `main` at https://shaf31.github.io/portfolio/.

## Structure
- `index.html`: landing page ("Two Personalities One Destination") in the Bold style, with the moving background from `dark/gl.js`. Pointing at Bold or Calm shows that version's look. Links to the two versions and to `contact-me.html` (black, minimal contact page).
- **Bold** (cinematic, always dark, styled after dark.netflix.io, deep violet glow): one page, `home.html`, with its files in `dark/`. Sections are addressed by hash: `#tree`, `#<sector>`, `#<sector>-<client id>`, `#about`, `#experience`, `#skills`, `#contact`. `dark/data.js` is the list of work; run `python3 dark/build.py` after editing it to repack the tree thumbnails (`atlas.webp`). `gl.js` draws the background and artwork, `dark.js` the rest.
- `about.html`, `work.html`, `work-<sector>.html`, `experience.html`, `skills.html`, `contact.html` in the root only forward old addresses to the matching place in `home.html`.
- **Calm** (minimal): the same pages inside `calm/`, styles in `calm/v2.css`.
- `landing-archive/`: the previous red and cream landing page, kept with `noindex`. Nothing links to it.
- `blue-archive/` (the electric blue Bold) and `bold-archive/` (the neobrutalist one before it): kept as they were with `noindex`. Nothing links to them; do not update them.
- Work images: `assets/work/hd/full` (up to 2400px) and `assets/work/hd/thumb` (720px), listed in `assets/work/hd/manifest.json`. Client marks: `assets/clients/`.
- Work is sorted by shape: anything not horizontal goes in Social Media (except Posters and Packaging); wide pieces go in KVs.

## Rules from the owner
- Any change made to one version must also be made to the other, adapted to that version's own style and layout.
- Push only when the owner asks.
- Visible copy uses no dashes. Never invent clients, metrics or testimonials.
- Dark mode is pitch black in both versions. Bold has no light mode.
- Never crop work images.
