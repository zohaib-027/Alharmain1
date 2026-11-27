import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import ProductSVG from './ProductSVG.jsx'
import { PRODUCTS, priceFor } from '../data/products.js'
import { FINISHES } from '../data/finishes.js'
import { formatPKR } from '../utils/format.js'
import { BRAND, QUOTE_EMAIL, WHATSAPP_NUMBER } from '../config.js'

export default function QuoteDrawer({ open, onClose, items, onQty, onRemove, onClear }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('')
  const [copied, setCopied] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const [sending, setSending] = useState(false)
  const [emailStatus, setEmailStatus] = useState('idle') // 'idle' | 'success' | 'error'

  // Close on Escape key and lock background scroll while drawer is open
  useEffect(() => {
    if (!open) {
      setConfirmClear(false)
      setEmailStatus('idle')
      return
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [open, onClose])

  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(t)
  }, [copied])

  useEffect(() => {
    if (emailStatus === 'idle') return
    const t = setTimeout(() => setEmailStatus('idle'), 4500)
    return () => clearTimeout(t)
  }, [emailStatus])

  const lines = useMemo(
    () =>
      items
        .map((it) => {
          const product = PRODUCTS.find((p) => p.id === it.id)
          if (!product) return null
          const unit = priceFor(product, it.finish)
          return { ...it, product, unit, total: unit * it.qty }
        })
        .filter(Boolean),
    [items],
  )

  const totalUnits = lines.reduce((sum, l) => sum + l.qty, 0)
  const grand = lines.reduce((s, l) => s + l.total, 0)

  const itemsText = useMemo(
    () =>
      lines
        .map(
          (l, i) =>
            `${i + 1}. ${l.product.name} (${l.product.sku})\n   Finish: ${FINISHES[l.finish].label} · Qty: ${l.qty} × ${formatPKR(l.unit)} = ${formatPKR(l.total)}`,
        )
        .join('\n'),
    [lines],
  )

  const message = useMemo(() => {
    return (
      `Hello ${BRAND.short}, I would like a formal quotation for:\n\n${itemsText}\n\n` +
      `Estimated Total: ${formatPKR(grand)} (${totalUnits} ${totalUnits === 1 ? 'piece' : 'pieces'})\n` +
      (name ? `Name: ${name}\n` : '') +
      (phone ? `Phone: ${phone}\n` : '') +
      (city ? `City / Project: ${city}\n` : '') +
      `\nPlease confirm stock availability, delivery timeline, and final trade pricing.`
    )
  }, [itemsText, grand, totalUnits, name, phone, city])

  const whatsapp = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(message)
      setCopied(true)
    } catch {
      // Fallback ignored
    }
  }

  const sendDirectEmail = async () => {
    if (sending || lines.length === 0) return
    setSending(true)
    setEmailStatus('idle')

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${QUOTE_EMAIL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `New Quotation Request (${totalUnits} items) — ${BRAND.short}`,
          _template: 'table',
          _captcha: 'false',
          Customer_Name: name || 'Not provided',
          Phone_WhatsApp: phone || 'Not provided',
          City_or_Project: city || 'Not provided',
          Total_Units: `${totalUnits} ${totalUnits === 1 ? 'piece' : 'pieces'}`,
          Estimated_Total: formatPKR(grand),
          Requested_Items: itemsText,
        }),
      })

      const data = await res.json()
      if (res.ok && (data.success === 'true' || data.success === true)) {
        setEmailStatus('success')
      } else {
        setEmailStatus('error')
      }
    } catch {
      setEmailStatus('error')
    } finally {
      setSending(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Frosted Backdrop */}
          <motion.div
            className="fixed inset-0 z-[60] bg-obsidian/40 backdrop-blur-xs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
          />

          {/* Responsive Slide-Over Drawer */}
          <motion.aside
            className="fixed inset-y-0 right-0 z-[61] flex w-full max-w-full flex-col bg-white shadow-[-20px_0_60px_rgba(0,0,0,0.16)] sm:max-w-[480px]"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            role="dialog"
            aria-modal="true"
            aria-label="Quote cart"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-black/[0.08] bg-[#FAFAFB] px-5 py-4 sm:px-7 sm:py-5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-brass" />
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-black/45">
                    {BRAND.short} · Trade Desk
                  </span>
                </div>
                <h2 className="mt-1 font-display text-[22px] font-semibold leading-none text-obsidian sm:text-[26px]">
                  Project Inquiry
                </h2>
                <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-black/50">
                  {lines.length} {lines.length === 1 ? 'item' : 'items'} · {totalUnits} {totalUnits === 1 ? 'unit' : 'units'}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close quote cart"
                className="group grid h-10 w-10 place-items-center rounded-full border border-black/12 bg-white text-obsidian transition hover:border-obsidian hover:bg-obsidian hover:text-white"
              >
                <span className="transition-transform duration-200 group-hover:rotate-90">✕</span>
              </button>
            </div>

            {lines.length === 0 ? (
              /* Empty State */
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <div className="grid h-16 w-16 place-items-center rounded-2xl border border-black/10 bg-[#F5F5F7] text-obsidian/60">
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 7h12l-1 13H7L6 7Z" />
                    <path d="M9 7a3 3 0 0 1 6 0" />
                  </svg>
                </div>
                <h3 className="mt-5 font-display text-[22px] font-semibold text-obsidian">
                  Your inquiry list is empty
                </h3>
                <p className="mt-2 max-w-[280px] text-[13px] leading-relaxed text-black/55">
                  Select any fixture from the 3D rail, choose your preferred PVD finish, and add it here for an instant quote.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 rounded-full bg-obsidian px-6 py-3 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-black/85"
                >
                  Explore Collection
                </button>
              </div>
            ) : (
              <>
                {/* Scrollable Line Items */}
                <ul className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[#F5F5F7]/55 p-4 sm:p-6">
                  {lines.map((l) => {
                    const finObj = FINISHES[l.finish]
                    return (
                      <li
                        key={l.key}
                        className="group relative flex gap-3.5 rounded-2xl border border-black/[0.08] bg-white p-3.5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition hover:border-black/20 sm:gap-4 sm:p-4"
                      >
                        {/* Studio Thumbnail */}
                        <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-black/[0.06] bg-gradient-to-b from-[#FAFAFB] to-[#EFEFF2] p-1.5">
                          <ProductSVG
                            shape={l.product.shape}
                            ceramic={l.product.ceramic}
                            finish={l.finish}
                            className="h-full w-full"
                            shadow={false}
                          />
                        </div>

                        {/* Item Details */}
                        <div className="min-w-0 flex-1 pr-5">
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-black/40">
                            {l.product.sku}
                          </p>
                          <p className="mt-0.5 truncate text-[13.5px] font-semibold leading-snug text-obsidian sm:text-[14px]">
                            {l.product.name}
                          </p>

                          {/* Finish Pill */}
                          <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-[#F5F5F7] px-2.5 py-0.5">
                            <span
                              className="h-2.5 w-2.5 rounded-full ring-1 ring-black/15"
                              style={{ background: finObj?.swatch }}
                            />
                            <span className="text-[11px] font-medium text-obsidian/75">
                              {finObj?.label}
                            </span>
                          </div>

                          {/* Quantity Stepper & Line Total */}
                          <div className="mt-3 flex items-center justify-between gap-2">
                            <div className="flex h-8 items-center rounded-full border border-black/15 bg-[#F5F5F7] px-1">
                              <button
                                type="button"
                                className="grid h-6 w-6 place-items-center rounded-full text-xs font-bold text-obsidian transition hover:bg-white"
                                onClick={() => onQty(l.key, l.qty - 1)}
                                aria-label="Decrease quantity"
                              >
                                −
                              </button>
                              <span className="w-7 text-center font-mono text-[12px] font-semibold text-obsidian">
                                {l.qty}
                              </span>
                              <button
                                type="button"
                                className="grid h-6 w-6 place-items-center rounded-full text-xs font-bold text-obsidian transition hover:bg-white"
                                onClick={() => onQty(l.key, l.qty + 1)}
                                aria-label="Increase quantity"
                              >
                                +
                              </button>
                            </div>

                            <div className="text-right">
                              <span className="block font-mono text-[13px] font-bold text-obsidian">
                                {formatPKR(l.total)}
                              </span>
                              {l.qty > 1 && (
                                <span className="block font-mono text-[10px] text-black/40">
                                  {formatPKR(l.unit)} ea
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Remove Button */}
                        <button
                          type="button"
                          onClick={() => onRemove(l.key)}
                          aria-label={`Remove ${l.product.name}`}
                          className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full text-[11px] text-black/35 transition hover:bg-black/5 hover:text-obsidian"
                        >
                          ✕
                        </button>
                      </li>
                    )
                  })}
                </ul>

                {/* Sticky Footer: Client Details + Summary + Direct Dispatch */}
                <div className="border-t border-black/10 bg-white px-5 py-4 shadow-[0_-10px_30px_rgba(0,0,0,0.04)] sm:px-7 sm:py-5">
                  {/* Optional Client Info Grid */}
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="rounded-xl border border-black/12 bg-[#FAFAFB] px-3.5 py-2.5 text-[13px] text-obsidian outline-none transition placeholder:text-black/40 focus:border-obsidian focus:bg-white"
                    />
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone / WhatsApp"
                      inputMode="tel"
                      className="rounded-xl border border-black/12 bg-[#FAFAFB] px-3.5 py-2.5 text-[13px] text-obsidian outline-none transition placeholder:text-black/40 focus:border-obsidian focus:bg-white"
                    />
                    <input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City or Project Location (optional)"
                      className="col-span-2 rounded-xl border border-black/12 bg-[#FAFAFB] px-3.5 py-2 text-[12.5px] text-obsidian outline-none transition placeholder:text-black/40 focus:border-obsidian focus:bg-white"
                    />
                  </div>

                  {/* Estimated Total Row */}
                  <div className="mt-4 flex items-baseline justify-between border-t border-black/[0.07] pt-3.5">
                    <div>
                      <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-black/45">
                        Estimated Total (PKR)
                      </span>
                      <span className="text-[11px] text-black/45">
                        Final trade discount confirmed on reply
                      </span>
                    </div>
                    <span className="font-mono text-[20px] font-bold tracking-tight text-obsidian sm:text-[22px]">
                      {formatPKR(grand)}
                    </span>
                  </div>

                  {/* Live Email Feedback Banner */}
                  {emailStatus === 'success' && (
                    <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-center text-[12px] font-medium text-emerald-800">
                      ✓ Quotation sent directly to {BRAND.short}! We will reply shortly.
                    </div>
                  )}
                  {emailStatus === 'error' && (
                    <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-center text-[12px] font-medium text-red-700">
                      Could not send email right now. Please use WhatsApp or try again.
                    </div>
                  )}

                  {/* Primary Action Buttons: WhatsApp + Direct FormSubmit Email */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <a
                      href={whatsapp}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-2 rounded-full bg-[#1f9d55] px-4 py-3.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-white shadow-xs transition hover:brightness-105 active:scale-[0.99]"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                      </svg>
                      <span>WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={sendDirectEmail}
                      disabled={sending}
                      className="flex items-center justify-center gap-2 rounded-full bg-obsidian px-4 py-3.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-white shadow-xs transition hover:bg-black/85 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect width="20" height="16" x="2" y="4" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                      <span>
                        {sending
                          ? 'Sending...'
                          : emailStatus === 'success'
                            ? '✓ Sent!'
                            : 'Email Quote'}
                      </span>
                    </button>
                  </div>

                  {/* Secondary Utility Row: Copy Summary + Safe Clear All */}
                  <div className="mt-3 flex items-center justify-between text-[11.5px]">
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="font-medium text-black/55 transition hover:text-obsidian"
                    >
                      {copied ? '✓ Copied to clipboard' : 'Copy quote text'}
                    </button>

                    {confirmClear ? (
                      <div className="flex items-center gap-2">
                        <span className="text-black/45">Clear list?</span>
                        <button
                          type="button"
                          onClick={() => {
                            onClear()
                            setConfirmClear(false)
                          }}
                          className="font-semibold text-red-600 hover:underline"
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClear(false)}
                          className="text-black/55 hover:text-obsidian"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmClear(true)}
                        className="text-black/45 underline-offset-4 transition hover:text-obsidian hover:underline"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}