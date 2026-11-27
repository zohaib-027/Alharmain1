import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import ProductSVG from './ProductSVG.jsx'
import { formatPKR } from '../utils/format.js'
import { CATEGORIES, priceFor } from '../data/products.js'

const ITEM_W = 196
const GAP = 38

export default function ShowcaseRail({ products, onOpen, hovered, onHover, onSelectCategory }) {
  // Check if user is viewing "All Collection" or a single filtered category
  const isAllView = useMemo(() => {
    const uniqueCats = new Set(products.map((p) => p.category))
    return uniqueCats.size > 1
  }, [products])

  // Group products directly into separate department rails
  const categorySections = useMemo(() => {
    if (!isAllView) {
      return [
        {
          key: products[0]?.category || 'filtered',
          label: products[0]?.categoryName || 'Selected Collection',
          items: products,
        },
      ]
    }

    return CATEGORIES.filter((c) => c.key !== 'all')
      .map((cat) => ({
        ...cat,
        items: products.filter((p) => p.category === cat.key),
      }))
      .filter((sec) => sec.items.length > 0)
  }, [products, isAllView])

  if (products.length === 0) {
    return (
      <div className="grid min-h-[65vh] w-full place-items-center px-6 text-center">
        <div className="max-w-md rounded-3xl border border-black/10 bg-white/80 p-8 shadow-sm backdrop-blur-md">
          <p className="font-display text-2xl font-semibold text-obsidian sm:text-3xl">
            No pieces match
          </p>
          <p className="mt-2 text-sm text-black/55">
            Try clearing your search filter or switching to another department.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full divide-y divide-black/[0.08] pb-28 sm:pb-36">
      {categorySections.map((sec, idx) => (
        <RailSection
          key={sec.key}
          eyebrow={isAllView ? `0${idx + 1} · Department Rail` : 'Focused Collection'}
          title={sec.label}
          subtitle={`${sec.items.length} architectural pieces · Hover to tilt · Click to inspect 3D`}
          products={sec.items}
          onOpen={onOpen}
          hovered={hovered}
          onHover={onHover}
          onViewAll={
            isAllView && onSelectCategory ? () => onSelectCategory(sec.key) : undefined
          }
        />
      ))}
    </div>
  )
}

function RailSection({
  eyebrow,
  title,
  subtitle,
  products,
  onOpen,
  hovered,
  onHover,
  onViewAll,
}) {
  const scroller = useRef(null)
  const target = useRef(0)
  const raf = useRef(0)
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: 0 })
  const [progress, setProgress] = useState(0)
  const [edges, setEdges] = useState({ start: true, end: false })

  const clamp = (v) => {
    const el = scroller.current
    if (!el) return 0
    return Math.max(0, Math.min(v, el.scrollWidth - el.clientWidth))
  }

  const updateMeta = useCallback(() => {
    const el = scroller.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setProgress(max > 0 ? el.scrollLeft / max : 1)
    setEdges({ start: el.scrollLeft < 6, end: max <= 4 || el.scrollLeft > max - 6 })
  }, [])

  const tick = useCallback(() => {
    const el = scroller.current
    if (!el) return
    const diff = target.current - el.scrollLeft
    if (Math.abs(diff) < 0.5) {
      el.scrollLeft = target.current
      raf.current = 0
      updateMeta()
      return
    }
    el.scrollLeft += diff * 0.15
    updateMeta()
    raf.current = requestAnimationFrame(tick)
  }, [updateMeta])

  const glideTo = useCallback(
    (v) => {
      target.current = clamp(v)
      if (!raf.current) raf.current = requestAnimationFrame(tick)
    },
    [tick],
  )

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const onWheel = (e) => {
      const horizontalIntent = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey
      if (!horizontalIntent) return
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      e.preventDefault()
      if (!raf.current) target.current = el.scrollLeft
      glideTo(target.current + d * 1.15)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [glideTo])

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    el.scrollLeft = 0
    target.current = 0
    updateMeta()
  }, [products, updateMeta])

  useEffect(() => {
    const onResize = () => updateMeta()
    window.addEventListener('resize', onResize)
    updateMeta()
    return () => {
      window.removeEventListener('resize', onResize)
      cancelAnimationFrame(raf.current)
    }
  }, [updateMeta])

  const step = (dir) => {
    const el = scroller.current
    if (!el) return
    if (!raf.current) target.current = el.scrollLeft
    glideTo(target.current + dir * (ITEM_W + GAP) * 2)
  }

  const onPointerDown = (e) => {
    if (e.pointerType === 'touch') return
    const el = scroller.current
    drag.current = { active: true, startX: e.clientX, startScroll: el.scrollLeft, moved: 0 }
    cancelAnimationFrame(raf.current)
    raf.current = 0
  }

  const onPointerMove = (e) => {
    const d = drag.current
    if (!d.active) return
    const dx = e.clientX - d.startX
    d.moved = Math.max(d.moved, Math.abs(dx))
    const el = scroller.current
    el.scrollLeft = d.startScroll - dx
    target.current = el.scrollLeft
    updateMeta()
  }

  const endDrag = () => {
    drag.current.active = false
  }

  const handleOpen = (p) => {
    if (drag.current.moved > 6) return
    onOpen(p)
  }

  return (
    <section className="relative w-full py-8 sm:py-12">
      {/* Category Rail Header */}
      <div className="mx-auto flex max-w-[1800px] flex-wrap items-end justify-between gap-4 px-5 sm:px-8 md:px-10">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.24em] text-black/45">
            <span className="h-1.5 w-1.5 rounded-full bg-brass" />
            <span>{eyebrow}</span>
          </div>
          <h2 className="mt-1.5 font-display text-[24px] font-semibold tracking-[-0.015em] text-obsidian sm:text-[32px]">
            {title}
          </h2>
          {subtitle && <p className="mt-1 text-[12.5px] text-black/55">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-3 sm:flex">
            <span className="font-mono text-[10.5px] font-semibold tracking-[0.2em] text-black/45">
              {String(products.length).padStart(2, '0')} PIECES
            </span>
            <div className="h-[2px] w-24 overflow-hidden rounded-full bg-black/10">
              <div
                className="h-full bg-obsidian transition-[width] duration-150"
                style={{ width: `${Math.max(15, progress * 100)}%` }}
              />
            </div>
          </div>

          {onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="rounded-full border border-black/15 bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-obsidian transition hover:border-obsidian hover:bg-obsidian hover:text-white"
            >
              Open Category →
            </button>
          )}
        </div>
      </div>

      {/* Horizontal 3D Railing */}
      <div className="relative mt-3 h-[340px] w-full sm:h-[390px] md:h-[420px]">
        <div
          ref={scroller}
          className="no-scrollbar relative h-full cursor-grab overflow-x-auto overflow-y-hidden active:cursor-grabbing"
          style={{ perspective: '1400px', perspectiveOrigin: '50% 42%' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          onScroll={() => !raf.current && updateMeta()}
        >
          <div
            className="relative flex h-full items-center"
            style={{
              width: 'max-content',
              minWidth: '100%',
              justifyContent: products.length <= 5 ? 'center' : 'flex-start',
              paddingInline: 'max(6vw, 48px)',
              gap: GAP,
            }}
          >
            {/* Architectural Brushed-Steel Railing Bar */}
            <div
              className="pointer-events-none absolute left-0 right-0"
              style={{ top: 'calc(50% - 148px)' }}
            >
              <div className="h-[8px] rounded-full bg-gradient-to-b from-[#ffffff] via-[#d6d6db] to-[#9a9aa0] shadow-[0_6px_14px_-4px_rgba(0,0,0,0.3)]" />
              <div className="mx-auto mt-[1px] h-px w-full bg-black/10" />
            </div>

            {products.map((p) => {
              const isHover = hovered?.id === p.id
              return (
                <RailItem
                  key={p.id}
                  product={p}
                  active={isHover}
                  dimmed={hovered && !isHover}
                  onEnter={() => onHover(p)}
                  onLeave={() => onHover(null)}
                  onClick={() => handleOpen(p)}
                />
              )
            })}
          </div>
        </div>

        {/* Left & Right Edge Fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#F5F5F7] to-transparent sm:w-20" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#F5F5F7] to-transparent sm:w-20" />

        <NavArrow side="left" disabled={edges.start} onClick={() => step(-1)} />
        <NavArrow side="right" disabled={edges.end} onClick={() => step(1)} />
      </div>
    </section>
  )
}

function RailItem({ product: p, active, dimmed, onEnter, onLeave, onClick }) {
  const ref = useRef(null)

  const move = (e) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.transform = `translateZ(64px) rotateY(${x * 26}deg) rotateX(${-y * 18}deg) scale(1.13)`
  }

  const reset = () => {
    if (ref.current) ref.current.style.transform = ''
  }

  return (
    <div className="relative shrink-0 select-none" style={{ width: ITEM_W }}>
      {/* Index Number Above Railing */}
      <div
        className="absolute left-1/2 -translate-x-1/2 font-mono text-[10.5px] font-semibold tracking-[0.25em] transition-all duration-300"
        style={{
          top: 'calc(50% - 178px)',
          opacity: active ? 1 : 0.5,
          transform: `translateX(-50%) translateY(${active ? -4 : 0}px)`,
        }}
      >
        {p.index}
      </div>

      {/* Hanger Wire & Pin */}
      <div
        className="absolute left-1/2 w-px bg-gradient-to-b from-black/40 to-black/5"
        style={{ top: 'calc(50% - 140px)', height: 22 }}
      />
      <div
        className="absolute left-1/2 h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-obsidian/75"
        style={{ top: 'calc(50% - 142px)' }}
      />

      {/* 3D Product Render */}
      <button
        ref={ref}
        type="button"
        onMouseEnter={onEnter}
        onMouseMove={move}
        onMouseLeave={() => {
          reset()
          onLeave()
        }}
        onFocus={onEnter}
        onBlur={onLeave}
        onClick={onClick}
        aria-label={`${p.name}, ${formatPKR(priceFor(p, p.finish))}. Open product`}
        className="rail-item relative block w-full touch-pan-x focus:outline-none"
        style={{
          height: 230,
          opacity: dimmed ? 0.6 : 1,
          transition: 'opacity .28s, transform .28s cubic-bezier(.2,.7,.2,1)',
        }}
      >
        <ProductSVG
          shape={p.shape}
          ceramic={p.ceramic}
          finish={p.finish}
          title={p.name}
          className="pointer-events-none h-full w-full drop-shadow-[0_16px_16px_rgba(0,0,0,0.12)]"
        />
      </button>

      {/* Floor Shadow */}
      <div
        className="pointer-events-none absolute left-1/2 h-3.5 -translate-x-1/2 rounded-[50%] bg-black/25 blur-md transition-all duration-300"
        style={{
          top: 'calc(50% + 112px)',
          width: active ? 110 : 140,
          opacity: active ? 0.52 : 0.26,
        }}
      />

      {/* Product Title & Price Below */}
      <div className="mt-4 text-center">
        <p className="truncate text-[12px] font-medium text-obsidian/85">{p.name}</p>
        <p className="mt-0.5 font-mono text-[11px] font-semibold text-black/50">
          {formatPKR(priceFor(p, p.finish))}
        </p>
      </div>
    </div>
  )
}

function NavArrow({ side, disabled, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={side === 'left' ? 'Scroll left' : 'Scroll right'}
      className={`absolute top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-black/15 bg-white/90 text-obsidian shadow-md backdrop-blur-md transition hover:bg-obsidian hover:text-white disabled:pointer-events-none disabled:opacity-0 sm:h-11 sm:w-11 ${
        side === 'left' ? 'left-3 sm:left-6' : 'right-3 sm:right-6'
      }`}
    >
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {side === 'left' ? <path d="m15 5-7 7 7 7" /> : <path d="m9 5 7 7-7 7" />}
      </svg>
    </button>
  )
}