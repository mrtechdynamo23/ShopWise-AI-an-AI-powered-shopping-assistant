import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');

const imgDir = path.join(rootDir, 'public', 'images');
if (!fs.existsSync(imgDir)) {
  fs.mkdirSync(imgDir, { recursive: true });
}

const catalogPath = path.join(rootDir, 'src', 'data', 'catalog.json');
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf-8'));

function generateProductSVG(product) {
  const name = product.name;
  const id = product.id;
  const category = product.category;

  let bg1 = '#1e1b4b', bg2 = '#4c1d95', accent = '#8b5cf6', icon = '🛍️';

  if (category === 'electronics') {
    bg1 = '#0f172a'; bg2 = '#1e3a8a'; accent = '#3b82f6'; icon = '⚡';
    if (id.includes('001')) icon = '🎧';
    else if (id.includes('002')) icon = '🔋';
    else if (id.includes('003')) icon = '🖥️';
    else if (id.includes('004')) icon = '⌨️';
    else if (id.includes('005')) icon = '⌚';
    else if (id.includes('006')) icon = '🔊';
    else if (id.includes('007')) icon = '📷';
    else if (id.includes('008')) icon = '🖱️';
    else if (id.includes('009')) icon = '💾';
    else if (id.includes('010')) icon = '🎨';
    else if (id.includes('011')) icon = '📹';
    else if (id.includes('012')) icon = '💡';
    else if (id.includes('013')) icon = '🌬️';
    else if (id.includes('014')) icon = '🎮';
    else if (id.includes('015')) icon = '🔌';
    else if (id.includes('016')) icon = '🎵';
    else if (id.includes('017')) icon = '🛜';
    else if (id.includes('018')) icon = '❄️';
  } else if (category === 'groceries') {
    bg1 = '#064e3b'; bg2 = '#047857'; accent = '#10b981'; icon = '🌿';
    if (id.includes('001')) icon = '🧂';
    else if (id.includes('002')) icon = '🥥';
    else if (id.includes('003')) icon = '🌾';
    else if (id.includes('004')) icon = '🍫';
    else if (id.includes('005')) icon = '🥜';
    else if (id.includes('006')) icon = '🍞';
    else if (id.includes('007')) icon = '🍵';
    else if (id.includes('008')) icon = '🧈';
    else if (id.includes('009')) icon = '🍯';
    else if (id.includes('010')) icon = '🥣';
    else if (id.includes('011')) icon = '🫒';
    else if (id.includes('012')) icon = '☕';
    else if (id.includes('013')) icon = '🥣';
    else if (id.includes('014')) icon = '🟡';
    else if (id.includes('015')) icon = '🥜';
    else if (id.includes('016')) icon = '🌾';
    else if (id.includes('017')) icon = '🌱';
    else if (id.includes('018')) icon = '🍎';
  } else if (category === 'fashion') {
    bg1 = '#831843'; bg2 = '#be185d'; accent = '#ec4899'; icon = '✨';
    if (id.includes('001')) icon = '👔';
    else if (id.includes('002')) icon = '👟';
    else if (id.includes('003')) icon = '🥋';
    else if (id.includes('004')) icon = '🩲';
    else if (id.includes('005')) icon = '🧣';
    else if (id.includes('006')) icon = '👖';
    else if (id.includes('007')) icon = '👜';
    else if (id.includes('008')) icon = '🕶️';
    else if (id.includes('009')) icon = '👕';
    else if (id.includes('010')) icon = '👖';
    else if (id.includes('011')) icon = '🧦';
    else if (id.includes('012')) icon = '🧥';
    else if (id.includes('013')) icon = '👝';
    else if (id.includes('014')) icon = '👔';
    else if (id.includes('015')) icon = '🩳';
    else if (id.includes('016')) icon = '🧣';
    else if (id.includes('017')) icon = '⌚';
    else if (id.includes('018')) icon = '👕';
  } else {
    bg1 = '#78350f'; bg2 = '#b45309'; accent = '#f59e0b'; icon = '🏡';
    if (id.includes('001')) icon = '🧴';
    else if (id.includes('002')) icon = '🗄️';
    else if (id.includes('003')) icon = '🕯️';
    else if (id.includes('004')) icon = '🧘';
    else if (id.includes('005')) icon = '☕';
    else if (id.includes('006')) icon = '📓';
    else if (id.includes('007')) icon = '🏋️';
    else if (id.includes('008')) icon = '🛢️';
    else if (id.includes('009')) icon = '🫖';
    else if (id.includes('010')) icon = '🪴';
    else if (id.includes('011')) icon = '🧽';
    else if (id.includes('012')) icon = '🍳';
    else if (id.includes('013')) icon = '🪵';
    else if (id.includes('014')) icon = '💡';
    else if (id.includes('015')) icon = '🧳';
    else if (id.includes('016')) icon = '💻';
  }

  const safeName = name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  
  const words = safeName.split(' ');
  let line1 = words.slice(0, Math.ceil(words.length / 2)).join(' ');
  let line2 = words.slice(Math.ceil(words.length / 2)).join(' ');
  if (!line2) { line1 = safeName; line2 = ''; }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="600" height="450">
  <defs>
    <linearGradient id="grad-${id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bg1}" />
      <stop offset="100%" stop-color="${bg2}" />
    </linearGradient>
    <filter id="glow-${id}" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="15" flood-color="${accent}" flood-opacity="0.4"/>
    </filter>
  </defs>

  <!-- Background Card -->
  <rect width="600" height="450" fill="url(#grad-${id})" />
  
  <!-- Subtle Grid Overlay -->
  <g opacity="0.08" stroke="#ffffff" stroke-width="1">
    <line x1="0" y1="90" x2="600" y2="90" />
    <line x1="0" y1="180" x2="600" y2="180" />
    <line x1="0" y1="270" x2="600" y2="270" />
    <line x1="0" y1="360" x2="600" y2="360" />
    <line x1="120" y1="0" x2="120" y2="450" />
    <line x1="240" y1="0" x2="240" y2="450" />
    <line x1="360" y1="0" x2="360" y2="450" />
    <line x1="480" y1="0" x2="480" y2="450" />
  </g>

  <!-- Glowing Backdrop Circle -->
  <circle cx="300" cy="170" r="110" fill="${accent}" opacity="0.25" filter="url(#glow-${id})" />
  <circle cx="300" cy="170" r="80" fill="#ffffff" opacity="0.12" />

  <!-- Central Product Icon -->
  <text x="300" y="195" font-size="95" text-anchor="middle" dominant-baseline="middle">${icon}</text>

  <!-- Category Tag -->
  <rect x="230" y="35" width="140" height="30" rx="15" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.35)" stroke-width="1.5" />
  <text x="300" y="55" font-family="system-ui, sans-serif" font-size="12" font-weight="800" fill="#ffffff" letter-spacing="2" text-anchor="middle">${category.toUpperCase()}</text>

  <!-- Product Title Card Banner -->
  <rect x="30" y="315" width="540" height="100" rx="16" fill="rgba(15, 23, 42, 0.75)" stroke="rgba(255, 255, 255, 0.2)" stroke-width="1.5" />
  
  <text x="300" y="355" font-family="system-ui, sans-serif" font-size="22" font-weight="800" fill="#ffffff" text-anchor="middle">${line1}</text>
  ${line2 ? `<text x="300" y="388" font-family="system-ui, sans-serif" font-size="16" font-weight="600" fill="rgba(255,255,255,0.85)" text-anchor="middle">${line2}</text>` : ''}
</svg>`;
}

let count = 0;
catalog.forEach(p => {
  const svgContent = generateProductSVG(p);
  const filePath = path.join(imgDir, `${p.id}.svg`);
  fs.writeFileSync(filePath, svgContent, 'utf-8');
  p.image_url = `/images/${p.id}.svg`;
  count++;
});

fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2), 'utf-8');
console.log(`✓ Successfully generated ${count} local SVG product images in public/images/ and updated catalog.json`);
