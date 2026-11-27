import { useId } from 'react'

// Architectural monogram: a precision Roman arch ("A") housing a brushed-brass "H" crossbar.
export default function Logo({
  size,
  dark = true,
  withWordmark = false,
  className = '',
}) {
  const uid = useId()
  const brassGradId = `ah-brass-${uid}`
  const bgGradId = `ah-bg-${uid}`

  const strokeMain = dark ? '#F5F5F7' : '#111111'
  const innerBorder = dark ? 'rgba(255,255,255,0.14)' : 'rgba(17,17,17,0.12)'

  // Responsive default sizing (32px on mobile, 38px on sm+) unless explicit size is passed
  const dimensionClass = size ? '' : 'h-8 w-8 sm:h-[38px] sm:w-[38px]'

  return (
    <span className={`inline-flex shrink-0 items-center gap-3 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.12)] ${dimensionClass}`}
        aria-hidden="true"
      >
        <defs>
          {/* Obsidian / Gallery Surface Gradient */}
          <linearGradient id={bgGradId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            {dark ? (
              <>
                <stop offset="0%" stopColor="#1E1E22" />
                <stop offset="100%" stopColor="#0D0D0F" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#ECECEF" />
              </>
            )}
          </linearGradient>

          {/* Brushed Architectural Brass Gradient */}
          <linearGradient id={brassGradId} x1="20" y1="28" x2="44" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DEC078" />
            <stop offset="50%" stopColor="#B8923F" />
            <stop offset="100%" stopColor="#8E6C24" />
          </linearGradient>
        </defs>

        {/* Outer Architectural Tile */}
        <rect x="1" y="1" width="62" height="62" rx="14" fill={`url(#${bgGradId})`} />

        {/* Subtle Precision Inner Inset Frame */}
        <rect
          x="4.5"
          y="4.5"
          width="55"
          height="55"
          rx="10.5"
          stroke={innerBorder}
          strokeWidth="0.9"
        />

        {/* Outer "A" Architectural Arch */}
        <path
          d="M15 49V30.5C15 21.1112 22.6112 13.5 32 13.5C41.3888 13.5 49 21.1112 49 30.5V49"
          stroke={strokeMain}
          strokeWidth="3.2"
          strokeLinecap="square"
        />

        {/* Inner "H" Brushed Brass Pillars & Crossbar */}
        <path
          d="M24.5 49V31.5M39.5 49V31.5M24.5 40.5H39.5"
          stroke={`url(#${brassGradId})`}
          strokeWidth="3.2"
          strokeLinecap="square"
        />

        {/* Architectural Keystone Dot */}
        <circle cx="32" cy="22" r="1.6" fill={`url(#${brassGradId})`} />
      </svg>

      {withWordmark && (
        <span className="leading-none">
          <span
            className={`block font-display text-[15px] font-semibold tracking-[0.18em] sm:text-[18px] ${
              dark ? 'text-obsidian' : 'text-white'
            }`}
          >
            AL-HARAMAIN
          </span>
          <span
            className={`mt-1 block text-[8.5px] font-semibold uppercase tracking-[0.36em] sm:text-[9px] ${
              dark ? 'text-black/45' : 'text-white/55'
            }`}
          >
            Trading Co.
          </span>
        </span>
      )}
    </span>
  )
}