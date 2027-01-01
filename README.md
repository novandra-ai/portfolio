# Novandra AI Labs

Official website for **Novandra AI Labs** — an Indian AI company building products for
security, finance and everyday operations. The intelligence behind what's next.

## Structure

```text
index.html        Main single-page site (hero, about, story, vision & mission, products, trust)
terms.html        Terms & conditions
privacy.html      Privacy policy (incl. DPDP Act 2023 & cookie policy sections)
css/styles.css    Novandra brand design system (Carbon / Warm white / Signal orange)
js/main.js        Scroll reveal, header state, ambient canvas, hero parallax, nav
assets/brand/     Official SVG logos and social/OG brand assets
assets/icon/      Favicons and app icons
favicon.ico       Root favicon
robots.txt        Crawler directives
sitemap.xml       Sitemap for https://novandra.ai
```

## Brand

Colours, logos and guidelines sourced from `E:\Novandra\Novandra brand kit`.

- Carbon `#141210` · Warm white `#F7F3EE` · Signal orange `#FF5B2E`
- Deep orange `#E5481C` · Stone `#DAD4CB` · Grey `#655F57`
- Typeface: Geist (fallback Arial/Helvetica)

## Running locally

No build step required. Serve the directory with any static HTTP server:

```bash
npx serve .
# or
python -m http.server 8080
```
