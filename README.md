# Alejandro Sanchez Acosta

Personal website at [alejandrosanchezacosta.com](https://alejandrosanchezacosta.com/), hosted on GitHub Pages from `main:/`.

## Pages

- `/`: English introduction, developer career support with LinkedIn contact, selected engineering and developer-mindset articles, and open-source projects.
- `/newsletter/`: Spanish newsletter with the existing Mailchimp signup destination, list ID, and anti-bot field. Subscriptions are processed by Mailchimp, not this static site.
- `/blog/`: English engineering blog, published separately from [asancheza/blog](https://github.com/asancheza/blog).
- `/opensource/`: Project catalog, published separately from [asancheza/opensource](https://github.com/asancheza/opensource).

The homepage and newsletter share `site.css` and `site.js`. The theme control follows the system preference until the visitor selects a theme, and uses an icon with a localized accessible label. No build step, framework, tracking script, or external font is needed for these pages.

The legacy `blog.html`, `curso.html`, and `css/` files remain unchanged to preserve their existing URLs. They are separate from the current blog and the new visual styles.

## Local preview

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000/` and `http://localhost:8000/newsletter/`. The project websites (`/blog/`, `/opensource/`, and individual tool sites) are served by their own repositories on the live domain; they are not included in this checkout.

## Checks and publishing

```sh
node --check site.js
node --test tests/*.test.mjs
```

Check desktop and narrow mobile layouts, both themes, and the newsletter's native email validation before publishing. Do not send test subscriptions to the live list. The HTML form posts directly to Mailchimp; the site does not simulate subscription success or bypass the provider's confirmation steps.

Pushing to `main` publishes through GitHub Pages. Keep `CNAME` unchanged: it owns the custom domain used by the separately published project sites.
