import { FINISHES, SELECTABLE_FINISHES } from './finishes.js'

export const CATEGORIES = [
  { key: 'all', label: 'All Collection' },
  { key: 'faucets', label: 'Faucets & Mixers', full: 'Faucets & Mixers' },
  { key: 'basins', label: 'Basins', full: 'Ceramic Wash Basins' },
  { key: 'showers', label: 'Showers', full: 'Rain Shower Systems' },
  { key: 'closets', label: 'Water Closets', full: 'Water Closets / Commodes' },
  { key: 'fittings', label: 'Plumbing Fittings', full: 'Plumbing Valves & Fittings' },
]

export const categoryName = (key) => CATEGORIES.find((c) => c.key === key)?.full ?? key

// Photography is optional polish: every <ProductPhoto> falls back to the SVG
// studio render if a URL ever fails to load, so nothing can show as broken.
const U = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=70`
const PHOTOS = {
  faucets: [
    U('photo-1584622650111-993a426fbf0a'),
    U('photo-1620626011761-996317b8d101'),
    U('photo-1507652313519-d4e9174996dd'),
  ],
  basins: [U('photo-1552321554-5fefe8c9ef14'), U('photo-1584622650111-993a426fbf0a')],
  showers: [U('photo-1604709177225-055f99402ea3'), U('photo-1552321554-5fefe8c9ef14')],
  closets: [U('photo-1552321554-5fefe8c9ef14'), U('photo-1604709177225-055f99402ea3')],
  fittings: [U('photo-1585704032915-c3400ca199e7'), U('photo-1620626011761-996317b8d101')],
}

const BRASS = 'CW617N Solid Brass'
const CHINA = 'Vitreous China'

// shape -> drawn by src/components/ProductSVG.jsx
const RAW = [
  // ---------- Faucets & Mixers ----------
  { cat: 'faucets', shape: 'vesselTall', name: 'Matte Black Tall Vessel Mixer', finish: 'black', price: 38500,
    material: BRASS, cartridge: 'Sedal Ceramic 35mm', mount: 'Deck-mounted, single hole', dims: '70 × 55 × 395 mm' },
  { cat: 'faucets', shape: 'wallConcealed', name: 'Brushed Gold Wall-Mounted Concealed Faucet', finish: 'gold', price: 52000,
    material: BRASS, cartridge: 'Sedal Ceramic 40mm', mount: 'Wall-mounted, concealed body', dims: '180 × 60 × 190 mm' },
  { cat: 'faucets', shape: 'sensorTap', name: 'Chrome Infrared Automatic Sensor Tap', finish: 'chrome', price: 29500,
    material: BRASS, cartridge: 'Solenoid + Sedal Ceramic', mount: 'Deck-mounted, 6V battery / DC', dims: '60 × 125 × 160 mm' },
  { cat: 'faucets', shape: 'waterfall', name: 'Gunmetal Waterfall Spout Basin Mixer', finish: 'gunmetal', price: 41000,
    material: BRASS, cartridge: 'Sedal Ceramic 35mm', mount: 'Deck-mounted, single hole', dims: '120 × 160 × 150 mm' },
  { cat: 'faucets', shape: 'minimalLever', name: 'Rose Gold Single-Lever Minimalist Tap', finish: 'rosegold', price: 34500,
    material: BRASS, cartridge: 'Sedal Ceramic 35mm', mount: 'Deck-mounted, single hole', dims: '50 × 120 × 175 mm' },

  // ---------- Ceramic Wash Basins ----------
  { cat: 'basins', shape: 'flutedBowl', name: 'Fluted Architectural Countertop Bowl', finish: 'chrome', ceramic: 'white', price: 46000,
    material: CHINA, cartridge: 'N/A (pop-up waste included)', mount: 'Countertop vessel', dims: '420 × 420 × 150 mm' },
  { cat: 'basins', shape: 'rectVessel', name: 'Matte White Rectangular Vessel Basin', finish: 'chrome', ceramic: 'matte', price: 32000,
    material: CHINA, cartridge: 'N/A (pop-up waste included)', mount: 'Countertop vessel', dims: '600 × 380 × 120 mm' },
  { cat: 'basins', shape: 'marblePedestal', name: 'Nero Marquina Black Marble Pedestal Basin', finish: 'gold', ceramic: 'marble', price: 118000,
    material: 'Natural Nero Marquina Marble', cartridge: 'N/A', mount: 'Floor-standing pedestal', dims: '500 × 450 × 850 mm' },
  { cat: 'basins', shape: 'wallHung', name: 'Rimless Compact Wall-Hung Ceramic Basin', finish: 'chrome', ceramic: 'white', price: 21500,
    material: CHINA, cartridge: 'N/A (bottle trap included)', mount: 'Wall-hung, concealed brackets', dims: '450 × 320 × 160 mm' },
  { cat: 'basins', shape: 'terrazzoArt', name: 'Terrazzo Speckled Art Countertop Basin', finish: 'black', ceramic: 'terrazzo', price: 64000,
    material: 'Cast Terrazzo Composite', cartridge: 'N/A (pop-up waste included)', mount: 'Countertop vessel', dims: '480 × 400 × 135 mm' },

  // ---------- Rain Shower Systems ----------
  { cat: 'showers', shape: 'concealedRain', name: 'Concealed Thermostatic Rain Shower Set', finish: 'chrome', price: 78000,
    material: BRASS, cartridge: 'Thermostatic Sedal Ceramic', mount: 'In-wall concealed + wall arm', dims: '300 mm head · 400 mm arm' },
  { cat: 'showers', shape: 'exposedColumn', name: 'Brushed Brass Exposed Pipe Shower Column', finish: 'gold', price: 92000,
    material: BRASS, cartridge: 'Sedal Ceramic 40mm', mount: 'Exposed wall-mounted riser', dims: '250 mm head · 1100 mm column' },
  { cat: 'showers', shape: 'ledCeiling', name: 'Matte Black Recessed LED Ceiling Rain Head', finish: 'black', price: 56000,
    material: 'SUS304 / Brass', cartridge: 'N/A (fed from valve)', mount: 'Ceiling recessed', dims: '400 × 400 × 50 mm' },
  { cat: 'showers', shape: 'dualDiverter', name: 'Chrome Dual-Head Diverter Shower System', finish: 'chrome', price: 84500,
    material: BRASS, cartridge: 'Sedal Ceramic + 3-way diverter', mount: 'Exposed wall-mounted riser', dims: '230 mm head · 1150 mm column' },
  { cat: 'showers', shape: 'pianoPanel', name: 'Gunmetal Piano-Key Digital Display Shower Panel', finish: 'gunmetal', price: 148000,
    material: 'SUS304 / Tempered Glass', cartridge: 'Thermostatic + digital display', mount: 'Wall-mounted panel', dims: '300 × 1400 × 70 mm' },

  // ---------- Water Closets ----------
  { cat: 'closets', shape: 'smartWallHung', name: 'Rimless Wall-Hung Smart Bidet WC', finish: 'chrome', ceramic: 'white', price: 135000,
    material: CHINA, cartridge: 'Dual-flush 3/4.5 L', mount: 'Wall-hung (frame sold separately)', dims: '360 × 540 × 350 mm' },
  { cat: 'closets', shape: 'blackSiphonic', name: 'Matte Black One-Piece Siphonic Commode', finish: 'gold', ceramic: 'black', price: 98000,
    material: CHINA, cartridge: 'Dual-flush 3/4.5 L', mount: 'Floor-standing, S/P-trap', dims: '380 × 700 × 800 mm' },
  { cat: 'closets', shape: 'backToWall', name: 'Compact Back-to-Wall Hygiene WC', finish: 'chrome', ceramic: 'white', price: 44500,
    material: CHINA, cartridge: 'Concealed cistern ready', mount: 'Floor-standing, back-to-wall', dims: '355 × 520 × 400 mm' },
  { cat: 'closets', shape: 'royalSuite', name: 'Gold-Trimmed Royal One-Piece Suite', finish: 'gold', ceramic: 'cream', price: 165000,
    material: CHINA, cartridge: 'Dual-flush 3/6 L', mount: 'Floor-standing, S/P-trap', dims: '400 × 720 × 820 mm' },
  { cat: 'closets', shape: 'concealedCistern', name: 'Heavy-Duty Concealed Cistern & Matte Flush Plate', finish: 'black', ceramic: 'matte', price: 36000,
    material: 'HDPE cistern / ABS plate', cartridge: 'Dual-flush 3/6 L', mount: 'In-wall frame', dims: '500 × 120 × 820 mm' },

  // ---------- Plumbing Valves & Fittings ----------
  { cat: 'fittings', shape: 'diverter3', name: 'Heavy-Duty Solid Brass 3-Way Concealed Diverter', finish: 'gold', price: 18500,
    material: BRASS, cartridge: 'Sedal Ceramic 3-way', mount: 'In-wall concealed, 1/2" BSP', dims: '130 × 90 × 80 mm' },
  { cat: 'fittings', shape: 'pprcManifold', name: 'Industrial PPRC Fusion Pipe & Manifold Kit', finish: 'chrome', price: 26500,
    material: 'PP-R Type 3 / Brass inserts', cartridge: 'Quarter-turn ball valves', mount: 'Surface or in-wall, fusion welded', dims: '20–32 mm · 4-way manifold' },
  { cat: 'fittings', shape: 'angleValves', name: 'Quarter-Turn Chrome Brass Angle Valve Pair', finish: 'chrome', price: 6800,
    material: BRASS, cartridge: 'Quarter-turn ceramic disc', mount: 'Wall inlet, 1/2" × 1/2"', dims: '50 × 60 × 85 mm (each)' },
  { cat: 'fittings', shape: 'linearDrain', name: '304-Grade Stainless Steel Linear Tile-Insert Drain', finish: 'chrome', price: 15500,
    material: 'SUS304 Stainless Steel', cartridge: 'Removable hair trap', mount: 'Floor, tile-insert', dims: '700 × 70 × 55 mm' },
  { cat: 'fittings', shape: 'thermoMixing', name: 'Precision Thermostatic Anti-Scald Mixing Valve', finish: 'chrome', price: 24500,
    material: BRASS, cartridge: 'Wax thermostatic element', mount: 'Inline, 3/4" BSP', dims: '120 × 75 × 85 mm' },
]

const catCounters = {}
const catPrefix = { faucets: 'FM', basins: 'WB', showers: 'RS', closets: 'WC', fittings: 'PF' }

export const PRODUCTS = RAW.map((p, i) => {
  catCounters[p.cat] = (catCounters[p.cat] || 0) + 1
  const idx = i + 1
  const photos = PHOTOS[p.cat]
  return {
    id: idx,
    index: String(idx).padStart(2, '0'),
    sku: `AHT-${catPrefix[p.cat]}-${String(100 + idx)}`,
    category: p.cat,
    categoryName: categoryName(p.cat),
    name: p.name,
    shape: p.shape,
    finish: p.finish,
    ceramic: p.ceramic || null,
    basePrice: p.price,
    material: p.material,
    cartridge: p.cartridge,
    warranty: '10 Years',
    mounting: p.mount,
    dimensions: p.dims,
    photo: photos[catCounters[p.cat] % photos.length],
  }
})

export const finishesFor = (product) => {
  const list = [...SELECTABLE_FINISHES]
  if (!list.includes(product.finish)) list.push(product.finish)
  return list.map((k) => FINISHES[k])
}

// Price is always computed relative to the product's own factory finish.
export const priceFor = (product, finishKey) => {
  const base = FINISHES[product.finish].priceFactor
  const sel = FINISHES[finishKey ?? product.finish].priceFactor
  return Math.round((product.basePrice * (sel / base)) / 100) * 100
}
