import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ProductSVG from '../components/ProductSVG.jsx'
import { FINISHES } from '../data/finishes.js'
import { priceFor } from '../data/products.js'
import { formatPKR } from './format.js'
import { BRAND, QUOTE_EMAIL } from '../config.js'

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

// Builds a clean, printable one-page spec sheet (open it, then Print → Save as PDF).
export function downloadSpecSheet(product, finishKey) {
  const fin = FINISHES[finishKey]
  const svg = renderToStaticMarkup(
    createElement(ProductSVG, { shape: product.shape, ceramic: product.ceramic, finish: finishKey, className: 'art', title: product.name }),
  )
  const rows = [
    ['SKU', product.sku],
    ['Category', product.categoryName],
    ['Finish', fin.label],
    ['Material', product.material],
    ['Cartridge / Mechanism', product.cartridge],
    ['Warranty', product.warranty],
    ['Mounting Type', product.mounting],
    ['Dimensions', product.dimensions],
  ]
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>${esc(product.sku)} — Spec Sheet</title>
<style>
  *{box-sizing:border-box} body{margin:0;background:#F5F5F7;color:#111;font:14px/1.5 -apple-system,'Segoe UI',Helvetica,Arial,sans-serif}
  .page{max-width:820px;margin:32px auto;background:#fff;padding:48px;box-shadow:0 10px 40px -12px rgba(0,0,0,.2)}
  header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #111;padding-bottom:16px}
  .brand{font:600 22px Georgia,serif;letter-spacing:.14em} .tag{font-size:10px;letter-spacing:.3em;text-transform:uppercase;color:#666;margin-top:4px}
  .meta{font:12px ui-monospace,monospace;color:#555;text-align:right}
  .hero{display:grid;grid-template-columns:1fr 1fr;gap:32px;margin-top:32px;align-items:center}
  .art{width:100%;height:auto;background:#F5F5F7;border-radius:12px}
  h1{font:600 30px/1.1 Georgia,serif;margin:6px 0 12px} .price{font:600 20px ui-monospace,monospace}
  .cat{font:11px ui-monospace,monospace;letter-spacing:.24em;text-transform:uppercase;color:#777}
  table{width:100%;border-collapse:collapse;margin-top:32px} td{padding:11px 0;border-bottom:1px solid #e4e4e8;vertical-align:top}
  td:first-child{width:36%;color:#777;font-size:11px;letter-spacing:.16em;text-transform:uppercase}
  footer{margin-top:32px;font-size:12px;color:#666;display:flex;justify-content:space-between}
  @media print{body{background:#fff}.page{box-shadow:none;margin:0;max-width:none}}
</style></head><body><div class="page">
<header><div><div class="brand">AL-HARAMAIN</div><div class="tag">${esc(BRAND.tagline)}</div></div>
<div class="meta">TECHNICAL SPECIFICATION<br>${esc(product.sku)}</div></header>
<section class="hero"><div>${svg}</div><div>
<div class="cat">${esc(product.index)} · ${esc(product.categoryName)}</div><h1>${esc(product.name)}</h1>
<div class="price">${esc(formatPKR(priceFor(product, finishKey)))}</div>
<p style="color:#555;margin-top:12px">Verified ${esc(BRAND.short)} product. Prices exclude GST and delivery; confirm availability when requesting a quote.</p></div></section>
<table>${rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</table>
<footer><span>${esc(BRAND.name)}</span><span>${esc(QUOTE_EMAIL)}</span></footer>
</div></body></html>`

  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${product.sku}-spec-sheet.html`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
