# Avinyai — website

Two business lines: Identity & Cybersecurity Services, and AI Platforms &
Solutions. Static site, no dependencies, no framework.

**Live:** https://avinyai.com/

## Editing

Page content lives in `src/`. The shared head, navigation and footer live in
`build.py`. Edit those, then regenerate and commit the output:

```bash
python build.py
```

That writes the eight `*.html` files at the repo root, which is what GitHub
Pages serves. **Do not edit the root HTML files directly** — the next build
overwrites them.

```
build.py              shared head / nav / footer + page list
src/*.html            per-page body content
css/tokens.css        palette, type scale, motion easings
css/layout.css        shell, sticky nav, footer, scroll reveal
css/components.css    buttons, forms, shared SVG diagram primitives
css/sections.css      per-section layouts
css/responsive.css    1440 / 1280 / 1024 / 768 / 390 + reduced-motion
js/*.js               one module per behaviour, each self-initialising
```

Diagram motion is a single technique throughout — a short dash travelling a
path via `stroke-dashoffset` — so every diagram reads as one system.

## Local development

```bash
python -m http.server 8000
```

## Deployment

GitHub Pages serves `main` from the repository root. Push to `main` to deploy.
`.nojekyll` disables Jekyll processing; `CNAME` binds the custom domain.

## Imagery

Page backdrops live in `assets/images/bg-*.webp` with JPEG fallbacks. All are
pre-treated (duotone toward the brand blues, contrast and highlight bloom kept,
light blur) so no runtime CSS filters are needed. Full-resolution sources stay
local in `assets/images/_src/` and are not published.

Three are stock photographs from Unsplash, free to use under the Unsplash
licence:

- Products — hospital corridor by Tasha Kostyuk (`Pk-KuizxQv8`)
- AI Communications Platform — headset by Petr Machacek (`BeVGrXEktIk`)
- Contact — modern office by Irshad Pathan (`bdeLBIPYUrE`)

Two images were deliberately excluded and should stay excluded:

- A security-operations render with "SOC 2 CERTIFIED" legible on a monitor —
  publishing it asserts a compliance certification.
- The unclipped consulting-team render, whose wall display showed a fabricated
  cybersecurity dashboard. The version in use is cropped below it.

Text contrast over every backdrop is verified at 1440/1280/1024/768/390:
headlines at or above 3:1, supporting copy at or above 4.5:1. Below 1024 the
copy spans the full column, so the left-weighted scrim is swapped for a flat
one — check both if you change an image.

## Messaging guardrails

From the August 2026 content blueprint. These are positioning constraints, not
style preferences:

- Identity and cybersecurity are **services** — advisory, implementation,
  managed operations. Do not imply a proprietary Avinyai IAM, Zero Trust or
  security control-plane product.
- Reserve "platform" for the AI Communications Platform and other technology
  Avinyai actually develops.
- CliniqVoice is a product **built on** the AI Communications Platform, not the
  platform itself.
- No "Request a Demo" CTAs where no product demo exists — use "Talk to Us",
  "Start a Conversation" or a service-specific CTA.
- Do not reintroduce illustrative platform metrics or simulated product UI that
  could read as production product claims.

## SEO

Canonical, Open Graph, Twitter card and JSON-LD are generated per page in
`build.py` and all reference `https://avinyai.com`. If the domain changes,
update `SITE` in `build.py` plus `robots.txt`, `sitemap.xml` and `llms.txt`.

`sitemap.xml` carries `lastmod` dates — refresh on meaningful content changes.

## Known gaps

- The contact form posts to Formspree (`ENDPOINT` at the top of
  `js/contact-form.js`). It must be sent **form-encoded** — Formspree rejects a
  JSON body on this plan with `Bad form post request`. If the endpoint is ever
  cleared, the form falls back to composing a mailto rather than reporting a
  success it did not achieve.
- **CliniqVoice availability is unconfirmed.** cliniqvoice.com is a "Coming
  Soon" page, so the product is labelled *Launching soon* rather than the
  blueprint's *NOW AVAILABLE*. Change the `badge` text in `src/home.html` and
  `src/products.html` once it actually ships.
- Insights has no articles yet — the page lists topics and routes to contact.
- Privacy and Terms footer links have no destinations yet.
