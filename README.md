# Alejandro Sanchez Acosta

Personal website at [alejandrosanchezacosta.com](https://alejandrosanchezacosta.com/), hosted on GitHub Pages by a single GitHub Actions workflow from `main`.

## Pages

- `/`: English introduction, developer career support with LinkedIn contact, selected engineering and developer-mindset articles, and open-source projects.
- `/newsletter/`: Spanish newsletter with the existing Mailchimp signup destination, list ID, and anti-bot field. Subscriptions are processed by Mailchimp, not this static site.
- `/blog/`: English engineering blog, built and prerendered from `blog/` (React, Vite, Markdown). Every existing `/blog/<slug>/` URL remains a real HTML page.
- `/opensource/`: Static project catalog from `opensource/`, including its media, filters, theme control and reduced-motion-aware demos.

All sections share one global header from `shared/header.js`, styled by `shared/header.css` using the homepage's brand and spacing. It includes Home, Blog, Open source, Newsletter (ES), an active-section indicator and an icon-only theme control. The build inserts the header into the static page templates; the blog renders the same markup during prerendering and client hydration.

The brand includes a locally hosted 96px copy of the public [asancheza GitHub avatar](https://avatars.githubusercontent.com/u/2805062?v=4), displayed at 32px. Update `shared/avatar.png` to refresh it; visitors do not need to request an image from GitHub.

The homepage and newsletter share `site.css`. `site.js` initializes `shared/theme.js` on static pages; the blog initializes the same helper only after hydration, with listener cleanup on unmount. The theme follows the system preference until the visitor selects a light or dark theme, and uses localized accessible labels. Blog artwork keeps its dark illustration palette in both themes. No framework, tracking script or external font is needed for the homepage or newsletter.

The legacy `/blog.html` URL redirects immediately to the canonical `/blog/`, with a normal fallback link if automatic navigation is unavailable. GitHub Pages can resolve extensionless `/blog` to `blog.html` before the `blog/` directory, so this file must remain a redirect rather than the old newsletter archive. JavaScript preserves query strings and fragments; the instant meta refresh also works without JavaScript. The legacy `curso.html` and `css/` files remain unchanged.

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

The build copies an explicit set of root static files, shared header CSS/theme runtime into `dist/shared/`, `blog/dist/` into `dist/blog/`, and the catalog HTML/CSS/JS/license/media into `dist/opensource/`. It inserts the global header into the homepage, newsletter and catalog templates. It includes `CNAME` and `.nojekyll`, but excludes Markdown source, the header renderer, dependencies, tests and build tooling. Keep `CNAME` unchanged: it owns the custom domain used by the independently published tool sites.

## Migration and cutover

Imported source revisions:

- Main site baseline: [`a1fd30249a9d48df796532268c5fb4244d9ea22a`](https://github.com/asancheza/asancheza.github.io/commit/a1fd30249a9d48df796532268c5fb4244d9ea22a).
- Blog (now `blog-legacy`): [`fc7817f34e46dd5d6080c810b71e5e8e64a81a2b`](https://github.com/asancheza/blog-legacy/commit/fc7817f34e46dd5d6080c810b71e5e8e64a81a2b).
- Catalog: [`87c5462dc82eca7412ae2f4f2a36e2acc1a88969`](https://github.com/asancheza/opensource/commit/87c5462dc82eca7412ae2f4f2a36e2acc1a88969).

The source repositories were imported without their Git histories, dependencies or generated builds. After verifying the unified deployment, the old catalog's Pages was disabled and the old blog repository was renamed to `asancheza/blog-legacy`, freeing `/blog/` for the unified site. The old blog's Pages could not be disabled through the API; do not restore the old repository name while its Pages configuration remains active. `/blog`, `/blog.html` and `/blog/` must all land on the modern English blog; the Spanish newsletter remains at `/newsletter/`. Do not remove the old repositories or disable Pages for any other project. Future blog and catalog edits belong here.
