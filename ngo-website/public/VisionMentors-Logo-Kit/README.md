# Vision Mentors Program: logo kit

Redrawn as clean vectors from the original logo. All lettering is outlined, so the SVGs look the same everywhere without needing fonts installed.

## Folders
- `svg/`: master vector files. Use these for print, signage and anything that gets resized.
- `png/`: ready-made raster files. Logos come at 600 / 1200 / 2400 px wide; the icon mark comes at 64–1024 px.
- `favicon/`: drop these into the website's public root.

## Versions
| File prefix | Use |
|---|---|
| `logo-horizontal-*` | Primary logo: mark, divider, name, tagline and slogan |
| `logo-horizontal-compact-*` | Website header and small spaces (no tagline or slogan) |
| `logo-stacked-*` | Square or centred layouts: posters, certificates, social posts |
| `wordmark-*` | Name only, for when the mark already appears nearby |
| `mark-*` | Icon only: avatars, stamps, watermarks |

Colourways: `color` (on white), `reverse` (on navy or dark photos), `navy`, `white`, `black` (one-colour print, embroidery, fax).

## Brand colours
| Name | Hex | Role |
|---|---|---|
| Vision Navy | #0D4A9E | Name, primary buttons, headers |
| Sky Blue | #1E88E5 | Hands, links, highlights |
| Sun Orange | #F7941D | Sun, "Inspire", accents |
| Sun Yellow | #FDB913 | Sun rays, call-to-action blocks |
| Sunrise Red-Orange | #F26522 | Top of the sun rays |
| Growth Green | #3FA34D | "Transform", health and success states |

Typeface: **Montserrat** (800 for VISION, 600 for MENTORS PROGRAM, 700 for the tagline, 500 italic for the slogan).

## Clear space and minimum size
- Keep clear space around the logo equal to the height of the "V" in VISION, measured on each side.
- Smallest size: horizontal logo 160 px wide on screen (40 mm in print); mark alone 24 px.
- Below 32 px, use `favicon.svg`. At 16 px, use `favicon-16x16.png` (simplified versions with fewer details).

## Don'ts
Don't stretch, recolour, rotate or add effects. Don't place the colour logo on busy photos (use `reverse`), and don't rebuild the wordmark in another font.

## Website `<head>` snippet
```html
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32">
<link rel="icon" href="/favicon-16x16.png" type="image/png" sizes="16x16">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#0D4A9E">
<meta property="og:image" content="https://visionmentors.org/og-image.png">
<meta property="og:title" content="Vision Mentors Program">
<meta property="og:description" content="Mentoring today for a better tomorrow">
```

For the Vite/React site, copy everything in `favicon/` into `public/`, and put the snippet in `index.html`.
