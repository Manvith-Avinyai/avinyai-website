#!/usr/bin/env python3
"""Assemble the static site.

Every page shares one head, nav and footer. Keeping them in a single place here
and generating the HTML avoids eight copies of the navigation drifting apart.
Run `python build.py` after editing anything in src/ and commit the generated
*.html at the repo root — GitHub Pages serves those directly.
"""

import io
import os
import re

SITE = 'https://avinyai.com'
OUT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(OUT, 'src')

# slug, output file, nav label, <title>, meta description
PAGES = [
    ('home', 'index.html', 'Home',
     'Avinyai | Identity, Cybersecurity & AI Platforms',
     'Avinyai helps organizations secure their digital enterprise and build intelligent AI platforms that transform how businesses operate and serve customers.'),

    ('identity-cybersecurity', 'identity-cybersecurity.html', 'Identity & Cybersecurity',
     'Identity & Cybersecurity Services | Avinyai',
     'Modernize identity, strengthen cybersecurity and establish Zero Trust foundations across employees, customers, applications and cloud environments.'),

    ('ai-platforms', 'ai-platforms.html', 'AI Platforms',
     'AI Platforms & Solutions | Avinyai',
     'Avinyai designs and builds AI platforms and intelligent agents that communicate naturally, automate workflows and connect with enterprise systems.'),

    ('ai-communications-platform', 'ai-communications-platform.html', None,
     'AI Communications Platform | Avinyai',
     'The Avinyai AI Communications Platform deploys intelligent agents across voice, chat and messaging, connecting conversations to business systems and workflows.'),

    ('products', 'products.html', 'Products',
     'Products | Avinyai',
     'Purpose-built AI products developed on reusable Avinyai platform capabilities, starting with CliniqVoice for healthcare practices.'),

    ('about', 'about.html', 'About',
     'About Avinyai | Security-first engineering',
     'Avinyai brings together identity, cybersecurity and AI engineering across advisory and implementation services and reusable AI platforms and products.'),

    ('insights', 'insights.html', 'Insights',
     'Insights | Avinyai',
     'Perspectives and practical guidance from our work across identity, cybersecurity, AI governance and intelligent platform engineering.'),

    ('blogviewr', 'blogviewr.html', None,
     'The Zero Trust Mandate | Avinyai Insights',
     'In modern enterprise architecture, the perimeter is everywhere. We explore how to establish Zero Trust foundations across employees, applications, and cloud environments.'),

    ('contact', 'contact.html', 'Contact',
     'Contact Avinyai | Start a conversation',
     'Tell us what you are securing or building. We route identity, cybersecurity, AI platform and product enquiries to the right team.'),
]

NAV = [(slug, out, label) for slug, out, label, _, _ in PAGES if label]


def head(slug, out, title, desc, depth_prefix=''):
    canonical = SITE + '/' + ('' if out == 'index.html' else out)
    return f'''<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">

<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<link rel="canonical" href="{canonical}">
<meta name="theme-color" content="#050914">
<meta name="author" content="Avinyai">

<!-- Open Graph -->
<meta property="og:type" content="website">
<meta property="og:site_name" content="Avinyai">
<meta property="og:locale" content="en_US">
<meta property="og:url" content="{canonical}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{SITE}/assets/images/og-cover.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Avinyai — securing digital enterprises, building intelligent ones.">

<!-- X / Twitter -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{SITE}/assets/images/og-cover.jpg">

<!-- Icons -->
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="icon" href="assets/icons/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="assets/icons/apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">

<!-- Fonts: preconnect, then load without blocking first paint -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style"
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;450;500;600&family=Inter+Tight:wght@500;550;600;700&family=JetBrains+Mono:wght@400;500&display=swap">
<link rel="stylesheet" media="print" onload="this.media='all'"
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;450;500;600&family=Inter+Tight:wght@500;550;600;700&family=JetBrains+Mono:wght@400;500&display=swap">
<noscript>
  <link rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;450;500;600&family=Inter+Tight:wght@500;550;600;700&family=JetBrains+Mono:wght@400;500&display=swap">
</noscript>

<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/layout.css">
<link rel="stylesheet" href="css/components.css">
<link rel="stylesheet" href="css/sections.css">
<link rel="stylesheet" href="css/responsive.css">
'''


def schema(slug, out, title, desc):
    canonical = SITE + '/' + ('' if out == 'index.html' else out)
    org = '''    {
      "@type": "Organization",
      "@id": "%(site)s/#organization",
      "name": "Avinyai",
      "url": "%(site)s/",
      "email": "kishore@avinyai.com",
      "description": "Avinyai helps organizations secure their digital enterprise and build intelligent AI platforms.",
      "logo": {
        "@type": "ImageObject",
        "url": "%(site)s/assets/icons/icon-512.png",
        "width": 512,
        "height": 512
      },
      "image": "%(site)s/assets/images/og-cover.jpg",
      "sameAs": ["https://www.linkedin.com/company/avinyai"],
      "contactPoint": {
        "@type": "ContactPoint",
        "contactType": "sales",
        "email": "kishore@avinyai.com",
        "availableLanguage": "English"
      },
      "knowsAbout": [
        "Identity and access management",
        "Customer identity and access management",
        "Identity governance",
        "Zero Trust architecture",
        "Cloud and application security",
        "AI security and governance",
        "Conversational AI",
        "AI voice agents",
        "Agentic workflows",
        "Enterprise integration"
      ]
    }''' % {'site': SITE}

    return '''<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
%(org)s,
    {
      "@type": "WebSite",
      "@id": "%(site)s/#website",
      "url": "%(site)s/",
      "name": "Avinyai",
      "inLanguage": "en",
      "publisher": { "@id": "%(site)s/#organization" }
    },
    {
      "@type": "WebPage",
      "@id": "%(canonical)s#webpage",
      "url": "%(canonical)s",
      "name": %(title)s,
      "description": %(desc)s,
      "isPartOf": { "@id": "%(site)s/#website" },
      "about": { "@id": "%(site)s/#organization" }
    }
  ]
}
</script>''' % {
        'org': org, 'site': SITE, 'canonical': canonical,
        'title': '"%s"' % title.replace('"', ''),
        'desc': '"%s"' % desc.replace('"', ''),
    }


def nav(current):
    links = '\n'.join(
        '      <a href="%s"%s>%s</a>' % (out, ' aria-current="page"' if slug == current else '', label)
        for slug, out, label in NAV
    )
    sheet = '\n'.join('  <a href="%s">%s</a>' % (out, label) for _, out, label in NAV)
    return f'''<header class="nav" id="nav">
  <div class="nav__inner">
    <a class="brand" href="index.html" aria-label="Avinyai home">
      <img class="brand__mark" src="assets/logos/avinyai-mark.svg" alt="" width="3586" height="3275" decoding="async" onerror="this.remove()">
      <img class="brand__word" src="assets/logos/avinyai-wordmark.svg" alt="Avinyai" width="3894" height="379" decoding="async"
           onerror="this.insertAdjacentHTML('afterend','<span class=&quot;brand__fallback&quot;>AVINYAI</span>');this.remove()">
    </a>

    <nav class="nav__links" aria-label="Primary">
{links}
    </nav>

    <div class="nav__right">
      <a class="btn btn--primary btn--sm" href="contact.html">Talk to Us</a>
      <button class="burger" id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="sheet">
        <span></span><span></span><span></span>
      </button>
    </div>
  </div>
</header>

<div class="sheet" id="sheet">
{sheet}
  <a class="btn btn--primary btn--lg" href="contact.html">Talk to Us</a>
</div>'''


FOOTER = '''<footer class="foot">
  <div class="shell">
    <div class="foot__grid">
      <div class="foot__brand">
        <a class="brand" href="index.html" aria-label="Avinyai home">
          <img class="brand__mark" src="assets/logos/avinyai-mark.svg" alt="" width="3586" height="3275" style="height:30px" decoding="async" onerror="this.remove()">
          <img class="brand__word" src="assets/logos/avinyai-wordmark.svg" alt="Avinyai" width="3894" height="379" style="height:19px" decoding="async"
               onerror="this.insertAdjacentHTML('afterend','<span class=&quot;brand__fallback&quot;>AVINYAI</span>');this.remove()">
        </a>
        <p>Securing digital enterprises. Building intelligent ones.</p>
      </div>

      <div class="foot__col">
        <h4>Identity &amp; Cybersecurity</h4>
        <a href="identity-cybersecurity.html#iam">Identity &amp; Access</a>
        <a href="identity-cybersecurity.html#ciam">Customer Identity</a>
        <a href="identity-cybersecurity.html#zero-trust">Zero Trust</a>
        <a href="identity-cybersecurity.html#ai-security">AI Security &amp; Governance</a>
        <a href="identity-cybersecurity.html#managed">Managed Services</a>
      </div>
      <div class="foot__col">
        <h4>AI</h4>
        <a href="ai-platforms.html">AI Platforms</a>
        <a href="ai-communications-platform.html">AI Communications Platform</a>
        <a href="ai-platforms.html#conversational-ai">Conversational AI</a>
        <a href="ai-platforms.html#voice-agents">AI Voice Agents</a>
      </div>
      <div class="foot__col">
        <h4>Products</h4>
        <a href="products.html#cliniqvoice">CliniqVoice</a>
        <a href="products.html#next">More Coming Soon</a>
      </div>
      <div class="foot__col">
        <h4>Company</h4>
        <a href="about.html">About</a>
        <a href="insights.html">Insights</a>
        <a href="contact.html">Contact</a>
        <a href="mailto:kishore@avinyai.com">kishore@avinyai.com</a>
      </div>
    </div>

    <div class="foot__bottom">
      <div>&copy; 2026 Avinyai. All rights reserved.</div>
      <div class="foot__legal">
        <a href="#">Privacy</a><a href="#">Terms</a>
      </div>
      <div class="foot__social">
        <a href="https://www.linkedin.com/company/avinyai" rel="noopener" aria-label="Avinyai on LinkedIn">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 11-.02 5 2.5 2.5 0 01.02-5zM3 9h4v12H3zM10 9h3.8v1.7h.05c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.78 2.5 4.78 5.76V21H18.4v-5.6c0-1.34-.48-2.25-1.68-2.25-.92 0-1.46.6-1.7 1.18-.09.2-.11.5-.11.8V21H10z"/></svg>
        </a>
      </div>
    </div>
  </div>
</footer>'''

SCRIPTS = '''<script src="js/nav.js" defer></script>
<script src="js/reveal.js" defer></script>
<script src="js/platform-stack.js" defer></script>
<script src="js/contact-form.js" defer></script>'''


def build():
    written = []
    for slug, out, label, title, desc in PAGES:
        body = io.open(os.path.join(SRC, slug + '.html'), encoding='utf-8').read()
        page = '\n'.join([
            '<!DOCTYPE html>',
            '<html lang="en">',
            '<head>',
            head(slug, out, title, desc).rstrip(),
            '',
            schema(slug, out, title, desc),
            '</head>',
            '<body>',
            '',
            '<a class="skip" href="#main">Skip to content</a>',
            '<div class="ambient" aria-hidden="true"></div>',
            '',
            nav(slug),
            '',
            '<main id="main">',
            body.strip(),
            '</main>',
            '',
            FOOTER,
            '',
            SCRIPTS,
            '</body>',
            '</html>',
            '',
        ])
        io.open(os.path.join(OUT, out), 'w', encoding='utf-8', newline='\n').write(page)
        written.append((out, page.count('\n')))
    return written


if __name__ == '__main__':
    for name, lines in build():
        print('  %-34s %4d lines' % (name, lines))
