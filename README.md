# Nervio website (version B2)

Static site for Nervio, served by GitHub Pages from the root of `main`.

Pages: `index.html` (home), `solution.html`, `about.html`, `news.html`, `news-item.html`,
`careers.html`, `contact.html`, `legal.html` and `404.html`. Styles are in `b.css`, behaviour in `b.js`,
images and the font in `assets/`. No build step: every path is relative, so the site works at
`https://gilzeevi25.github.io/NotNervio/` and on a custom domain alike.

To preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000.

The hero film can be frozen at any second with `?film=<seconds>`, e.g. `index.html?film=15`.
