# Alejandro Sanchez Acosta

Personal website at [alejandrosanchezacosta.com](https://alejandrosanchezacosta.com/), hosted on GitHub Pages by a single GitHub Actions workflow from `main`.

## Pages

- `/`: English introduction, developer career support with LinkedIn contact, selected engineering and developer-mindset articles, and open-source projects.
- `/newsletter/`: Spanish newsletter with the existing Mailchimp signup destination, list ID, and anti-bot field. Subscriptions are processed by Mailchimp, not this static site.
- `/blog/`: English engineering blog, built and prerendered from `blog/` (React, Vite, Markdown). Every existing `/blog/<slug>/` URL remains a real HTML page.
- `/opensource/`: Static project catalog from `opensource/`, including its media, filters, theme control and reduced-motion-aware demos.

The homepage and newsletter share `site.css` and `site.js`. The theme control follows the system preference until the visitor selects a theme, and uses an icon with a localized accessible label. No build step, framework, tracking script, or external font is needed for these pages.

The legacy `blog.html`, `curso.html`, and `css/` files remain unchanged to preserve their existing URLs. They are separate from the current blog and the new visual styles.

## Local preview

Use Node.js 22.12 or later. From the repository root:

```sh
npm ci
npm run build
python3 -m http.server 8000 --directory dist
```

Open `/`, `/newsletter/`, `/blog/` or `/opensource/` on `http://localhost:8000`.
For blog hot reload, run `npm run dev --workspace blog` and open its `/blog/` URL.
Individual tool sites such as `/kube-commander/`, `/kubeop/` and `/dockscan/` remain independently hosted in their original repositories; their routes are not added to this artifact.

## Checks and publishing

```sh
node --check site.js
npm run build
npm test
```

Check desktop and narrow mobile layouts, both themes, and the newsletter's native email validation before publishing. Do not send test subscriptions to the live list. The HTML form posts directly to Mailchimp; the site does not simulate subscription success or bypass the provider's confirmation steps.

Pushing to `main` runs `.github/workflows/pages.yml`: install from the root lockfile, build, test, upload `dist/` and deploy that artifact to Pages. Pages must use **GitHub Actions**, not branch publishing. There is no separate blog or catalog deploy command or `gh-pages` branch in this repository.

The build copies an explicit set of root static files, `blog/dist/` into `dist/blog/`, and the catalog HTML/CSS/JS/license/media into `dist/opensource/`. It includes `CNAME` and `.nojekyll`, but excludes Markdown source, dependencies, tests and build tooling. Keep `CNAME` unchanged: it owns the custom domain used by the independently published tool sites.

## Migration and cutover

Imported source revisions:

- Main site baseline: [`a1fd30249a9d48df796532268c5fb4244d9ea22a`](https://github.com/asancheza/asancheza.github.io/commit/a1fd30249a9d48df796532268c5fb4244d9ea22a).
- Blog: [`fc7817f34e46dd5d6080c810b71e5e8e64a81a2b`](https://github.com/asancheza/blog/commit/fc7817f34e46dd5d6080c810b71e5e8e64a81a2b).
- Catalog: [`87c5462dc82eca7412ae2f4f2a36e2acc1a88969`](https://github.com/asancheza/opensource/commit/87c5462dc82eca7412ae2f4f2a36e2acc1a88969).

The source repositories were imported without their Git histories, dependencies or generated builds. Their Pages configurations are not changed by this migration. While their project Pages remain active, `/blog/` and `/opensource/` on the public domain may still be served by those old deployments, even though the unified artifact contains both sites. Only after the main deployment and its artifact have been verified should the owner disable Pages on those two repositories, then recheck the public blog index, all article URLs and catalog media/navigation. Do not remove their repositories or disable Pages for any other project. Future blog and catalog edits belong here.
