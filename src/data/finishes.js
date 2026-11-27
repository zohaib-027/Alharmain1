// Metallic finishes. `stops` run light-to-dark-to-light across a cylinder so
// gradients read as brushed / polished metal in the SVG studio renders.
export const FINISHES = {
  chrome: {
    key: 'chrome',
    label: 'Polished Chrome',
    swatch: 'linear-gradient(135deg,#9aa0a6,#ffffff 45%,#b9bec4 70%,#eef0f2)',
    stops: ['#8d9399', '#f4f6f8', '#c9cdd2', '#ffffff', '#7b8187'],
    edge: '#6b7076',
    priceFactor: 1,
  },
  black: {
    key: 'black',
    label: 'Matte Black',
    swatch: 'linear-gradient(135deg,#0b0b0c,#3a3a3f 55%,#111)',
    stops: ['#0e0e0f', '#4a4a4f', '#1a1a1c', '#5a5a60', '#080809'],
    edge: '#000000',
    priceFactor: 1.08,
  },
  gold: {
    key: 'gold',
    label: 'Brushed Gold',
    swatch: 'linear-gradient(135deg,#7a5b1e,#f0d27f 45%,#b8923f 75%,#f6dc95)',
    stops: ['#7a5b1e', '#e8c872', '#b8923f', '#f6dc95', '#6f5118'],
    edge: '#5d4412',
    priceFactor: 1.22,
  },
  gunmetal: {
    key: 'gunmetal',
    label: 'PVD Gunmetal',
    swatch: 'linear-gradient(135deg,#202328,#7a8089 50%,#33373d)',
    stops: ['#25282c', '#6b7078', '#3a3e44', '#80858d', '#1e2024'],
    edge: '#16181b',
    priceFactor: 1.15,
  },
  rosegold: {
    key: 'rosegold',
    label: 'Rose Gold',
    swatch: 'linear-gradient(135deg,#8a5a4c,#f4cdbd 45%,#c58b78 75%,#f8d6c8)',
    stops: ['#8a5a4c', '#f0c2b0', '#c58b78', '#f8d6c8', '#7d4e41'],
    edge: '#6a4136',
    priceFactor: 1.2,
  },
}

// The four selectable finishes required by the brief.
export const SELECTABLE_FINISHES = ['chrome', 'black', 'gold', 'gunmetal']

// Ceramic / stone body palettes: [light, mid, dark]
export const CERAMICS = {
  white: { stops: ['#ffffff', '#eceef1', '#c9ced4'], edge: '#b4bac1' },
  matte: { stops: ['#f3f3f0', '#dfdfdb', '#c3c3bd'], edge: '#aaaaa3' },
  black: { stops: ['#4a4a4e', '#222225', '#0b0b0c'], edge: '#000000' },
  marble: { stops: ['#3c3c40', '#1e1e21', '#070708'], edge: '#000000' },
  terrazzo: { stops: ['#f4efe8', '#e3dcd1', '#c9c0b2'], edge: '#b0a697' },
  cream: { stops: ['#fffdf7', '#f1ece0', '#d6cfbe'], edge: '#c0b8a4' },
}
