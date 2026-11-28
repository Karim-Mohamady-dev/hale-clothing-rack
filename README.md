# HALE — The Clothing Rack

An **original rebuild** from the SmartDuke Technologies Facebook reel
"A Clothing Rack" (reel 12 in the SmartDuke catalog, 410 views):
the "Hale" clothing rack site — jackets on hangers.
No source code, assets, or branding from SmartDuke were copied —
all code, copy, and visuals here are original.

## Honest caveat

This reel was documented **from its grid thumbnail only**:
Facebook's login wall blocked watching it in full, so the layout,
garment names, colours and prices are a faithful interpretation of
the type of site it shows (a clothing rack of jackets on hangers),
not a frame-by-frame copy.

## What it is

Light, airy, minimal demo store — bright white/linen background,
thin lines, generous whitespace, soft sage accent — deliberately
visually distinct from the dark industrial hangar-shopify-rail
build: a horizontal clothing rail with 9 garments (trench coats,
wool coats, blazers, denim/bomber/field/quilted/chore jackets,
$95–$320, demo prices) hanging on SVG hangers, browsable by
horizontal scroll / drag, with a product grid below.

## Key interactions (all working)

- **The rail** — horizontal scroll + drag, arrow buttons, filter chips
  (All / Coats / Blazers / Jackets) and a live search box; garments
  sway gently on their hangers.
- **Fly-to-cart** — pressing "Add to cart" launches an animated clone
  of the garment from the button to the header cart icon, then the
  cart badge increments and pops.
- **Detail panel** — click any garment: size selector (XS/S/M/L/XL,
  some sizes sold out and disabled) and colour selector that recolors
  the SVG garment live; fabric / fit / care details.
- **Cart drawer** — quantities, remove, clear, subtotal, shipping
  (free over $150, otherwise $9), validated demo checkout (name /
  email / address / city) with a demo order number and confirmation.
  No payment is taken. Cart persists in `localStorage`.
- **Bilingual EN/AR** — full RTL for Arabic, language preference saved
  to `localStorage` (`hale-rack-lang`), locale keys with exact EN/AR parity.
- **Newsletter** — email validation with success / error states.
- All visuals are CSS/SVG only — no external photos.

## Run

```sh
npm run build   # tsc + vite build
npm run dev     # local preview
```

`node_modules` is symlinked from the sibling hangar-shopify-rail
project (same dependency set); no `npm install` was run.
