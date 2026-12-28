# Yel — IT Systems & Network Administrator portfolio

Source code for Yel's portfolio website, published at https://s1lkmoth.github.io.

## How to edit

- `index.html` holds the page content.
- `src/style.css` holds the styles.
- `src/` holds the interactive pieces (ticket simulator, stack map, skills filter, studio, cursor).
- `public/` holds the favicon, social preview image (`og.jpg`), `robots.txt`, and `sitemap.xml`.

To preview locally:

```bash
npm ci
npm run dev
```

## Publishing

Every push to `main` automatically rebuilds the site and deploys it to GitHub Pages through the workflow in `.github/workflows/deploy.yml`. There is no need to commit built files; the build output goes to `dist/`, which is ignored by git.
