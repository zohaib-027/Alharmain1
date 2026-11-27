import { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue } from 'framer-motion'
import ProductSVG from './ProductSVG.jsx'
import ProductPhoto from './ProductPhoto.jsx'

export const ANGLES = [
  { key: 'front', short: 'Front', label: 'Front Elevation', rx: 0, ry: 0, zoom: 1, origin: '50% 50%' },
  { key: 'left', short: '3/4 Left', label: '3/4 Left Angle', rx: -8, ry: -26, zoom: 1.04, origin: '50% 50%' },
  { key: 'right', short: '3/4 Right', label: '3/4 Right Angle', rx: -10, ry: 26, zoom: 1.04, origin: '50% 50%' },
  { key: 'macro', short: 'Macro', label: 'Finish Macro', rx: -4, ry: 12, zoom: 2.15, origin: '50% 36%' },
]

// Tight, high-density extrusion so edges look like solid machined metal/ceramic (never sliced)
const LAYERS = 7
const DEPTH = 1.8

export default function ProductStage({ product, finish, angleKey, onAngle }) {
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const zoom = useMotionValue(1)
  const [origin, setOrigin] = useState('50% 50%')
  const [dragging, setDragging] = useState(false)
  const [showPhoto, setShowPhoto] = useState(false)
  const [sweeping, setSweeping] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(1)
  const last = useRef({ x: 0, y: 0 })
  const sweepAnim = useRef(null)

  useEffect(() => {
    setShowPhoto(false)
    setZoomLevel(1)
  }, [product?.id])

  // Smooth spring transition to selected camera preset
  useEffect(() => {
    const a = ANGLES.find((x) => x.key === angleKey)
    if (!a) return
    sweepAnim.current?.stop()
    setSweeping(false)
    setOrigin(a.origin)
    setZoomLevel(a.zoom)
    const t = { type: 'spring', stiffness: 140, damping: 22 }
    animate(rx, a.rx, t)
    animate(ry, a.ry, t)
    animate(zoom, a.zoom, t)
  }, [angleKey, rx, ry, zoom])

  const down = (e) => {
    if (showPhoto) return
    sweepAnim.current?.stop()
    setSweeping(false)
    setDragging(true)
    last.current = { x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const move = (e) => {
    if (!dragging || showPhoto) return
    const dx = e.clientX - last.current.x
    const dy = e.clientY - last.current.y
    last.current = { x: e.clientX, y: e.clientY }

    // Clamp yaw (-34° to +34°) and pitch (-28° to +28°) so the 3D fixture never turns edge-on/flat
    const nextRy = Math.max(-34, Math.min(34, ry.get() + dx * 0.35))
    const nextRx = Math.max(-28, Math.min(28, rx.get() - dy * 0.28))
    ry.set(nextRy)
    rx.set(nextRx)
    onAngle(null)
  }

  const up = () => setDragging(false)

  // Smooth architectural gallery pan (sweeps left-to-right in 3D space without turning edge-on)
  const startGallerySweep = () => {
    sweepAnim.current?.stop()
    setSweeping(true)
    onAngle(null)
    setOrigin('50% 50%')
    setZoomLevel(1.04)
    animate(zoom, 1.04, { duration: 0.35 })
    animate(rx, -8, { duration: 0.4 })

    sweepAnim.current = animate(ry, [ry.get(), -28, 28, 0], {
      duration: 4.2,
      ease: 'easeInOut',
      onComplete: () => {
        setSweeping(false)
        onAngle('front')
      },
    })
  }

  const adjustZoom = (delta) => {
    sweepAnim.current?.stop()
    setSweeping(false)
    onAngle(null)
    const next = Math.max(0.85, Math.min(2.3, Number((zoomLevel + delta).toFixed(2))))
    setZoomLevel(next)
    animate(zoom, next, { type: 'spring', stiffness: 180, damping: 24 })
  }

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-b from-[#F9F9FB] via-[#F3F3F6] to-[#EAEAEF]">
      {/* Subtle Architectural Blueprint Grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(0,0,0,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.035) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
        aria-hidden="true"
      />

      {/* Top Floating HUD Bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-4 pt-4 pr-16 sm:px-6 sm:pt-5 md:pr-6">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white/85 px-3.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-black/60 shadow-2xs backdrop-blur-md">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              sweeping ? 'animate-ping bg-brass' : 'bg-obsidian/70'
            }`}
          />
          <span>{showPhoto ? 'Studio Photography' : 'Drag to Tilt 3D · Double-Click Reset'}</span>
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
            3D Studio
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
        style={{ perspective: '1300px', touchAction: 'none' }}
      >
        {/* Overhead Studio Key Light */}
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(255,255,255,0.98)_0%,rgba(245,245,247,0)_66%)]"
          aria-hidden="true"
        />

        {/* Architectural Showroom Pedestal & Contact Shadow */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[32%] bg-gradient-to-t from-black/[0.05] to-transparent" />
        <div className="pointer-events-none absolute bottom-[11%] left-1/2 h-11 w-[58%] max-w-[350px] -translate-x-1/2 rounded-[50%] border border-black/[0.07] bg-gradient-to-b from-white/80 to-white/30 shadow-[0_20px_40px_rgba(0,0,0,0.14)] backdrop-blur-[2px]" />
        <div className="pointer-events-none absolute bottom-[12.5%] left-1/2 h-5 w-[38%] max-w-[230px] -translate-x-1/2 rounded-[50%] bg-black/25 blur-xl" />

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
          <div className="absolute inset-0 grid place-items-center pt-5 sm:pt-3">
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
              {Array.from({ length: LAYERS }).map((_, i) => {
                const z = (i - (LAYERS - 1) / 2) * DEPTH
                const isFront = i === LAYERS - 1
                const ratio = i / (LAYERS - 1)
                return (
                  <div
                    key={i}
                    className="absolute inset-0"
                    style={{
                      transform: `translateZ(${z}px)`,
                      filter: isFront
                        ? 'drop-shadow(0 18px 24px rgba(0,0,0,0.14))'
                        : `brightness(${0.86 + ratio * 0.12})`,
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

      {/* Bottom Responsive Camera & Zoom Dock */}
      <div className="z-20 border-t border-black/[0.08] bg-white/85 px-3 py-2.5 backdrop-blur-xl sm:px-6 sm:py-3.5">
        <div className="no-scrollbar flex items-center justify-between gap-2 overflow-x-auto">
          {/* Camera Angle Presets */}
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

          {/* Right Controls: Zoom Stepper + Gallery Sweep */}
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
                startGallerySweep()
              }}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold tracking-wide transition-all duration-200 sm:py-2 sm:text-[11.5px] ${
                sweeping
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
                className={sweeping ? 'animate-spin' : ''}
              >
                <path d="M21 12a9 9 0 1 1-3-6.7" />
                <path d="M21 4v5h-5" />
              </svg>
              <span>3D Sweep</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}