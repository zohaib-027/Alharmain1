import { AnimatePresence, motion } from 'framer-motion'
import { formatPKR } from '../utils/format.js'
import { priceFor } from '../data/products.js'
import { BRAND } from '../config.js'

// Sleek floating status bar that never blocks products
export default function HUD({ product }) {
  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-30 w-[min(94vw,680px)] -translate-x-1/2 sm:bottom-6">
      <div className="flex items-center justify-between gap-4 rounded-full border border-black/10 bg-white/90 px-5 py-3 shadow-[0_12px_32px_rgba(0,0,0,0.12)] backdrop-blur-xl sm:px-6">
        <AnimatePresence mode="wait" initial={false}>
          {product ? (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="flex min-w-0 flex-1 items-center justify-between gap-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="shrink-0 rounded-full bg-obsidian px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                  {product.index}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-[15px] font-semibold text-obsidian sm:text-[17px]">
                    {product.name}
                  </p>
                  <p className="truncate font-mono text-[10px] uppercase tracking-[0.18em] text-black/45">
                    {product.categoryName}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <span className="font-mono text-[14px] font-bold text-obsidian sm:text-[16px]">
                  {formatPKR(priceFor(product, product.finish))}
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-1 items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-brass" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-obsidian">
                  {BRAND.short}
                </span>
              </div>
              <span className="text-[11.5px] font-medium text-black/55">
                Hover a piece · click to inspect 3D
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}