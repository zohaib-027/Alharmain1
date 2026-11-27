import { useState, useEffect } from 'react'
import ProductSVG from './ProductSVG.jsx'

// Studio photograph with smooth shimmer loading, responsive framing, and automatic 3D SVG fallback.
export default function ProductPhoto({
  product,
  finish,
  className = '',
  fit = 'cover',
  showBadge = false,
}) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)

  // Reset image states whenever the product or photo URL changes
  useEffect(() => {
    setFailed(false)
    setLoaded(false)
  }, [product?.id, product?.photo])

  const useSvgFallback = failed || !product?.photo

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#FAFAFB] to-[#EFEFF2] select-none ${className}`}
    >
      {/* Subtle Studio Radial Spotlight */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.92)_0%,rgba(245,245,247,0)_72%)]"
        aria-hidden="true"
      />

      {useSvgFallback ? (
        <div className="relative z-10 flex h-full w-full items-center justify-center p-4 sm:p-6">
          <ProductSVG
            shape={product.shape}
            ceramic={product.ceramic}
            finish={finish}
            title={product.name}
            className="h-full w-full max-h-full max-w-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.08)] transition-transform duration-300"
          />
        </div>
      ) : (
        <>
          {/* Architectural Shimmer Skeleton while image loads */}
          {!loaded && (
            <div
              className="absolute inset-0 z-10 animate-pulse bg-gradient-to-r from-[#EFEFF2] via-[#F8F8FA] to-[#EFEFF2]"
              aria-hidden="true"
            />
          )}

          <img
            src={product.photo}
            alt={`${product.name} — studio photography`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`relative z-10 h-full w-full transition-all duration-500 ${
              fit === 'contain' ? 'object-contain p-4 sm:p-6' : 'object-cover'
            } ${loaded ? 'scale-100 opacity-100' : 'scale-[1.02] opacity-0'}`}
          />
        </>
      )}

      {/* Optional Subtle View Mode Badge */}
      {showBadge && (
        <span className="pointer-events-none absolute bottom-3 left-3 z-20 rounded-full border border-black/10 bg-white/85 px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-black/55 backdrop-blur-md">
          {useSvgFallback ? '3D Studio Render' : 'Studio Photo'}
        </span>
      )}
    </div>
  )
}