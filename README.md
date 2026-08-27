# Avinyai — landing page

Enterprise identity, Zero Trust and AI governance landing page.
Static site: no build step, no dependencies, no framework.

**Live:** https://avinyai.com/

## Structure

```
index.html            single page; section diagrams are inline SVG
css/tokens.css        palette, type scale, motion easings
css/layout.css        shell, sticky nav, footer, scroll reveal
css/components.css    buttons, forms, shared SVG diagram primitives
css/sections.css      per-section editorial layouts
css/responsive.css    1440 / 1280 / 1024 / 768 / 390 + reduced-motion
js/*.js               one module per behaviour, each self-initialising
```

Diagram motion is a single technique throughout — a short dash travelling a
path via `stroke-dashoffset` — so every diagram reads as one system.

## Local development

Open `index.html` directly, or serve the folder:

```bash
python -m http.server 8000
```

## Deployment

GitHub Pages serves `main` from the repository root. Push to `main` to deploy.
`.nojekyll` disables Jekyll processing; `CNAME` binds the custom domain.

## SEO

Canonical, Open Graph, Twitter card and JSON-LD all reference
`https://avinyai.com/`. If the domain ever changes, update those in
`index.html` plus `robots.txt`, `sitemap.xml` and `llms.txt`.

`sitemap.xml` carries a `lastmod` date — refresh it on meaningful content changes.

## Known gaps

- The contact form posts to Formspree (`ENDPOINT` at the top of
  `js/contact-form.js`). It must be sent **form-encoded** — Formspree rejects a
  JSON body on this plan with `Bad form post request`. If the endpoint is ever
  cleared, the form falls back to composing a mailto rather than reporting a
  success it did not achieve.
- **Metrics in the "Enterprise scale" section are placeholders**, labelled
  `ILLUSTRATIVE` with a disclaimer. Replace with real figures or keep the framing.
- The resource links resolve to `#contact` — no articles exist yet.
