import { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue } from 'framer-motion'
import ProductSVG from './ProductSVG.jsx'
import ProductPhoto from './ProductPhoto.jsx'

export const ANGLES = [
  { key: 'front', short: 'Front', label: 'Front View', rx: 0, ry: 0, zoom: 1, origin: '50% 50%' },
  { key: 'side', short: '45° Side', label: 'Side Profile 45°', rx: 0, ry: -45, zoom: 1, origin: '50% 50%' },
  { key: 'iso', short: 'Isometric', label: '3/4 Isometric', rx: -20, ry: 36, zoom: 1.02, origin: '50% 50%' },
  { key: 'macro', short: 'Macro', label: 'Finish Macro', rx: -4, ry: 14, zoom: 2.25, origin: '50% 34%' },
]

const LAYERS = 9 // stacked slices give flat SVG art real depth when rotated
const DEPTH = 5 // px between slices

export default function ProductStage({ product, finish, angleKey, onAngle }) {
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const zoom = useMotionValue(1)
  const [origin, setOrigin] = useState('50% 50%')
  const [dragging, setDragging] = useState(false)
  const [showPhoto, setShowPhoto] = useState(false)
  const [spinning, setSpinning] = useState(false)
  const last = useRef({ x: 0, y: 0 })
  const spin = useRef(null)

  // Reset photo mode when switching products
  useEffect(() => {
    setShowPhoto(false)
  }, [product?.id])

  // Animate to the preset whenever the chosen angle changes
  useEffect(() => {
    const a = ANGLES.find((x) => x.key === angleKey)
    if (!a) return
    spin.current?.stop()
    setSpinning(false)
    setOrigin(a.origin)
    const t = { type: 'spring', stiffness: 130, damping: 22 }
    animate(rx, a.rx, t)
    animate(ry, a.ry, t)
    animate(zoom, a.zoom, t)
  }, [angleKey, rx, ry, zoom])

  const down = (e) => {
    if (showPhoto) return
    spin.current?.stop()
    setSpinning(false)
    setDragging(true)
    last.current = { x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const move = (e) => {
    if (!dragging || showPhoto) return
    const dx = e.clientX - last.current.x
    const dy = e.clientY - last.current.y
    last.current = { x: e.clientX, y: e.clientY }
    ry.set(ry.get() + dx * 0.6)
    rx.set(Math.max(-70, Math.min(70, rx.get() - dy * 0.45)))
    onAngle(null)
  }

  const up = () => setDragging(false)

  const spin360 = () => {
    spin.current?.stop()
    setSpinning(true)
    onAngle(null)
    animate(zoom, 1, { duration: 0.35 })
    setOrigin('50% 50%')
    spin.current = animate(ry, ry.get() + 360, {
      duration: 5,
      ease: 'linear',
      onComplete: () => setSpinning(false),
    })
  }

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-b from-[#F7F7F9] via-[#F2F2F5] to-[#E8E8EC]">
      {/* Top Floating HUD Bar: Interaction Hint + 3D/Photo Mode Switcher */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-4 pt-4 pr-16 sm:px-6 sm:pt-5 md:pr-6">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white/80 px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-black/55 backdrop-blur-md">
          <span className={`h-1.5 w-1.5 rounded-full ${spinning ? 'animate-ping bg-brass' : 'bg-obsidian/60'}`} />
          <span>{showPhoto ? 'Studio Photography' : 'Drag 360° · Double-click reset'}</span>
        </div>

        {/* Segmented 3D / Photo Switcher */}
        <div className="pointer-events-auto inline-flex rounded-full border border-black/10 bg-white/85 p-0.5 shadow-sm backdrop-blur-md">
          <button
            type="button"
            onClick={() => setShowPhoto(false)}
            className={`rounded-full px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] transition ${
              !showPhoto ? 'bg-obsidian text-white shadow-xs' : 'text-black/55 hover:text-obsidian'
            }`}
          >
            3D Model
          </button>
          <button
            type="button"
            onClick={() => setShowPhoto(true)}
            className={`rounded-full px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] transition ${
              showPhoto ? 'bg-obsidian text-white shadow-xs' : 'text-black/55 hover:text-obsidian'
            }`}
          >
            Photo
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div
        className={`relative min-h-0 flex-1 select-none overflow-hidden ${
          showPhoto ? 'cursor-default' : dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onDoubleClick={() => {
          setShowPhoto(false)
          onAngle('front')
        }}
        style={{ perspective: '1200px', touchAction: 'none' }}
      >
        {/* Radial Studio Overhead Key Light */}
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.95)_0%,rgba(245,245,247,0)_68%)]"
          aria-hidden="true"
        />

        {/* Architectural Studio Floor & Pedestal Ring */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-black/[0.06] to-transparent" />
        <div className="pointer-events-none absolute bottom-[12%] left-1/2 h-10 w-[56%] max-w-[340px] -translate-x-1/2 rounded-[50%] border border-black/[0.06] bg-white/40 shadow-[0_18px_36px_rgba(0,0,0,0.16)] backdrop-blur-[1px]" />
        <div className="pointer-events-none absolute bottom-[13%] left-1/2 h-6 w-[40%] max-w-[240px] -translate-x-1/2 rounded-[50%] bg-black/25 blur-xl" />

        {showPhoto ? (
          <div className="absolute inset-x-4 bottom-4 top-16 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-lg sm:inset-x-8 sm:bottom-6 sm:top-18">
            <ProductPhoto product={product} finish={finish} fit="contain" showBadge={false} className="h-full w-full" />
          </div>
        ) : (
          <div className="absolute inset-0 grid place-items-center pt-6 sm:pt-4">
            <motion.div
              style={{
                rotateX: rx,
                rotateY: ry,
                scale: zoom,
                transformStyle: 'preserve-3d',
                transformOrigin: origin,
              }}
              className="relative aspect-[200/240] h-[min(32vh,320px)] sm:h-[min(42vh,400px)] md:h-[min(60vh,540px)]"
            >
              {Array.from({ length: LAYERS }).map((_, i) => {
                const z = (i - (LAYERS - 1) / 2) * DEPTH
                const isFront = i === LAYERS - 1
                return (
                  <div
                    key={i}
                    className="absolute inset-0"
                    style={{
                      transform: `translateZ(${z}px)`,
                      filter: isFront ? undefined : `brightness(${0.58 + (i / LAYERS) * 0.34})`,
                    }}
                  >
                    <ProductSVG
                      shape={product.shape}
                      ceramic={product.ceramic}
                      finish={finish}
                      shadow={false}
                      title={isFront ? product.name : undefined}
                      className="h-full w-full"
                    />
                  </div>
                )
              })}
            </motion.div>
          </div>
        )}
      </div>

      {/* Bottom Responsive Angle & Spin Dock */}
      <div className="z-20 border-t border-black/[0.08] bg-white/80 px-3 py-2.5 backdrop-blur-xl sm:px-6 sm:py-3.5">
        <div className="no-scrollbar flex items-center justify-between gap-2 overflow-x-auto">
          {/* Angle Presets */}
          <div className="flex shrink-0 items-center gap-1.5">
            {ANGLES.map((a) => {
              const isActive = angleKey === a.key && !showPhoto
              return (
                <button
                  key={a.key}
                  type="button"
                  onClick={() => {
                    setShowPhoto(false)
                    onAngle(a.key)
                  }}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold tracking-wide transition-all duration-200 sm:px-3.5 sm:py-2 sm:text-[11.5px] ${
                    isActive
                      ? 'border-obsidian bg-obsidian text-white shadow-xs'
                      : 'border-black/10 bg-white/90 text-black/65 hover:border-black/30 hover:text-obsidian'
                  }`}
                >
                  <span className="sm:hidden">{a.short}</span>
                  <span className="hidden sm:inline">{a.label}</span>
                </button>
              )
            })}
          </div>

          {/* 360° Auto-Spin Trigger */}
          <button
            type="button"
            onClick={() => {
              setShowPhoto(false)
              spin360()
            }}
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold tracking-wide transition-all duration-200 sm:py-2 sm:text-[11.5px] ${
              spinning
                ? 'border-brass bg-brass text-white shadow-xs'
                : 'border-black/15 bg-white text-obsidian hover:border-obsidian'
            }`}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={spinning ? 'animate-spin' : ''}
            >
              <path d="M21 12a9 9 0 1 1-3-6.7" />
              <path d="M21 4v5h-5" />
            </svg>
            <span>360° Spin</span>
          </button>
        </div>
      </div>
    </div>
  )
}