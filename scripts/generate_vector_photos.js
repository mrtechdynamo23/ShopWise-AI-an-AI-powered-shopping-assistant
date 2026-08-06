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

// Generate detailed, professional vector product photography artwork (NO EMOJIS)
function buildProductVectorArtwork(product) {
  const { id, name, category } = product;

  // Background and studio lighting styles
  let studioBg = '#f1f5f9';
  let accentColor = '#3b82f6';
  let categoryLabel = category.toUpperCase();

  if (category === 'electronics') {
    studioBg = '#0f172a';
    accentColor = '#60a5fa';
  } else if (category === 'groceries') {
    studioBg = '#064e3b';
    accentColor = '#34d399';
  } else if (category === 'fashion') {
    studioBg = '#831843';
    accentColor = '#f472b6';
  } else {
    studioBg = '#78350f';
    accentColor = '#fbbf24';
  }

  // Draw realistic product vector graphics based on product ID / category
  let graphicSvg = '';

  if (id === 'ELEC-001') {
    // Headphones
    graphicSvg = `
      <g transform="translate(300, 180)">
        <path d="M -90 20 A 100 100 0 0 1 90 20" fill="none" stroke="#e2e8f0" stroke-width="16" stroke-linecap="round"/>
        <path d="M -80 0 A 85 85 0 0 1 80 0" fill="none" stroke="#3b82f6" stroke-width="6"/>
        <!-- Left Earcup -->
        <rect x="-115" y="10" width="35" height="75" rx="16" fill="#1e293b" stroke="#64748b" stroke-width="3"/>
        <rect x="-105" y="20" width="15" height="55" rx="8" fill="#3b82f6" opacity="0.6"/>
        <!-- Right Earcup -->
        <rect x="80" y="10" width="35" height="75" rx="16" fill="#1e293b" stroke="#64748b" stroke-width="3"/>
        <rect x="90" y="20" width="15" height="55" rx="8" fill="#3b82f6" opacity="0.6"/>
        <!-- Cushion padding -->
        <rect x="-122" y="18" width="10" height="58" rx="5" fill="#94a3b8"/>
        <rect x="112" y="18" width="10" height="58" rx="5" fill="#94a3b8"/>
      </g>`;
  } else if (id === 'ELEC-002') {
    // Power Bank
    graphicSvg = `
      <g transform="translate(300, 180)">
        <rect x="-65" y="-85" width="130" height="170" rx="18" fill="#1e293b" stroke="#475569" stroke-width="3"/>
        <rect x="-55" y="-75" width="110" height="150" rx="12" fill="#0f172a"/>
        <!-- Ports -->
        <rect x="-35" y="-65" width="20" height="8" rx="2" fill="#38bdf8"/>
        <rect x="-5" y="-65" width="20" height="8" rx="2" fill="#38bdf8"/>
        <rect x="25" y="-65" width="12" height="8" rx="2" fill="#64748b"/>
        <!-- LED Indicators -->
        <circle cx="-30" y="45" r="4" fill="#38bdf8"/>
        <circle cx="-10" y="45" r="4" fill="#38bdf8"/>
        <circle cx="10" y="45" r="4" fill="#38bdf8"/>
        <circle cx="30" y="45" r="4" fill="#475569"/>
        <text x="0" y="15" font-family="sans-serif" font-size="14" font-weight="bold" fill="#94a3b8" text-anchor="middle">20000 mAh</text>
      </g>`;
  } else if (id === 'ELEC-003') {
    // Monitor
    graphicSvg = `
      <g transform="translate(300, 175)">
        <!-- Screen Frame -->
        <rect x="-150" y="-95" width="300" height="170" rx="8" fill="#1e293b" stroke="#475569" stroke-width="4"/>
        <!-- Screen Display Gradient -->
        <rect x="-142" y="-87" width="284" height="154" rx="4" fill="url(#screenGrad)"/>
        <!-- Stand Base -->
        <path d="M -20 75 L 20 75 L 30 115 L -30 115 Z" fill="#475569"/>
        <rect x="-60" y="110" width="120" height="8" rx="4" fill="#64748b"/>
      </g>`;
  } else if (id === 'ELEC-004') {
    // Keyboard
    graphicSvg = `
      <g transform="translate(300, 180)">
        <rect x="-140" y="-55" width="280" height="110" rx="12" fill="#1e293b" stroke="#3b82f6" stroke-width="3"/>
        <!-- Key Rows -->
        <g fill="#334155" stroke="#0f172a" stroke-width="1.5" rx="3">
          <rect x="-130" y="-45" width="240" height="18" rx="3"/>
          <rect x="-130" y="-23" width="250" height="18" rx="3"/>
          <rect x="-130" y="-1" width="235" height="18" rx="3"/>
          <rect x="-130" y="21" width="220" height="18" rx="3"/>
          <!-- Spacebar -->
          <rect x="-50" y="43" width="110" height="14" rx="3" fill="#3b82f6"/>
        </g>
      </g>`;
  } else if (id === 'ELEC-005') {
    // Smartwatch
    graphicSvg = `
      <g transform="translate(300, 180)">
        <!-- Strap -->
        <rect x="-25" y="-105" width="50" height="210" rx="10" fill="#334155"/>
        <!-- Watch Case -->
        <rect x="-45" y="-55" width="90" height="110" rx="28" fill="#0f172a" stroke="#64748b" stroke-width="4"/>
        <rect x="-37" y="-47" width="74" height="94" rx="20" fill="#1e293b"/>
        <!-- Screen Content -->
        <path d="M -25 10 Q -10 -20 0 5 T 25 -10" fill="none" stroke="#38bdf8" stroke-width="3"/>
        <text x="0" y="-15" font-family="sans-serif" font-size="20" font-weight="bold" fill="#ffffff" text-anchor="middle">10:42</text>
        <circle cx="15" y="25" r="5" fill="#ef4444"/>
      </g>`;
  } else if (id === 'FASH-001') {
    // Cotton Shirt
    graphicSvg = `
      <g transform="translate(300, 180)">
        <!-- Shirt Body -->
        <path d="M -80 -60 L -120 0 L -80 20 L -80 100 L 80 100 L 80 20 L 120 0 L 80 -60 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
        <!-- Collar -->
        <path d="M -40 -60 L 0 -20 L 40 -60 L 25 -70 L 0 -55 L -25 -70 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
        <!-- Placket & Buttons -->
        <line x1="0" y1="-20" x2="0" y2="100" stroke="#cbd5e1" stroke-width="2"/>
        <circle cx="0" cy="0" r="3" fill="#94a3b8"/>
        <circle cx="0" cy="30" r="3" fill="#94a3b8"/>
        <circle cx="0" cy="60" r="3" fill="#94a3b8"/>
        <!-- Pocket -->
        <rect x="-55" y="10" width="30" height="35" rx="3" fill="none" stroke="#cbd5e1" stroke-width="2"/>
      </g>`;
  } else if (id === 'FASH-002') {
    // Sneakers
    graphicSvg = `
      <g transform="translate(300, 180)">
        <!-- Sole -->
        <path d="M -110 50 L 110 50 C 125 50 125 70 100 70 L -100 70 C -120 70 -120 50 -110 50 Z" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/>
        <!-- Upper Body -->
        <path d="M -105 50 C -90 10 -40 -20 0 -20 C 30 -20 60 10 95 35 L 105 50 Z" fill="#ec4899" stroke="#be185d" stroke-width="3"/>
        <!-- Heel Counter -->
        <path d="M -105 50 C -100 20 -70 10 -60 50 Z" fill="#831843"/>
        <!-- Laces -->
        <line x1="-15" y1="-5" x2="15" y2="15" stroke="#ffffff" stroke-width="3"/>
        <line x1="-5" y1="-15" x2="25" y2="5" stroke="#ffffff" stroke-width="3"/>
        <line x1="5" y1="-25" x2="35" y2="-5" stroke="#ffffff" stroke-width="3"/>
      </g>`;
  } else if (id === 'GROC-003') {
    // Basmati Rice Bag
    graphicSvg = `
      <g transform="translate(300, 180)">
        <!-- Sack Body -->
        <path d="M -75 -60 C -75 -75 75 -75 75 -60 L 85 80 C 85 95 -85 95 -85 80 Z" fill="#fef3c7" stroke="#d97706" stroke-width="3"/>
        <!-- Stitched Top -->
        <path d="M -75 -60 Q 0 -50 75 -60" fill="none" stroke="#b45309" stroke-width="4" stroke-dasharray="6,4"/>
        <!-- Label Badge -->
        <rect x="-55" y="-20" width="110" height="70" rx="8" fill="#047857"/>
        <text x="0" y="5" font-family="sans-serif" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">BASMATI</text>
        <text x="0" y="25" font-family="sans-serif" font-size="12" font-weight="bold" fill="#fef3c7" text-anchor="middle">RICE 5KG</text>
      </g>`;
  } else if (id === 'GROC-004') {
    // Dark Chocolate Bar
    graphicSvg = `
      <g transform="translate(300, 180)">
        <!-- Outer Wrapper -->
        <rect x="-80" y="-50" width="160" height="100" rx="6" fill="#451a03" stroke="#78350f" stroke-width="3"/>
        <!-- Inner Foil peeking -->
        <polygon points="-80,-50 20,-50 -20,-10 -80,-10" fill="#e2e8f0"/>
        <!-- Chocolate Grids -->
        <g fill="#290e02" stroke="#451a03" stroke-width="2">
          <rect x="-10" y="-40" width="35" height="35" rx="3"/>
          <rect x="30" y="-40" width="35" height="35" rx="3"/>
          <rect x="-55" y="5" width="35" height="35" rx="3"/>
          <rect x="-10" y="5" width="35" height="35" rx="3"/>
          <rect x="30" y="5" width="35" height="35" rx="3"/>
        </g>
      </g>`;
  } else if (id === 'GENR-001') {
    // Stainless Steel Bottle
    graphicSvg = `
      <g transform="translate(300, 180)">
        <!-- Bottle Body -->
        <rect x="-40" y="-60" width="80" height="140" rx="16" fill="url(#metalGrad)" stroke="#64748b" stroke-width="3"/>
        <!-- Neck -->
        <rect x="-22" y="-90" width="44" height="30" rx="6" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>
        <!-- Cap with Loop -->
        <rect x="-26" y="-105" width="52" height="18" rx="6" fill="#1e293b"/>
        <path d="M -12 -105 C -12 -120 12 -120 12 -105" fill="none" stroke="#1e293b" stroke-width="5"/>
        <!-- Highlight -->
        <rect x="-25" y="-50" width="12" height="120" rx="6" fill="#ffffff" opacity="0.3"/>
      </g>`;
  } else {
    // Generic high-finish commercial product silhouette drawing for all other IDs
    graphicSvg = `
      <g transform="translate(300, 175)">
        <rect x="-90" y="-70" width="180" height="140" rx="20" fill="rgba(255,255,255,0.12)" stroke="${accentColor}" stroke-width="3"/>
        <circle cx="0" cy="-10" r="45" fill="${accentColor}" opacity="0.3"/>
        <path d="M -40 25 L 40 25 L 25 45 L -25 45 Z" fill="${accentColor}"/>
        <circle cx="0" cy="-10" r="28" fill="#ffffff" opacity="0.9"/>
        <path d="M -12 -10 L 12 -10 M 0 -22 L 0 2" stroke="${studioBg}" stroke-width="4" stroke-linecap="round"/>
      </g>`;
  }

  // Safe XML name string
  const safeTitle = name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const words = safeTitle.split(' ');
  let l1 = words.slice(0, Math.ceil(words.length / 2)).join(' ');
  let l2 = words.slice(Math.ceil(words.length / 2)).join(' ');
  if (!l2) { l1 = safeTitle; l2 = ''; }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="600" height="450">
  <defs>
    <linearGradient id="studioGrad-${id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${studioBg}" />
      <stop offset="100%" stop-color="#090d16" />
    </linearGradient>
    <linearGradient id="screenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3b82f6" />
      <stop offset="50%" stop-color="#8b5cf6" />
      <stop offset="100%" stop-color="#ec4899" />
    </linearGradient>
    <linearGradient id="metalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#94a3b8" />
      <stop offset="50%" stop-color="#f8fafc" />
      <stop offset="100%" stop-color="#64748b" />
    </linearGradient>
    <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#000000" flood-opacity="0.5"/>
    </filter>
  </defs>

  <!-- Studio Surface Backdrop -->
  <rect width="600" height="450" fill="url(#studioGrad-${id})" />
  
  <!-- Subtle Studio Spotlight -->
  <ellipse cx="300" cy="180" rx="200" ry="140" fill="${accentColor}" opacity="0.12" />

  <!-- Floor Reflection Shadow -->
  <ellipse cx="300" cy="275" rx="140" ry="22" fill="#000000" opacity="0.4" filter="url(#softShadow)" />

  <!-- Vector Product Illustration (NO EMOJIS) -->
  <g filter="url(#softShadow)">
    ${graphicSvg}
  </g>

  <!-- Category Tag -->
  <rect x="220" y="28" width="160" height="28" rx="14" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.25)" stroke-width="1.5" />
  <text x="300" y="47" font-family="system-ui, sans-serif" font-size="11" font-weight="800" fill="#ffffff" letter-spacing="2" text-anchor="middle">${categoryLabel}</text>

  <!-- Bottom Title Banner -->
  <rect x="30" y="325" width="540" height="95" rx="16" fill="rgba(15, 23, 42, 0.85)" stroke="rgba(255, 255, 255, 0.15)" stroke-width="1.5" />
  <text x="300" y="362" font-family="system-ui, sans-serif" font-size="20" font-weight="800" fill="#ffffff" text-anchor="middle">${l1}</text>
  ${l2 ? `<text x="300" y="392" font-family="system-ui, sans-serif" font-size="15" font-weight="500" fill="${accentColor}" text-anchor="middle">${l2}</text>` : ''}
</svg>`;
}

let count = 0;
catalog.forEach(p => {
  const svgContent = buildProductVectorArtwork(p);
  const filePath = path.join(imgDir, `${p.id}.svg`);
  fs.writeFileSync(filePath, svgContent, 'utf-8');
  p.image_url = `/images/${p.id}.svg`;
  count++;
});

fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2), 'utf-8');
console.log(`✓ Generated ${count} vector product illustrations (NO EMOJIS) in public/images/ and updated catalog.json`);
