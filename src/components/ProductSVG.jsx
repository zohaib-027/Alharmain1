import { useId } from 'react'
import { CERAMICS, FINISHES } from '../data/finishes.js'

/**
 * High-detail studio renders drawn in SVG. Every metal part is filled with a
 * gradient generated from the *selected finish*, so swapping the finish swatch
 * re-colours the whole product live. Ceramic / stone bodies use their own
 * palette (white, matte, black marble, terrazzo...).
 *
 * viewBox is 200 × 240, floor line ≈ y 218.
 */

// ---------- tiny helpers ----------
const rng = (seed) => {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

const Rain = ({ x0, x1, step = 9, y0, y1, o = 0.5 }) => {
  const lines = []
  for (let x = x0; x <= x1; x += step) {
    lines.push(
      <line
        key={x}
        x1={x}
        y1={y0}
        x2={x}
        y2={y1 + ((x * 7) % 14)}
        stroke="#8fc3e8"
        strokeOpacity={o}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="3 7"
      />,
    )
  }
  return <g>{lines}</g>
}

const Speckles = ({ seed, n, x, y, w, h, palette }) => {
  const r = rng(seed)
  const dots = []
  for (let i = 0; i < n; i++) {
    const cx = x + r() * w
    const cy = y + r() * h
    const rad = 0.8 + r() * 2.6
    dots.push(
      <circle
        key={i}
        cx={cx}
        cy={cy}
        r={rad}
        fill={palette[Math.floor(r() * palette.length)]}
        opacity={0.75}
      />,
    )
  }
  return <g>{dots}</g>
}

const Veins = ({ color = '#ffffff' }) => (
  <g fill="none" stroke={color} strokeLinecap="round">
    <path d="M40 100 Q70 112 84 128 T118 152 T150 170" strokeWidth="1.3" opacity=".6" />
    <path d="M60 96 Q82 106 92 122 T128 140" strokeWidth=".8" opacity=".45" />
    <path d="M120 92 Q132 112 124 128 T140 150" strokeWidth="1.1" opacity=".5" />
    <path d="M150 100 Q138 120 146 140" strokeWidth=".7" opacity=".4" />
    <path d="M84 140 Q92 168 90 200" strokeWidth="1.2" opacity=".5" />
    <path d="M112 142 Q104 176 112 208" strokeWidth=".8" opacity=".4" />
  </g>
)

// ---------- shape library ----------
const SHAPES = {
  /* ===== FAUCETS & MIXERS ===== */
  vesselTall: ({ M, V, E, mid, hi }) => (
    <g>
      <rect x="80" y="196" width="40" height="22" rx="3" fill={M} stroke={E} />
      <rect x="92" y="62" width="16" height="136" fill={M} stroke={E} />
      <path d="M100 68 Q100 38 130 38 L152 38" fill="none" stroke={E} strokeWidth="16" strokeLinecap="round" />
      <path d="M100 68 Q100 38 130 38 L152 38" fill="none" stroke={mid} strokeWidth="13" strokeLinecap="round" />
      <path d="M102 62 Q104 42 130 41 L150 41" fill="none" stroke={hi} strokeWidth="2.2" strokeLinecap="round" opacity=".7" />
      <rect x="144" y="40" width="16" height="12" rx="3" fill={V} stroke={E} />
      <rect x="108" y="100" width="28" height="8" rx="4" fill={V} stroke={E} />
    </g>
  ),
  wallConcealed: ({ M, V, E, hi }) => (
    <g>
      <rect x="22" y="48" width="156" height="156" rx="3" fill="#ececef" stroke="#d6d6db" />
      <g stroke="#d6d6db" strokeWidth="1">
        <path d="M22 100H178M22 152H178M74 48V204M126 48V204" />
      </g>
      <circle cx="58" cy="128" r="21" fill={M} stroke={E} />
      <circle cx="58" cy="128" r="12" fill={V} stroke={E} />
      <rect x="52" y="123" width="40" height="9" rx="4.5" fill={V} stroke={E} transform="rotate(-22 58 128)" />
      <rect x="76" y="136" width="10" height="26" fill={M} stroke={E} />
      <rect x="80" y="141" width="80" height="14" rx="6" fill={V} stroke={E} />
      <rect x="148" y="146" width="14" height="18" rx="3" fill={M} stroke={E} />
      <path d="M84 144 L156 144" stroke={hi} strokeWidth="2" opacity=".7" />
      <line x1="155" y1="166" x2="155" y2="198" stroke="#9ec9e6" strokeWidth="3" strokeLinecap="round" opacity=".55" />
    </g>
  ),
  sensorTap: ({ M, V, E, mid, hi }) => (
    <g>
      <rect x="86" y="152" width="28" height="62" rx="3" fill={M} stroke={E} />
      <rect x="82" y="146" width="36" height="9" rx="2" fill={V} stroke={E} />
      <path d="M100 148 L100 114 Q100 98 116 98 L136 98" fill="none" stroke={E} strokeWidth="15" strokeLinecap="round" />
      <path d="M100 148 L100 114 Q100 98 116 98 L136 98" fill="none" stroke={mid} strokeWidth="12" strokeLinecap="round" />
      <path d="M103 140 L103 115 Q103 101 116 101 L134 101" fill="none" stroke={hi} strokeWidth="2" strokeLinecap="round" opacity=".8" />
      <rect x="128" y="98" width="18" height="26" rx="5" fill={V} stroke={E} />
      <circle cx="137" cy="116" r="3.6" fill="#16181b" />
      <circle cx="137" cy="116" r="1.5" fill="#59d0ff" />
      <g fill="none" stroke="#59d0ff" strokeWidth="1.4" opacity=".55" strokeLinecap="round">
        <path d="M128 132 Q137 138 146 132" />
        <path d="M122 140 Q137 150 152 140" />
      </g>
    </g>
  ),
  waterfall: ({ M, V, E, hi, id }) => (
    <g>
      <rect x="82" y="200" width="36" height="16" rx="3" fill={M} stroke={E} />
      <rect x="92" y="112" width="16" height="90" fill={M} stroke={E} />
      <rect x="62" y="98" width="76" height="13" rx="3" fill={V} stroke={E} />
      <rect x="68" y="110" width="64" height="5" rx="2" fill={E} />
      <path d="M68 101 H132" stroke={hi} strokeWidth="1.8" opacity=".7" />
      <rect x="72" y="116" width="56" height="70" fill={`url(#${id}-w)`} />
      <rect x="108" y="152" width="30" height="9" rx="4.5" fill={V} stroke={E} />
    </g>
  ),
  minimalLever: ({ M, V, E, mid, hi }) => (
    <g>
      <rect x="85" y="206" width="30" height="9" rx="2" fill={V} stroke={E} />
      <rect x="93" y="96" width="14" height="112" rx="2" fill={M} stroke={E} />
      <rect x="93" y="88" width="14" height="10" rx="2" fill={V} stroke={E} />
      <path d="M104 98 L146 80" stroke={E} strokeWidth="10" strokeLinecap="round" />
      <path d="M104 98 L146 80" stroke={mid} strokeWidth="7.5" strokeLinecap="round" />
      <path d="M106 96 L142 80" stroke={hi} strokeWidth="1.6" strokeLinecap="round" opacity=".7" />
      <path d="M107 122 L138 122 L138 138" fill="none" stroke={E} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M107 122 L138 122 L138 138" fill="none" stroke={mid} strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),

  /* ===== CERAMIC BASINS ===== */
  flutedBowl: ({ C, CD, CE, M, E, id }) => (
    <g>
      <rect x="14" y="162" width="172" height="16" rx="2" fill="#cfcfd3" />
      <rect x="14" y="162" width="172" height="3" fill="#e4e4e8" />
      <clipPath id={`${id}-fb`}>
        <path d="M42 100 L158 100 L148 160 Q100 172 52 160 Z" />
      </clipPath>
      <path d="M42 100 L158 100 L148 160 Q100 172 52 160 Z" fill={C} stroke={CE} />
      <g clipPath={`url(#${id}-fb)`}>
        {Array.from({ length: 14 }).map((_, i) => (
          <g key={i}>
            <line x1={46 + i * 8.2} y1="100" x2={54 + i * 7.4} y2="172" stroke="#000" strokeOpacity=".09" strokeWidth="3.2" />
            <line x1={48.4 + i * 8.2} y1="100" x2={56.4 + i * 7.4} y2="172" stroke="#fff" strokeOpacity=".7" strokeWidth="1.4" />
          </g>
        ))}
      </g>
      <ellipse cx="100" cy="100" rx="58" ry="9" fill={C} stroke={CE} />
      <ellipse cx="100" cy="101" rx="50" ry="6" fill={CD} />
      <ellipse cx="100" cy="103" rx="6" ry="2" fill={M} stroke={E} />
    </g>
  ),
  rectVessel: ({ C, CD, CE, M, E }) => (
    <g>
      <rect x="14" y="170" width="172" height="14" rx="2" fill="#cfcfd3" />
      <rect x="14" y="170" width="172" height="3" fill="#e4e4e8" />
      <rect x="40" y="112" width="120" height="58" rx="3" fill={C} stroke={CE} />
      <polygon points="40,112 56,96 176,96 160,112" fill={C} stroke={CE} />
      <polygon points="160,112 176,96 176,154 160,170" fill={CD} stroke={CE} />
      <polygon points="50,110 62,101 166,101 154,110" fill={CD} opacity=".8" />
      <ellipse cx="108" cy="105" rx="6" ry="2" fill={M} stroke={E} />
    </g>
  ),
  marblePedestal: ({ C, CD, CE, M, V, E, fin, id }) => (
    <g>
      <rect x="68" y="206" width="64" height="10" rx="2" fill={C} stroke={CE} />
      <path d="M88 136 L112 136 L117 206 L83 206 Z" fill={C} stroke={CE} />
      <path d="M44 96 Q44 134 100 142 Q156 134 156 96 Z" fill={C} stroke={CE} />
      <clipPath id={`${id}-mp`}>
        <path d="M44 96 Q44 134 100 142 Q156 134 156 96 Z" />
        <path d="M88 136 L112 136 L117 206 L83 206 Z" />
      </clipPath>
      <g clipPath={`url(#${id}-mp)`}>
        <Veins />
      </g>
      <ellipse cx="100" cy="96" rx="56" ry="9" fill={C} stroke={fin.stops[2]} strokeWidth="2.2" />
      <ellipse cx="100" cy="97" rx="48" ry="6" fill={CD} />
      <ellipse cx="100" cy="99" rx="5" ry="1.8" fill={M} stroke={E} />
      <rect x="95" y="70" width="10" height="26" fill={M} stroke={E} />
      <path d="M100 74 Q100 64 112 64 L128 64 L128 78" fill="none" stroke={E} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M100 74 Q100 64 112 64 L128 64 L128 78" fill="none" stroke={fin.stops[2]} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="100" cy="68" r="0" fill={V} />
    </g>
  ),
  wallHung: ({ C, CD, CE, M, V, E, mid }) => (
    <g>
      <rect x="18" y="44" width="164" height="128" rx="3" fill="#ececef" stroke="#d6d6db" />
      <path d="M18 108H182M100 44V172" stroke="#d6d6db" />
      <rect x="92" y="72" width="16" height="12" rx="3" fill={M} stroke={E} />
      <rect x="95" y="82" width="10" height="14" rx="2" fill={V} stroke={E} />
      <path d="M36 108 L164 108 L154 152 Q100 166 46 152 Z" fill={C} stroke={CE} />
      <ellipse cx="100" cy="108" rx="64" ry="9" fill={C} stroke={CE} />
      <ellipse cx="100" cy="109" rx="55" ry="6" fill={CD} />
      <ellipse cx="100" cy="111" rx="5.5" ry="2" fill={M} stroke={E} />
      <path d="M100 160 L100 180 Q100 192 112 192 L150 192 L150 168" fill="none" stroke={E} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M100 160 L100 180 Q100 192 112 192 L150 192 L150 168" fill="none" stroke={mid} strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  terrazzoArt: ({ C, CD, CE, M, E, id }) => {
    const body = 'M38 122 Q30 100 68 95 Q104 86 138 95 Q172 101 164 127 Q158 156 112 162 Q60 166 44 142 Z'
    return (
      <g>
        <rect x="14" y="160" width="172" height="16" rx="2" fill="#cfcfd3" />
        <rect x="14" y="160" width="172" height="3" fill="#e4e4e8" />
        <clipPath id={`${id}-tz`}>
          <path d={body} />
        </clipPath>
        <path d={body} fill={C} stroke={CE} />
        <g clipPath={`url(#${id}-tz)`}>
          <Speckles seed={11} n={70} x={30} y={86} w={140} h={80} palette={['#b86b4b', '#6f7a6b', '#2f2f33', '#d9a66b', '#8a8f96', '#e8e0d2']} />
        </g>
        <path d="M54 118 Q52 107 78 105 Q104 99 130 105 Q152 109 148 124 Q142 147 108 151 Q70 153 58 138 Z" fill={CD} />
        <g clipPath={`url(#${id}-tz)`} opacity=".9">
          <Speckles seed={29} n={30} x={52} y={102} w={96} h={50} palette={['#b86b4b', '#2f2f33', '#8a8f96']} />
        </g>
        <ellipse cx="104" cy="130" rx="6" ry="2.2" fill={M} stroke={E} />
      </g>
    )
  },

  /* ===== RAIN SHOWERS ===== */
  concealedRain: ({ M, V, E, hi }) => (
    <g>
      <rect x="176" y="0" width="24" height="240" fill="#e4e4e8" />
      <rect x="100" y="28" width="80" height="9" rx="4" fill={V} stroke={E} />
      <rect x="95" y="34" width="9" height="36" fill={M} stroke={E} />
      <ellipse cx="100" cy="72" rx="58" ry="7" fill={M} stroke={E} />
      <rect x="42" y="72" width="116" height="8" rx="3" fill={V} stroke={E} />
      <path d="M52 74 H148" stroke={hi} strokeWidth="1.6" opacity=".7" />
      <Rain x0={52} x1={148} step={12} y0={90} y1={170} />
      <rect x="62" y="184" width="76" height="34" rx="5" fill={V} stroke={E} />
      <circle cx="84" cy="201" r="10" fill={M} stroke={E} />
      <circle cx="116" cy="201" r="10" fill={M} stroke={E} />
      <path d="M84 193V201M116 193V201" stroke={E} strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  exposedColumn: ({ M, V, E, hi }) => (
    <g>
      <rect x="55" y="40" width="10" height="176" fill={M} stroke={E} />
      <rect x="55" y="38" width="64" height="10" rx="4" fill={V} stroke={E} />
      <rect x="112" y="46" width="8" height="16" fill={M} stroke={E} />
      <ellipse cx="116" cy="66" rx="34" ry="8" fill={M} stroke={E} />
      <rect x="82" y="66" width="68" height="6" rx="3" fill={V} stroke={E} />
      <path d="M90 67 H142" stroke={hi} strokeWidth="1.4" opacity=".7" />
      <Rain x0={92} x1={140} step={12} y0={82} y1={140} />
      <rect x="38" y="126" width="44" height="24" rx="5" fill={M} stroke={E} />
      <circle cx="36" cy="138" r="8" fill={V} stroke={E} />
      <circle cx="84" cy="138" r="8" fill={V} stroke={E} />
      <path d="M82 150 Q140 164 150 190" fill="none" stroke={E} strokeWidth="5" strokeLinecap="round" />
      <rect x="143" y="176" width="14" height="30" rx="6" fill={V} stroke={E} />
      <ellipse cx="150" cy="208" rx="13" ry="4" fill={M} stroke={E} />
    </g>
  ),
  ledCeiling: ({ M, V, E, hi, id }) => (
    <g>
      <rect x="0" y="0" width="200" height="30" fill="#dcdce0" />
      <rect x="0" y="29" width="200" height="1.5" fill="#bfbfc5" />
      <rect x="30" y="28" width="140" height="14" rx="2" fill={M} stroke={E} />
      <rect x="38" y="42" width="124" height="8" rx="2" fill={V} stroke={E} />
      <path d="M40 30 H160" stroke={hi} strokeWidth="1.4" opacity=".6" />
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={46 + i * 8.2} cy="46" r="1.6" fill="#16181b" />
      ))}
      <rect x="38" y="50" width="124" height="2.4" fill="#ffe6a0" />
      <ellipse cx="100" cy="60" rx="74" ry="11" fill={`url(#${id}-g)`} opacity=".65" />
      <Rain x0={44} x1={156} step={8.2} y0={62} y1={188} o={0.42} />
      <ellipse cx="100" cy="212" rx="64" ry="6" fill="#8fc3e8" opacity=".22" />
    </g>
  ),
  dualDiverter: ({ M, V, E, hi }) => (
    <g>
      <rect x="94" y="30" width="12" height="186" fill={M} stroke={E} />
      <rect x="100" y="28" width="46" height="9" rx="3" fill={V} stroke={E} />
      <rect x="138" y="34" width="8" height="14" fill={M} stroke={E} />
      <rect x="104" y="48" width="78" height="9" rx="2" fill={V} stroke={E} />
      <path d="M110 50 H176" stroke={hi} strokeWidth="1.4" opacity=".7" />
      <Rain x0={112} x1={176} step={10} y0={64} y1={128} />
      <circle cx="100" cy="128" r="18" fill={M} stroke={E} />
      <circle cx="100" cy="128" r="10.5" fill={V} stroke={E} />
      <path d="M100 118 V128" stroke={E} strokeWidth="2.2" strokeLinecap="round" />
      <rect x="76" y="124" width="18" height="8" fill={V} stroke={E} />
      <circle cx="72" cy="128" r="7" fill={M} stroke={E} />
      <rect x="106" y="124" width="18" height="8" fill={V} stroke={E} />
      <circle cx="128" cy="128" r="7" fill={M} stroke={E} />
      <path d="M100 206 Q58 218 70 192" fill="none" stroke={E} strokeWidth="4" strokeLinecap="round" />
      <rect x="64" y="148" width="12" height="42" rx="5" fill={V} stroke={E} />
      <ellipse cx="70" cy="148" rx="13" ry="5" fill={M} stroke={E} />
      <rect x="76" y="168" width="18" height="6" fill={M} stroke={E} />
    </g>
  ),
  pianoPanel: ({ M, V, E, hi }) => (
    <g>
      <rect x="64" y="20" width="72" height="198" rx="7" fill={V} stroke={E} />
      <path d="M70 24 H130" stroke={hi} strokeWidth="1.4" opacity=".5" />
      <ellipse cx="100" cy="38" rx="27" ry="5.5" fill={M} stroke={E} />
      {Array.from({ length: 7 }).map((_, i) => (
        <circle key={i} cx={80 + i * 6.6} cy="38.6" r="1.1" fill="#16181b" />
      ))}
      <rect x="75" y="54" width="50" height="26" rx="3" fill="#0a0f14" stroke={E} />
      <text x="100" y="72" textAnchor="middle" fontSize="13" fontFamily="'JetBrains Mono', monospace" fill="#59d0ff">38.0°C</text>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={75 + i * 12.8} y="88" width="11" height="24" rx="1.6" fill={M} stroke={E} />
          <circle cx={80.5 + i * 12.8} cy="94" r="1.4" fill={i === 1 ? '#59d0ff' : '#16181b'} />
        </g>
      ))}
      {[132, 152, 172].map((y) => (
        <g key={y}>
          <circle cx="84" cy={y} r="6" fill="#15171a" stroke={E} />
          <circle cx="116" cy={y} r="6" fill="#15171a" stroke={E} />
          <circle cx="84" cy={y} r="2" fill="#2a2d33" />
          <circle cx="116" cy={y} r="2" fill="#2a2d33" />
        </g>
      ))}
      <rect x="90" y="190" width="20" height="22" rx="6" fill={M} stroke={E} />
    </g>
  ),

  /* ===== WATER CLOSETS ===== */
  smartWallHung: ({ C, CD, CE, M, V, E }) => (
    <g>
      <rect x="12" y="22" width="64" height="182" fill="#e6e6ea" stroke="#d3d3d8" />
      <path d="M12 82H76M12 144H76M44 22V204" stroke="#d3d3d8" />
      <rect x="22" y="40" width="44" height="26" rx="3" fill={V} stroke={E} />
      <rect x="27" y="46" width="14" height="14" rx="2" fill={M} stroke={E} />
      <rect x="47" y="46" width="14" height="14" rx="2" fill={M} stroke={E} />
      <rect x="24" y="92" width="40" height="16" rx="3" fill="#15171a" />
      <circle cx="33" cy="100" r="2" fill="#59d0ff" />
      <circle cx="42" cy="100" r="2" fill="#7ae0a0" />
      <circle cx="51" cy="100" r="2" fill="#f5c26b" />
      <path d="M76 138 L150 138 Q182 138 182 164 Q182 188 148 192 L106 192 Q76 190 76 162 Z" fill={C} stroke={CE} />
      <path d="M92 150 Q120 176 170 160" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
      <rect x="76" y="126" width="106" height="13" rx="6.5" fill={C} stroke={CE} />
      <rect x="76" y="124" width="16" height="9" rx="3" fill={M} stroke={E} />
      <ellipse cx="128" cy="206" rx="52" ry="5" fill="#000" opacity=".12" />
    </g>
  ),
  blackSiphonic: ({ C, CD, CE, M, E, fin }) => (
    <g>
      <rect x="40" y="40" width="72" height="78" rx="8" fill={C} stroke={CE} />
      <rect x="35" y="33" width="82" height="12" rx="6" fill={C} stroke={CE} />
      <rect x="64" y="23" width="24" height="10" rx="4" fill={M} stroke={E} />
      <path d="M40 118 L112 118 L150 124 Q184 128 184 154 Q182 178 150 180 L132 180 L132 206 L58 206 L58 178 Q40 172 40 150 Z" fill={C} stroke={CE} />
      <path d="M112 118 Q116 94 142 94 L170 98 Q184 102 184 118 Z" fill={C} stroke={fin.stops[2]} strokeWidth="1.6" />
      <path d="M50 56 V104" stroke="#fff" strokeOpacity=".14" strokeWidth="5" strokeLinecap="round" />
      <path d="M120 106 Q144 100 168 106" stroke="#fff" strokeOpacity=".16" strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="54" y="204" width="82" height="10" rx="3" fill={CD} stroke={CE} />
    </g>
  ),
  backToWall: ({ C, CD, CE, M, V, E }) => (
    <g>
      <rect x="12" y="22" width="42" height="196" fill="#e6e6ea" stroke="#d3d3d8" />
      <rect x="16" y="60" width="34" height="20" rx="3" fill={V} stroke={E} />
      <rect x="22" y="134" width="14" height="5" fill={M} stroke={E} />
      <rect x="25" y="138" width="9" height="34" rx="4" fill={V} stroke={E} />
      <path d="M30 172 Q30 194 60 188" fill="none" stroke={E} strokeWidth="3" strokeLinecap="round" />
      <path d="M54 122 L152 122 Q178 124 178 150 Q178 176 150 178 L134 178 L134 200 L54 200 Z" fill={C} stroke={CE} />
      <rect x="54" y="198" width="84" height="12" rx="3" fill={CD} stroke={CE} />
      <rect x="54" y="112" width="124" height="12" rx="6" fill={C} stroke={CE} />
      <rect x="54" y="104" width="124" height="8" rx="4" fill={C} stroke={CE} />
      <path d="M70 140 Q110 170 164 150" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  royalSuite: ({ C, CE, M, E, fin }) => {
    const trim = fin.stops[2]
    return (
      <g>
        <path d="M42 54 Q42 42 60 42 L100 42 Q118 42 118 54 L118 118 L42 118 Z" fill={C} stroke={trim} strokeWidth="1.4" />
        <rect x="36" y="33" width="88" height="11" rx="5.5" fill={C} stroke={trim} strokeWidth="1.4" />
        <circle cx="80" cy="25" r="7.5" fill={M} stroke={E} />
        <rect x="47" y="56" width="66" height="2.4" fill={M} />
        <rect x="47" y="101" width="66" height="2.4" fill={M} />
        <path d="M52 78 Q80 96 108 78" fill="none" stroke={trim} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M60 84 Q80 96 100 84" fill="none" stroke={trim} strokeWidth="1" strokeLinecap="round" opacity=".7" />
        <path d="M40 116 L120 116 L154 122 Q186 126 186 154 Q184 182 152 184 L136 184 L136 206 L60 206 L60 182 Q40 174 40 152 Z" fill={C} stroke={CE} />
        <path d="M44 152 Q114 164 184 152" fill="none" stroke={M} strokeWidth="3.2" />
        <path d="M118 116 Q122 92 148 92 L174 96 Q186 100 186 116 Z" fill={C} stroke={trim} strokeWidth="1.4" />
        <circle cx="124" cy="106" r="4.5" fill={M} stroke={E} />
        <rect x="58" y="204" width="84" height="10" rx="3" fill={C} stroke={trim} strokeWidth="1.4" />
        <path d="M50 58 V104" stroke="#fff" strokeOpacity=".7" strokeWidth="4" strokeLinecap="round" />
      </g>
    )
  },
  concealedCistern: ({ C, CE, M, V, E }) => (
    <g>
      <rect x="18" y="20" width="164" height="198" fill="#e6e6ea" stroke="#d3d3d8" />
      <rect x="42" y="30" width="116" height="112" rx="6" fill="#2a2d31" stroke="#16181b" />
      <rect x="52" y="40" width="96" height="94" rx="8" fill="#e7eaee" stroke="#9aa0a6" />
      <rect x="52" y="86" width="96" height="48" rx="0" fill="#bfdcf0" opacity=".65" />
      <rect x="126" y="34" width="9" height="40" fill={M} stroke={E} />
      <circle cx="72" cy="78" r="6" fill={V} stroke={E} />
      <path d="M72 78 L96 62" stroke={E} strokeWidth="3" strokeLinecap="round" />
      <rect x="92" y="52" width="18" height="24" rx="3" fill={M} stroke={E} />
      <rect x="62" y="158" width="76" height="46" rx="5" fill={C} stroke={CE} />
      <rect x="70" y="168" width="28" height="26" rx="3" fill={M} stroke={E} />
      <rect x="102" y="168" width="28" height="26" rx="3" fill={M} stroke={E} />
      <path d="M78 176 H90M110 176 H122" stroke="#fff" strokeOpacity=".25" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),

  /* ===== VALVES & FITTINGS ===== */
  diverter3: ({ M, V, E }) => (
    <g>
      <rect x="38" y="94" width="14" height="32" rx="2" fill={M} stroke={E} />
      <rect x="148" y="94" width="14" height="32" rx="2" fill={M} stroke={E} />
      <rect x="50" y="99" width="40" height="22" fill={V} stroke={E} />
      <rect x="110" y="99" width="40" height="22" fill={V} stroke={E} />
      <rect x="84" y="62" width="32" height="100" rx="4" fill={M} stroke={E} />
      <rect x="90" y="156" width="20" height="38" fill={M} stroke={E} />
      <rect x="86" y="190" width="28" height="14" rx="2" fill={V} stroke={E} />
      <rect x="94" y="44" width="12" height="20" fill={M} stroke={E} />
      <circle cx="100" cy="32" r="19" fill={V} stroke={E} />
      <circle cx="100" cy="32" r="11" fill={M} stroke={E} />
      <path d="M100 20 V32" stroke={E} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M88 128 H112M88 134 H112" stroke={E} strokeWidth="1" opacity=".5" />
    </g>
  ),
  pprcManifold: ({ M, V, E, id }) => {
    const xs = [56, 88, 120, 152]
    return (
      <g>
        <rect x="8" y="72" width="24" height="14" rx="3" fill={`url(#${id}-pv)`} stroke="#2a6a45" />
        <rect x="26" y="68" width="150" height="22" rx="11" fill={`url(#${id}-pv)`} stroke="#2a6a45" />
        <circle cx="26" cy="79" r="11" fill="#3f8a5c" stroke="#2a6a45" />
        <circle cx="176" cy="79" r="11" fill="#3f8a5c" stroke="#2a6a45" />
        <text x="100" y="83" textAnchor="middle" fontSize="8" fontFamily="'JetBrains Mono', monospace" fill="#e6f5ec" opacity=".8">PP-R</text>
        {xs.map((x) => (
          <g key={x}>
            <rect x={x - 6} y="88" width="12" height="46" fill={`url(#${id}-ph)`} stroke="#2a6a45" />
            <rect x={x - 9} y="100" width="18" height="10" rx="2" fill="#3f8a5c" stroke="#2a6a45" />
            <rect x={x - 10} y="132" width="20" height="22" rx="4" fill={M} stroke={E} />
            <rect x={x - 14} y="120" width="28" height="6" rx="3" fill={V} stroke={E} />
            <rect x={x - 2} y="124" width="4" height="10" fill={M} stroke={E} />
            <rect x={x - 6} y="152" width="12" height="26" fill={`url(#${id}-ph)`} stroke="#2a6a45" />
            <rect x={x - 9} y="176" width="18" height="14" rx="2" fill={V} stroke={E} />
          </g>
        ))}
      </g>
    )
  },
  angleValves: ({ M, V, E }) => (
    <g>
      {[62, 138].map((cx, i) => (
        <g key={cx}>
          <rect x={cx - 22} y="62" width="44" height="8" rx="4" fill={V} stroke={E} />
          <circle cx={cx} cy="66" r="3" fill={i === 0 ? '#c84b3b' : '#3b82c4'} />
          <rect x={cx - 5} y="68" width="10" height="16" fill={M} stroke={E} />
          <rect x={cx - 13} y="82" width="26" height="20" rx="3" fill={M} stroke={E} />
          <rect x={cx - 19} y="100" width="38" height="40" rx="6" fill={V} stroke={E} />
          <path d={`M${cx - 12} 108 H${cx + 12}`} stroke="#fff" strokeOpacity=".5" strokeWidth="1.6" />
          <rect x={cx - 7} y="138" width="14" height="38" fill={M} stroke={E} />
          <rect x={cx - 11} y="172" width="22" height="16" rx="2" fill={V} stroke={E} />
          <rect x={cx - 32} y="108" width="16" height="16" rx="2" fill={M} stroke={E} />
          <rect x={cx - 38} y="104" width="8" height="24" rx="2" fill={V} stroke={E} />
        </g>
      ))}
    </g>
  ),
  linearDrain: ({ M, V, E }) => (
    <g>
      <path d="M30 96 L170 96 L198 216 L2 216 Z" fill="#e6e6ea" stroke="#cdcdd2" />
      <g stroke="#c9c9ce" strokeWidth="1.2">
        <path d="M24 126 H176 M16 158 H184 M8 192 H192" />
        <path d="M58 96 L42 216 M86 96 L81 216 M114 96 L119 216 M142 96 L158 216" />
      </g>
      <polygon points="42,140 158,140 166,168 34,168" fill={V} stroke={E} />
      <polygon points="50,146 150,146 156,162 44,162" fill="#16181b" />
      {Array.from({ length: 11 }).map((_, i) => (
        <rect key={i} x={54 + i * 8.6} y="148" width="3.2" height="12" fill={M} stroke={E} strokeWidth=".4" />
      ))}
      <path d="M44 142 H156" stroke="#fff" strokeOpacity=".6" strokeWidth="1.6" />
    </g>
  ),
  thermoMixing: ({ M, V, E }) => (
    <g>
      <rect x="30" y="102" width="12" height="26" rx="2" fill={V} stroke={E} />
      <rect x="40" y="107" width="34" height="16" fill={M} stroke={E} />
      <rect x="46" y="107" width="5" height="16" fill="#3b82c4" />
      <rect x="158" y="102" width="12" height="26" rx="2" fill={V} stroke={E} />
      <rect x="126" y="107" width="34" height="16" fill={M} stroke={E} />
      <rect x="149" y="107" width="5" height="16" fill="#c84b3b" />
      <rect x="88" y="68" width="24" height="16" rx="3" fill={V} stroke={E} />
      <rect x="70" y="82" width="60" height="86" rx="10" fill={M} stroke={E} />
      <rect x="90" y="164" width="20" height="30" fill={M} stroke={E} />
      <rect x="86" y="190" width="28" height="14" rx="2" fill={V} stroke={E} />
      <circle cx="100" cy="124" r="29" fill={V} stroke={E} />
      <circle cx="100" cy="124" r="22" fill={M} stroke={E} strokeOpacity=".6" />
      {Array.from({ length: 11 }).map((_, i) => {
        const a = ((-135 + i * 27) * Math.PI) / 180
        return (
          <line
            key={i}
            x1={100 + Math.cos(a) * 25}
            y1={124 + Math.sin(a) * 25}
            x2={100 + Math.cos(a) * 28.5}
            y2={124 + Math.sin(a) * 28.5}
            stroke={i < 4 ? '#3b82c4' : i > 6 ? '#c84b3b' : E}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        )
      })}
      <line x1="100" y1="124" x2="100" y2="105" stroke="#16181b" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="100" cy="124" r="5" fill="#16181b" />
    </g>
  ),
}

export default function ProductSVG({
  shape,
  ceramic,
  finish = 'chrome',
  className = '',
  shadow = true,
  title,
}) {
  const raw = useId()
  const id = `p${raw.replace(/[^a-zA-Z0-9]/g, '')}`
  const fin = FINISHES[finish] ?? FINISHES.chrome
  const cer = CERAMICS[ceramic ?? 'white']
  const draw = SHAPES[shape]

  const ctx = {
    id,
    fin,
    M: `url(#${id}-mh)`,
    V: `url(#${id}-mv)`,
    C: `url(#${id}-c)`,
    CD: `url(#${id}-cd)`,
    E: fin.edge,
    CE: cer.edge,
    mid: fin.stops[2],
    hi: fin.stops[3],
  }

  const body = draw ? draw(ctx) : null
  const offs = [0, 0.22, 0.5, 0.78, 1]

  return (
    <svg
      viewBox="0 0 200 240"
      preserveAspectRatio="xMidYMid meet"
      shapeRendering="geometricPrecision"
      className={`block max-h-full max-w-full select-none ${className}`}
      role="img"
      aria-label={title || 'Architectural sanitary fixture'}
      xmlns="http://www.w3.org/2000/svg"
    >
      {title ? <title>{title}</title> : null}
      <defs>
        {/* Horizontal Metallic Gradient */}
        <linearGradient id={`${id}-mh`} x1="0" y1="0" x2="1" y2="0">
          {fin.stops.map((c, i) => (
            <stop key={i} offset={offs[i]} stopColor={c} />
          ))}
        </linearGradient>

        {/* Vertical Metallic Gradient */}
        <linearGradient id={`${id}-mv`} x1="0" y1="0" x2="0" y2="1">
          {fin.stops.map((c, i) => (
            <stop key={i} offset={offs[i]} stopColor={c} />
          ))}
        </linearGradient>

        {/* Ceramic / Stone Body Gradient */}
        <linearGradient id={`${id}-c`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={cer.stops[0]} />
          <stop offset=".55" stopColor={cer.stops[1]} />
          <stop offset="1" stopColor={cer.stops[2]} />
        </linearGradient>

        {/* Ceramic Inner Basin Depth Gradient */}
        <linearGradient id={`${id}-cd`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={cer.stops[2]} />
          <stop offset="1" stopColor={cer.stops[1]} />
        </linearGradient>

        {/* Waterfall Stream Gradient */}
        <linearGradient id={`${id}-w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".9" />
          <stop offset="1" stopColor="#9ec9e6" stopOpacity=".05" />
        </linearGradient>

        {/* Warm LED Ambient Glow */}
        <radialGradient id={`${id}-g`}>
          <stop offset="0" stopColor="#ffe6a0" stopOpacity=".9" />
          <stop offset="1" stopColor="#ffe6a0" stopOpacity="0" />
        </radialGradient>

        {/* Industrial PP-R Polymer Gradients */}
        <linearGradient id={`${id}-pv`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7cc596" />
          <stop offset=".5" stopColor="#4f9a6b" />
          <stop offset="1" stopColor="#2f6f4a" />
        </linearGradient>
        <linearGradient id={`${id}-ph`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2f6f4a" />
          <stop offset=".35" stopColor="#7cc596" />
          <stop offset="1" stopColor="#2f6f4a" />
        </linearGradient>

        {/* Studio Floor Contact Shadow */}
        <radialGradient id={`${id}-fl`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#000" stopOpacity=".3" />
          <stop offset=".65" stopColor="#000" stopOpacity=".1" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Studio Floor Contact Shadow */}
      {shadow && (
        <g aria-hidden="true">
          <ellipse cx="100" cy="221" rx="74" ry="9" fill={`url(#${id}-fl)`} />
          <ellipse cx="100" cy="221" rx="42" ry="4" fill="#000" opacity=".12" />
        </g>
      )}

      {/* Main Fixture Artwork */}
      {body}
    </svg>
  )
}