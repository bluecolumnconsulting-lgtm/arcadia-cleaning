# Arcadia Cleaning Company

**arcadiacleanpros.com** — A higher standard of clean.

Professional residential and commercial cleaning services across the Phoenix Valley.

## Tech Stack

- **Astro** — Static site generation
- **TypeScript** — Type-safe code
- **Tailwind CSS** — Utility-first styling
- **Cloudflare Pages** — Hosting & deployment

## Project Structure

```
src/
  config/pricing.ts     — Centralized pricing formulas
  components/           — Reusable UI components
  layouts/Layout.astro  — Base layout with SEO & structured data
  pages/                — Route pages
  styles/global.css     — Brand styles & Tailwind theme
public/                 — Static assets
```

## Development

```bash
npm run dev        # Local dev server
npm run build      # Production build to dist/
npm run preview    # Preview production build
```

## Pricing

All pricing formulas are centralized in `src/config/pricing.ts`. Update rates, add-ons, and discounts there without touching any component code.

## Deployment

Deploys automatically via Cloudflare Pages from the `main` branch.

## Sister Company

[Arcadia Fence & Gate](https://arcadiafenceaz.com)