import { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from 'framer-motion'
import ProductSVG from './ProductSVG.jsx'
import ProductPhoto from './ProductPhoto.jsx'
import { FINISHES } from '../data/finishes.js'

export const ANGLES = [
  { key: 'front', short: '0° Front', label: '0° Front', rx: 0, ry: 0, zoom: 1, origin: '50% 50%' },
  { key: 'side', short: '90° Side', label: '90° Profile', rx: -6, ry: 90, zoom: 1.04, origin: '50% 50%' },
  { key: 'back', short: '180° Back', label: '180° Rear', rx: 0, ry: 180, zoom: 1, origin: '50% 50%' },
  { key: 'iso', short: '3/4 Iso', label: '3/4 Isometric', rx: -18, ry: 38, zoom: 1.05, origin: '50% 50%' },
  { key: 'macro', short: 'Macro', label: 'Finish Macro', rx: -5, ry: 18, zoom: 2.1, origin: '50% 35%' },
]

// 32 tightly-packed volumetric slices create a continuous solid 3D body at every 360° angle
const LAYERS = 32
const TOTAL_THICKNESS = 28 // px solid depth

export default function ProductStage({ product, finish, angleKey, onAngle }) {
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const zoom = useMotionValue(1)

  const [origin, setOrigin] = useState('50% 50%')
  const [dragging, setDragging] = useState(false)
  const [showPhoto, setShowPhoto] = useState(false)
  const [spinning, setSpinning] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(1)
  const [degDisplay, setDegDisplay] = useState(0)

  const last = useRef({ x: 0, y: 0 })
  const spin = useRef(null)

  // Live 0°–359° turntable angle readout
  useMotionValueEvent(ry, 'change', (latest) => {
    const normalized = (((Math.round(latest) % 360) + 360) % 360)
    setDegDisplay(normalized)
  })

  // Sync turntable floor ring rotation with product yaw
  const floorSpin = useTransform(ry, (v) => `rotateX(76deg) rotateZ(${-v}deg)`)

  useEffect(() => {
    setShowPhoto(false)
    setZoomLevel(1)
  }, [product?.id])

  useEffect(() => {
    const a = ANGLES.find((x) => x.key === angleKey)
    if (!a) return
    spin.current?.stop()
    setSpinning(false)
    setOrigin(a.origin)
    setZoomLevel(a.zoom)
    const t = { type: 'spring', stiffness: 125, damping: 22 }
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
    ry.set(ry.get() + dx * 0.65)
    rx.set(Math.max(-45, Math.min(45, rx.get() - dy * 0.38)))
    onAngle(null)
  }

  const up = () => setDragging(false)

  const start360Turntable = () => {
    spin.current?.stop()
    setSpinning(true)
    onAngle(null)
    setOrigin('50% 50%')
    setZoomLevel(1.03)
    animate(zoom, 1.03, { duration: 0.35 })
    animate(rx, -8, { duration: 0.45 })

    spin.current = animate(ry, ry.get() + 360, {
      duration: 6,
      ease: 'linear',
      onComplete: () => setSpinning(false),
    })
  }

  const adjustZoom = (delta) => {
    spin.current?.stop()
    setSweepingSafe(false)
    onAngle(null)
    const next = Math.max(0.85, Math.min(2.3, Number((zoomLevel + delta).toFixed(2))))
    setZoomLevel(next)
    animate(zoom, next, { type: 'spring', stiffness: 180, damping: 24 })
  }

  const setSweepingSafe = (val) => setSpinning(val)

  // Match core spine tone to selected PVD finish or ceramic
  const finishSwatch = FINISHES[finish]?.swatch || '#b8b8be'

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-b from-[#F9F9FB] via-[#F2F2F5] to-[#E6E6EB]">
      {/* Architectural Studio Grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.32]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.04) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
        aria-hidden="true"
      />

      {/* Top Floating HUD Bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-4 pt-4 pr-16 sm:px-6 sm:pt-5 md:pr-6">
        <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-black/[0.09] bg-white/90 px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-black/65 shadow-2xs backdrop-blur-md">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              spinning ? 'animate-ping bg-brass' : 'bg-obsidian'
            }`}
          />
          <span>{showPhoto ? 'Studio Photography' : `360° Turntable · ${String(degDisplay).padStart(3, '0')}°`}</span>
        </div>

        {/* Segmented 3D / Photo Switcher */}
        <div className="pointer-events-auto inline-flex rounded-full border border-black/10 bg-white/90 p-0.5 shadow-sm backdrop-blur-md">
          <button
            type="button"
            onClick={() => setShowPhoto(false)}
            className={`rounded-full px-3.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] transition ${
              !showPhoto ? 'bg-obsidian text-white shadow-xs' : 'text-black/55 hover:text-obsidian'
            }`}
          >
            360° 3D
          </button>
          <button
            type="button"
            onClick={() => setShowPhoto(true)}
            className={`rounded-full px-3.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] transition ${
              showPhoto ? 'bg-obsidian text-white shadow-xs' : 'text-black/55 hover:text-obsidian'
            }`}
          >
            Photo
          </button>
        </div>
      </div>

      {/* Main Interactive 360° Stage */}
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
        style={{ perspective: '1350px', touchAction: 'none' }}
      >
        {/* Studio Overhead Key Light */}
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(255,255,255,0.98)_0%,rgba(245,245,247,0)_66%)]"
          aria-hidden="true"
        />

        {/* Rotating Architectural Turntable Base & Calibration Ring */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-black/[0.06] to-transparent" />
        <div
          className="pointer-events-none absolute bottom-[3%] left-1/2 -translate-x-1/2"
          style={{ perspective: '900px' }}
        >
          <motion.div
            style={{ transform: floorSpin }}
            className="h-[250px] w-[250px] rounded-full border border-dashed border-black/20 bg-gradient-to-b from-white/75 to-white/25 shadow-[0_24px_48px_rgba(0,0,0,0.16)] sm:h-[310px] sm:w-[310px]"
          >
            <div className="absolute inset-3 rounded-full border border-black/10" />
            <div className="absolute left-1/2 top-0 h-2.5 w-0.5 -translate-x-1/2 bg-brass" />
            <div className="absolute bottom-0 left-1/2 h-2.5 w-0.5 -translate-x-1/2 bg-black/30" />
            <div className="absolute left-0 top-1/2 h-0.5 w-2.5 -translate-y-1/2 bg-black/30" />
            <div className="absolute right-0 top-1/2 h-0.5 w-2.5 -translate-y-1/2 bg-black/30" />
          </motion.div>
        </div>
        <div className="pointer-events-none absolute bottom-[12%] left-1/2 h-6 w-[38%] max-w-[230px] -translate-x-1/2 rounded-[50%] bg-black/25 blur-xl" />

        {showPhoto ? (
          <div className="absolute inset-x-4 bottom-4 top-16 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-lg sm:inset-x-8 sm:bottom-6 sm:top-18">
            <ProductPhoto
              product={product}
              finish={finish}
              fit="contain"
              showBadge={false}
              className="h-full w-full"
            />
          </div>
        ) : (
          <div className="absolute inset-0 grid place-items-center pt-4 sm:pt-2">
            <motion.div
              style={{
                rotateX: rx,
                rotateY: ry,
                scale: zoom,
                transformStyle: 'preserve-3d',
                transformOrigin: origin,
              }}
              className="relative aspect-[200/240] h-[min(33vh,320px)] sm:h-[min(43vh,410px)] md:h-[min(60vh,530px)]"
            >
              {/* Solid Cylindrical Metallic/Ceramic Core Spine (eliminates 90° paper-thin gap) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[12%] bottom-[12%] -translate-x-1/2 rounded-full opacity-90 shadow-inner"
                style={{
                  width: `${TOTAL_THICKNESS}px`,
                  background: finishSwatch,
                  transform: 'translateX(-50%) rotateY(90deg)',
                }}
              />

              {/* 32 High-Density Volumetric Extrusion Layers */}
              {Array.from({ length: LAYERS }).map((_, i) => {
                const ratio = i / (LAYERS - 1)
                const z = (ratio - 0.5) * TOTAL_THICKNESS
                const isFront = i === LAYERS - 1
                const isBack = i === 0

                // Realistic studio shading: bright front & rear faces, satin-shaded sides
                const edgeShade = 0.84 + Math.sin(ratio * Math.PI) * 0.14

                return (
                  <div
                    key={i}
                    className="absolute inset-0"
                    style={{
                      transform: `translateZ(${z}px)`,
                      filter:
                        isFront || isBack
                          ? 'drop-shadow(0 14px 20px rgba(0,0,0,0.12))'
                          : `brightness(${edgeShade.toFixed(3)})`,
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

      {/* Bottom Responsive Camera & 360° Turntable Dock */}
      <div className="z-20 border-t border-black/[0.08] bg-white/85 px-3 py-2.5 backdrop-blur-xl sm:px-6 sm:py-3.5">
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
                      : 'border-black/10 bg-white text-black/65 hover:border-black/30 hover:text-obsidian'
                  }`}
                >
                  <span className="sm:hidden">{a.short}</span>
                  <span className="hidden sm:inline">{a.label}</span>
                </button>
              )
            })}
          </div>

          {/* Right Controls: Zoom + 360° Turntable Spin */}
          <div className="flex shrink-0 items-center gap-2">
            {!showPhoto && (
              <div className="hidden items-center rounded-full border border-black/12 bg-white p-0.5 sm:flex">
                <button
                  type="button"
                  onClick={() => adjustZoom(-0.25)}
                  aria-label="Zoom out"
                  className="grid h-7 w-7 place-items-center rounded-full text-xs font-bold text-obsidian transition hover:bg-black/5"
                >
                  −
                </button>
                <span className="w-11 text-center font-mono text-[10.5px] font-semibold text-black/60">
                  {Math.round(zoomLevel * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => adjustZoom(0.25)}
                  aria-label="Zoom in"
                  className="grid h-7 w-7 place-items-center rounded-full text-xs font-bold text-obsidian transition hover:bg-black/5"
                >
                  +
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setShowPhoto(false)
                start360Turntable()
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
    </div>
  )
}