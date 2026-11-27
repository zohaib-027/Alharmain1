# AL-HARAMAIN TRADING — Architectural Sanitary & Plumbing Solutions

React + Vite + Tailwind CSS + Framer Motion. Interactive 3D showcase rail with 25 products,
a multi-angle inspection modal, live finish swatches and a WhatsApp / Email quote cart.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in /dist
```

Requires Node 18+.

## Before going live

Edit `src/config.js`:

- `WHATSAPP_NUMBER` — international format, digits only (e.g. `923001234567`)
- `QUOTE_EMAIL` — where email quotes are sent

## Structure

```
src/
  App.jsx                    state: filter, search, hover, modal, quote cart (persisted in localStorage)
  config.js                  brand + contact settings
  data/products.js           the 25-product catalog (5 categories x 5), SKUs, specs, pricing
  data/finishes.js           metal finishes + ceramic/stone palettes
  components/
    Header.jsx, Logo.jsx     monogram, category filters, search, cart button
    ShowcaseRail.jsx         horizontal rail: wheel / drag / arrows, 3D hover tilt
    HUD.jsx                  bottom-left hover readout
    InspectionModal.jsx      split view: stage + specs, finish swatches, add-to-quote
    ProductStage.jsx         angle presets, drag-to-rotate/tilt, 360 spin, photo toggle
    ProductSVG.jsx           25 SVG studio renders; gradients re-colour per finish
    ProductPhoto.jsx         Unsplash photo with automatic fallback to the SVG render
    QuoteDrawer.jsx          cart drawer + WhatsApp / Email export
  utils/specSheet.js         printable spec-sheet download (open, then Print -> Save as PDF)
```

## Notes

- Prices are indicative placeholders in PKR; edit `price` per item in `src/data/products.js`.
  Finish price factors live in `src/data/finishes.js`.
- Unsplash photos are optional: if one fails to load, the SVG studio render is shown instead.
  Swap in your own product photography via the `photo` field.
- Keyboard: Left/Right arrows scroll the rail, Esc closes the inspection view.
