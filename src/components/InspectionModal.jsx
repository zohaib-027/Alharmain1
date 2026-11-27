import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import ProductStage from './ProductStage.jsx'
import { finishesFor, priceFor } from '../data/products.js'
import { FINISHES } from '../data/finishes.js'
import { formatPKR } from '../utils/format.js'
import { downloadSpecSheet } from '../utils/specSheet.js'
import { BRAND } from '../config.js'

export default function InspectionModal({ product, onClose, onAdd }) {
  const [finish, setFinish] = useState(product.finish)
  const [angle, setAngle] = useState('front')
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  // Reset state if product changes
  useEffect(() => {
    setFinish(product.finish)
    setAngle('front')
    setQty(1)
    setAdded(false)
  }, [product])

  // Escape key & body scroll lock
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  useEffect(() => {
    if (!added) return
    const t = setTimeout(() => setAdded(false), 1800)
    return () => clearTimeout(t)
  }, [added])

  const price = priceFor(product, finish)
  const specs = [
    ['Material', product.material],
    ['Cartridge', product.cartridge],
    ['Warranty', product.warranty],
    ['Mounting Type', product.mounting],
    ['Dimensions', product.dimensions],
    ['Selected Finish', FINISHES[finish].label],
  ]

  const handleAddToQuote = () => {
    for (let i = 0; i < qty; i++) {
      onAdd(product, finish)
    }
    setAdded(true)
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#F5F5F7] md:flex-row"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      {/* Left / Top: Interactive 3D Stage */}
      <motion.section
        className="gallery-bg relative h-[44vh] min-h-[300px] shrink-0 md:h-full md:w-[58%]"
        initial={{ scale: 0.98, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.98, opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Mobile Floating Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-black/15 bg-white/90 text-obsidian shadow-sm backdrop-blur-md transition hover:bg-obsidian hover:text-white md:hidden"
          aria-label="Close inspection view"
        >
          ✕
        </button>

        <ProductStage product={product} finish={finish} angleKey={angle} onAngle={setAngle} />
      </motion.section>

      {/* Right / Bottom: Architectural Spec Sheet & Quote Builder */}
      <motion.aside
        className="relative -mt-4 flex min-h-0 flex-1 flex-col rounded-t-3xl border-t border-black/10 bg-white shadow-[0_-12px_40px_rgba(0,0,0,0.06)] md:mt-0 md:h-full md:w-[42%] md:flex-none md:rounded-none md:border-l md:border-t-0 md:shadow-none"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Sticky Top Header Bar (Desktop) */}
        <div className="hidden items-center justify-between border-b border-black/[0.06] bg-white/90 px-8 py-4 backdrop-blur-md md:flex lg:px-10">
          <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-black/45">
            <span>Product Dossier</span>
            <span>·</span>
            <span className="text-obsidian font-semibold">SKU {product.sku}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="group flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-obsidian transition hover:border-obsidian hover:bg-obsidian hover:text-white"
          >
            <span>Close</span>
            <span className="transition-transform duration-200 group-hover:rotate-90" aria-hidden="true">
              ✕
            </span>
          </button>
        </div>

        {/* Scrollable Product Details */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-8 pt-6 sm:px-8 md:px-10 md:pt-8">
          {/* Mobile Pull Indicator */}
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-black/15 md:hidden" />

          {/* Verified Brand Pill + Mobile SKU */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-brass/35 bg-brass/10 px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#7a5b1e]">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3 4 6v6c0 4.5 3.2 7.8 8 9 4.8-1.2 8-4.5 8-9V6l-8-3Z" />
                <path d="m8.5 12 2.5 2.5 4.5-5" />
              </svg>
              <span>{BRAND.short} · Certified</span>
            </div>

            <span className="font-mono text-[11px] tracking-wider text-black/45 md:hidden">
              SKU {product.sku}
            </span>
          </div>

          {/* Index & Category */}
          <p className="mt-5 font-mono text-[11px] font-semibold uppercase tracking-[0.26em] text-black/45">
            {product.index} · {product.categoryName}
          </p>

          {/* Product Title */}
          <h1 className="mt-2 font-display text-[26px] font-semibold leading-[1.08] tracking-[-0.015em] text-obsidian sm:text-[32px] lg:text-[38px]">
            {product.name}
          </h1>

          {/* Price Card */}
          <div className="mt-5 flex items-center justify-between rounded-2xl border border-black/[0.07] bg-[#F5F5F7]/75 px-4 py-3.5 sm:px-5">
            <div>
              <span className="block text-[9.5px] font-semibold uppercase tracking-[0.2em] text-black/45">
                Unit Price (PKR)
              </span>
              <motion.div
                key={price}
                initial={{ opacity: 0.35, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-0.5 font-mono text-[21px] font-bold tracking-tight text-obsidian sm:text-[24px]"
              >
                {formatPKR(price)}
              </motion.div>
            </div>
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-emerald-800">
              In Stock
            </span>
          </div>

          {/* Surface Finish Selector */}
          <div className="mt-7">
            <div className="flex items-baseline justify-between">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-black/50">
                Surface Finish
              </h3>
              <span className="text-[12px] font-semibold text-obsidian">
                {FINISHES[finish].label}
              </span>
            </div>

            <div
              className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
              role="radiogroup"
              aria-label="Finish"
            >
              {finishesFor(product).map((f) => {
                const on = finish === f.key
                return (
                  <button
                    key={f.key}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setFinish(f.key)}
                    className={`group relative flex flex-col items-center gap-2 rounded-2xl border p-3 transition-all duration-200 ${
                      on
                        ? 'border-obsidian bg-obsidian/[0.03] shadow-sm'
                        : 'border-black/10 bg-white hover:border-black/30'
                    }`}
                  >
                    {on && (
                      <span className="absolute right-2 top-2 grid h-4 w-4 place-items-center rounded-full bg-obsidian text-[9px] text-white">
                        ✓
                      </span>
                    )}
                    <span
                      className={`h-9 w-9 rounded-full shadow-inner transition-transform duration-200 group-hover:scale-105 ${
                        on ? 'ring-2 ring-obsidian ring-offset-2' : 'ring-1 ring-black/15'
                      }`}
                      style={{ background: f.swatch }}
                    />
                    <span className="text-center text-[11px] font-medium leading-tight text-obsidian">
                      {f.label}
                    </span>
                  </button>
                )
              })}
            </div>

            <p className="mt-2.5 text-[11.5px] text-black/50">
              {finish === product.finish
                ? '★ Standard factory finish included in base price.'
                : `Custom PVD finish adjustment: ${priceDelta(product, finish)} vs. base finish.`}
            </p>
          </div>

          {/* Technical Specifications Table */}
          <div className="mt-8">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-black/50">
              Technical Specifications
            </h3>
            <dl className="mt-3 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-black/10 bg-black/[0.08] sm:grid-cols-2">
              {specs.map(([k, v]) => (
                <div key={k} className="bg-white p-3.5 sm:p-4">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/45">
                    {k}
                  </dt>
                  <dd className="mt-1 text-[13px] font-medium leading-snug text-obsidian">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="border-t border-black/10 bg-white/95 px-5 py-4 backdrop-blur-md sm:px-8 md:px-10 md:py-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Quantity Stepper + Primary CTA */}
            <div className="flex flex-1 items-center gap-2.5">
              <div className="flex h-[50px] items-center rounded-full border border-black/15 bg-[#F5F5F7] px-1.5">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="grid h-9 w-9 place-items-center rounded-full text-sm font-semibold text-obsidian transition hover:bg-white"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-8 text-center font-mono text-[13px] font-semibold text-obsidian">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="grid h-9 w-9 place-items-center rounded-full text-sm font-semibold text-obsidian transition hover:bg-white"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToQuote}
                className={`flex h-[50px] flex-1 items-center justify-center gap-2 rounded-full px-5 text-[11.5px] font-bold uppercase tracking-[0.16em] text-white shadow-sm transition-all duration-200 active:scale-[0.99] ${
                  added ? 'bg-[#2f6f4a]' : 'bg-obsidian hover:bg-black/85'
                }`}
              >
                {added ? (
                  <>
                    <span>✓ Added ({qty}) to Quote</span>
                  </>
                ) : (
                  <>
                    <span>Add to Inquiry</span>
                  </>
                )}
              </button>
            </div>

            {/* Download Spec Sheet Button */}
            <button
              type="button"
              onClick={() => downloadSpecSheet(product, finish)}
              className="flex h-[50px] items-center justify-center gap-2 rounded-full border border-black/20 bg-white px-5 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-obsidian transition hover:border-obsidian hover:bg-black/[0.03]"
              title="Download printable technical specification sheet"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Spec Sheet</span>
            </button>
          </div>
        </div>
      </motion.aside>
    </motion.div>
  )
}

function priceDelta(product, finish) {
  const d = priceFor(product, finish) - priceFor(product, product.finish)
  return `${d >= 0 ? '+' : '−'}${formatPKR(Math.abs(d))}`
}