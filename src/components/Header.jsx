import { useState, useRef, useEffect } from 'react'
import { CATEGORIES } from '../data/products.js'
import { BRAND } from '../config.js'
import Logo from './Logo.jsx'

export default function Header({ category, onCategory, query, onQuery, cartCount, onOpenCart }) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const inputRef = useRef(null)
  const dropdownRef = useRef(null)

  // Separate "All Collection" from the remaining categories
  const allCategory = CATEGORIES.find((c) => c.key === 'all') || CATEGORIES[0]
  const subCategories = CATEGORIES.filter((c) => c.key !== allCategory?.key)
  const activeSubCategory = subCategories.find((c) => c.key === category)

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Keyboard shortcuts ("/" for search, "Escape" to close menus)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
        e.preventDefault()
        setSearchOpen(true)
        setTimeout(() => inputRef.current?.focus(), 50)
      } else if (e.key === 'Escape') {
        setSearchOpen(false)
        setDropdownOpen(false)
        setMobileMenuOpen(false)
        inputRef.current?.blur()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleSelectCategory = (key) => {
    onCategory(key)
    setDropdownOpen(false)
    setMobileMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-black/[0.08] bg-[#F5F5F7]/90 backdrop-blur-xl transition-all">
      {/* Subtle Top Architectural Strip */}
      <div className="hidden border-b border-black/[0.05] bg-obsidian px-5 py-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-white/80 sm:block md:px-10">
        <div className="mx-auto flex max-w-[1800px] items-center justify-between">
          <span>Architectural Sanitary &amp; Plumbing Solutions</span>
          <span className="text-white/55">10-Year Brass Warranty · Trade &amp; Project Inquiries</span>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="mx-auto flex h-[72px] max-w-[1800px] items-center justify-between gap-3 px-4 sm:px-6 md:px-10">
        {/* Left: Brand Logo + Wordmark */}
        <a
          href="/"
          className="group flex shrink-0 items-center gap-3 focus:outline-none"
          aria-label={BRAND.name}
        >
          <div className="transition-transform duration-300 group-hover:scale-105">
            <Logo />
          </div>
          <div className="leading-none">
            <span className="block font-display text-[15px] font-semibold tracking-[0.16em] text-obsidian sm:text-[18px]">
              AL-HARAMAIN
            </span>
            <span className="mt-1 block text-[8.5px] font-semibold uppercase tracking-[0.34em] text-black/45 sm:text-[9px]">
              Trading Co.
            </span>
          </div>
        </a>

        {/* Center: Desktop Navigation ("All Collection" + "Categories" Dropdown) */}
        <nav className="hidden items-center gap-2 md:flex" aria-label="Collections">
          {/* Primary Button: All Collection */}
          <button
            type="button"
            onClick={() => handleSelectCategory(allCategory.key)}
            className={`rounded-full px-5 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.14em] transition-all duration-200 ${
              category === allCategory.key
                ? 'bg-obsidian text-white shadow-sm'
                : 'border border-black/10 bg-white/70 text-obsidian/75 hover:border-black/25 hover:bg-white hover:text-obsidian'
            }`}
          >
            {allCategory.label}
          </button>

          {/* Dropdown Trigger: Categories */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-expanded={dropdownOpen}
              className={`flex items-center gap-2.5 rounded-full px-5 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.14em] transition-all duration-200 ${
                activeSubCategory
                  ? 'bg-obsidian text-white shadow-sm'
                  : 'border border-black/10 bg-white/70 text-obsidian/75 hover:border-black/25 hover:bg-white hover:text-obsidian'
              }`}
            >
              <span>{activeSubCategory ? activeSubCategory.label : 'Categories'}</span>
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`}
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {/* Dropdown Menu Panel */}
            {dropdownOpen && (
              <div className="absolute left-0 mt-2.5 w-64 origin-top-left rounded-2xl border border-black/10 bg-white/95 p-2 shadow-xl backdrop-blur-xl">
                <div className="px-3 py-1.5 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-black/40">
                  Browse by Department
                </div>
                <div className="mt-1 space-y-0.5">
                  {subCategories.map((c, idx) => {
                    const isSelected = category === c.key
                    return (
                      <button
                        key={c.key}
                        type="button"
                        onClick={() => handleSelectCategory(c.key)}
                        className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-[12px] font-medium tracking-[0.06em] transition-all ${
                          isSelected
                            ? 'bg-obsidian text-white'
                            : 'text-obsidian/80 hover:bg-black/[0.05] hover:text-obsidian'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={`font-mono text-[10px] ${
                              isSelected ? 'text-white/60' : 'text-black/35'
                            }`}
                          >
                            0{idx + 1}
                          </span>
                          <span>{c.label}</span>
                        </span>
                        {isSelected && (
                          <span className="h-1.5 w-1.5 rounded-full bg-brass" />
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Right: Search + Quote Cart + Mobile Hamburger */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {/* Desktop Expandable Search Pill */}
          <div
            className={`hidden h-10 items-center overflow-hidden rounded-full border transition-all duration-300 sm:flex ${
              searchOpen || query
                ? 'w-52 border-black/25 bg-white shadow-sm lg:w-64'
                : 'w-40 border-black/10 bg-white/75 hover:border-black/25 hover:bg-white lg:w-48'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setSearchOpen(true)
                setTimeout(() => inputRef.current?.focus(), 50)
              }}
              className="grid h-10 w-9 shrink-0 place-items-center text-obsidian/70 hover:text-obsidian"
              aria-label="Search products"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </button>

            <input
              ref={inputRef}
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => !query && setSearchOpen(false)}
              placeholder="Search items..."
              className="w-full bg-transparent pr-2 text-[12.5px] text-obsidian outline-none placeholder:text-black/40"
            />

            {query ? (
              <button
                type="button"
                onClick={() => {
                  onQuery('')
                  inputRef.current?.focus()
                }}
                className="mr-2 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-black/10 text-[10px] text-obsidian hover:bg-black/20"
                aria-label="Clear search"
              >
                ✕
              </button>
            ) : (
              <kbd className="mr-2.5 hidden rounded border border-black/10 bg-black/[0.03] px-1.5 py-0.5 font-sans text-[10px] text-black/40 lg:inline-block">
                /
              </kbd>
            )}
          </div>

          {/* Quote Cart Button */}
          <button
            type="button"
            onClick={onOpenCart}
            className="group relative flex h-10 items-center gap-2 rounded-full bg-obsidian px-3.5 text-white shadow-sm transition-all duration-200 hover:bg-black/85 active:scale-[0.98] sm:px-4"
            aria-label={`Open quote cart (${cartCount} items)`}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 7h12l-1 13H7L6 7Z" />
              <path d="M9 7a3 3 0 0 1 6 0" />
            </svg>
            <span className="hidden text-[11px] font-semibold uppercase tracking-[0.14em] sm:inline">
              Quote
            </span>
            <span
              className={`grid h-5 min-w-[20px] place-items-center rounded-full px-1.5 text-[10.5px] font-bold ${
                cartCount > 0 ? 'bg-brass text-white' : 'bg-white/15 text-white/85'
              }`}
            >
              {cartCount}
            </span>
          </button>

          {/* Mobile Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="grid h-10 w-10 place-items-center rounded-full border border-black/15 bg-white text-obsidian transition hover:bg-black/5 md:hidden"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-black/10 bg-white/95 px-4 pb-5 pt-4 backdrop-blur-xl md:hidden">
          {/* Mobile Search Input */}
          <div className="mb-4 flex h-10 items-center rounded-full border border-black/15 bg-[#F5F5F7] px-3.5">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-black/45">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              placeholder="Search products or SKU..."
              className="w-full bg-transparent px-2.5 text-[13px] text-obsidian outline-none placeholder:text-black/40"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQuery('')}
                className="text-xs text-black/50 hover:text-obsidian"
              >
                ✕
              </button>
            )}
          </div>

          {/* All Collection Full-Width Pill */}
          <button
            type="button"
            onClick={() => handleSelectCategory(allCategory.key)}
            className={`mb-3 flex w-full items-center justify-between rounded-xl px-4 py-3 text-[12px] font-semibold uppercase tracking-[0.14em] transition ${
              category === allCategory.key
                ? 'bg-obsidian text-white'
                : 'border border-black/10 bg-[#F5F5F7] text-obsidian'
            }`}
          >
            <span>{allCategory.label}</span>
            <span className="text-[10px] opacity-60">25 Items</span>
          </button>

          {/* Categorized List */}
          <div className="px-1 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-black/40">
            Categories
          </div>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {subCategories.map((c, idx) => {
              const isSelected = category === c.key
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => handleSelectCategory(c.key)}
                  className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-left text-[12.5px] font-medium transition ${
                    isSelected
                      ? 'bg-obsidian text-white'
                      : 'bg-[#F5F5F7]/70 text-obsidian/80 hover:bg-black/5'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className={`font-mono text-[10px] ${isSelected ? 'text-white/60' : 'text-black/35'}`}>
                      0{idx + 1}
                    </span>
                    <span>{c.label}</span>
                  </span>
                  {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-brass" />}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </header>
  )
}