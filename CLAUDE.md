# Elshafey Ahmed portfolio

Static HTML, CSS and vanilla JS, published by GitHub Pages from `main` at https://shaf31.github.io/portfolio/.

## Structure
- There is no landing page: the main address opens Bold on its flower intro.
- **Bold** (cinematic, always dark, styled after dark.netflix.io, deep violet glow): one page, `index.html`, with its files in `dark/`. Sections are addressed by hash: `#tree`, `#<sector>`, `#<sector>-<client id>`, `#about`, `#experience`, `#skills`, `#contact`. `dark/data.js` is the list of work; run `python3 dark/build.py` after editing it to repack the tree thumbnails (`atlas.webp`). `gl.js` draws the background and artwork, `dark.js` the rest.
- `home.html`, `about.html`, `work.html`, `work-<sector>.html`, `experience.html`, `skills.html`, `contact.html` in the root only forward old addresses to the matching place in `index.html`.
- **Calm** (minimal): the same content as separate pages inside `calm/`, linked from the Bold menu and linking back from its own, styles in `calm/v2.css`.
- `landing-archive/`: the two old landing pages ("Two Personalities One Destination"), `index.html` in red and cream and `dark.html` in the Bold style, kept with `noindex`. Nothing links to them. `contact-me.html` belonged to them and still works.
- `blue-archive/` (the electric blue Bold) and `bold-archive/` (the neobrutalist one before it): kept as they were with `noindex`. Nothing links to them; do not update them.
- PDF version: `assets/pdf/` holds the download, one image per page for the previews, and `build.py` to replace both. Shown in Bold at `#download` and `#preview`, in Calm at `calm/download.html` and `calm/preview.html`. Cloudflare Pages refuses files over 25 MiB.
- Work images: `assets/work/hd/full` (up to 2400px) and `assets/work/hd/thumb` (720px), listed in `assets/work/hd/manifest.json`. Client marks: `assets/clients/`.
- Work is sorted by shape: anything not horizontal goes in Social Media (except Posters and Packaging); wide pieces go in KVs.

## Rules from the owner
- Any change made to one version must also be made to the other, adapted to that version's own style and layout.
- Push only when the owner asks.
- Visible copy uses no dashes. Never invent clients, metrics or testimonials.
- Dark mode is pitch black in both versions. Bold has no light mode.
- Never crop work images.
