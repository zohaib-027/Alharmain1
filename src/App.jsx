import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import Header from './components/Header.jsx'
import ShowcaseRail from './components/ShowcaseRail.jsx'
import HUD from './components/HUD.jsx'
import InspectionModal from './components/InspectionModal.jsx'
import QuoteDrawer from './components/QuoteDrawer.jsx'
import Logo from './components/Logo.jsx'
import { CATEGORIES, PRODUCTS } from './data/products.js'
import { BRAND, QUOTE_EMAIL, WHATSAPP_NUMBER } from './config.js'

const STORE_KEY = 'aht-quote-cart-v1'

const loadCart = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

export default function App() {
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [hovered, setHovered] = useState(null)
  const [active, setActive] = useState(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [cart, setCart] = useState(loadCart)

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(cart))
    } catch {
      /* storage unavailable */
    }
  }, [cart])

  const handleCategoryChange = useCallback((nextCategory) => {
    setCategory(nextCategory)
    setHovered(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return PRODUCTS.filter((p) => {
      if (category !== 'all' && p.category !== category) return false
      if (!q) return true
      return [p.name, p.categoryName, p.sku, p.index, p.material].some((s) =>
        s.toLowerCase().includes(q),
      )
    })
  }, [category, query])

  const addToCart = useCallback((product, finish) => {
    const key = `${product.id}-${finish}`
    setCart((c) => {
      const hit = c.find((i) => i.key === key)
      if (hit) return c.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i))
      return [...c, { key, id: product.id, finish, qty: 1 }]
    })
  }, [])

  const setQty = useCallback((key, qty) => {
    setCart((c) =>
      qty < 1
        ? c.filter((i) => i.key !== key)
        : c.map((i) => (i.key === key ? { ...i, qty: Math.min(qty, 999) } : i)),
    )
  }, [])

  const remove = useCallback((key) => setCart((c) => c.filter((i) => i.key !== key)), [])
  const clear = useCallback(() => setCart([]), [])

  const cartCount = cart.reduce((s, i) => s + i.qty, 0)

  const open = (p) => {
    setHovered(null)
    setActive(p)
  }

  return (
    <div className="gallery-bg flex min-h-screen flex-col overflow-x-hidden bg-[#F5F5F7] text-obsidian">
      <Header
        category={category}
        onCategory={handleCategoryChange}
        query={query}
        onQuery={setQuery}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      {/* Scrollable Showcase Area */}
      <main className="relative flex-1">
        <ShowcaseRail
          products={visible}
          onOpen={open}
          hovered={hovered}
          onHover={setHovered}
          onSelectCategory={handleCategoryChange}
        />
        <HUD product={hovered} />
      </main>

      {/* Luxury Architectural Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#111113] text-white">
        <div className="mx-auto max-w-[1800px] px-5 pt-14 pb-24 sm:px-8 md:px-10 md:pt-16">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
            {/* Column 1: Brand Identity */}
            <div className="lg:col-span-4">
              <Logo dark={false} withWordmark />
              <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-white/60">
                {BRAND.tagline}. Engineered PVD brassware, grade-A vitreous china, and commercial sanitary systems crafted for modern architecture.
              </p>
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-brass/30 bg-brass/10 px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#DEC078]">
                <span className="h-1.5 w-1.5 rounded-full bg-brass" />
                <span>10-Year Replacement Warranty</span>
              </div>
            </div>

            {/* Column 2: Collections */}
            <div className="lg:col-span-3">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-white/40">
                Collections
              </h3>
              <ul className="mt-4 space-y-2.5">
                {CATEGORIES.map((c) => (
                  <li key={c.key}>
                    <button
                      type="button"
                      onClick={() => handleCategoryChange(c.key)}
                      className={`text-[13px] transition ${
                        category === c.key
                          ? 'font-semibold text-[#DEC078]'
                          : 'text-white/65 hover:text-white'
                      }`}
                    >
                      {c.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Trade & Quote Desk */}
            <div className="lg:col-span-3">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-white/40">
                Trade &amp; Inquiries
              </h3>
              <ul className="mt-4 space-y-3 text-[13px]">
                <li>
                  <button
                    type="button"
                    onClick={() => setCartOpen(true)}
                    className="inline-flex items-center gap-2 text-white/75 transition hover:text-[#DEC078]"
                  >
                    <span>Open Quote Cart</span>
                    {cartCount > 0 && (
                      <span className="rounded-full bg-brass px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                        {cartCount}
                      </span>
                    )}
                  </button>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-white/65 transition hover:text-white"
                  >
                    WhatsApp Sales Desk ↗
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${QUOTE_EMAIL}`}
                    className="text-white/65 transition hover:text-white"
                  >
                    {QUOTE_EMAIL}
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 4: Showroom & Supply */}
            <div className="lg:col-span-2">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-white/40">
                Showroom
              </h3>
              <p className="mt-4 text-[13px] leading-relaxed text-white/65">
                Sanitary &amp; Plumbing Flagship Gallery, Pakistan
              </p>
              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-white/45">
                Mon – Sat · 10:00 AM – 8:00 PM
              </p>
            </div>
          </div>

          {/* Bottom Copyright Strip */}
          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-[11.5px] text-white/45 sm:flex-row">
            <p>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.2em]">
              Architectural Sanitary &amp; Plumbing
            </p>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {active && (
          <InspectionModal
            key={active.id}
            product={active}
            onClose={() => setActive(null)}
            onAdd={(p, f) => addToCart(p, f)}
          />
        )}
      </AnimatePresence>

      <QuoteDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onQty={setQty}
        onRemove={remove}
        onClear={clear}
      />
    </div>
  )
}