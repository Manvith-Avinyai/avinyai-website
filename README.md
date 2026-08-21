# Avinyai — landing page

Enterprise identity, Zero Trust and AI governance landing page.
Static site: no build step, no dependencies, no framework.

**Live:** https://manvith-avinyai.github.io/avinyai-website/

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
`.nojekyll` disables Jekyll processing.

## Known gaps

- **The contact form has no backend.** `js/contact-form.js` validates input and
  then simulates success. Point it at a real endpoint before launch.
- **Metrics in the "Enterprise scale" section are placeholders**, labelled
  `ILLUSTRATIVE` with a disclaimer. Replace with real figures or keep the framing.
- `Sign In` and the resource links resolve to `#contact` — no auth app or
  articles exist yet.
