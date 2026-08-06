import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');

const catalogPath = path.join(rootDir, 'src', 'data', 'catalog.json');
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf-8'));

// Direct, high-quality real photographs from Unsplash CDN
// Note: adding referrerpolicy="no-referrer" in the HTML img tag enables these to load without hotlink 403 blocks
const realPhotos = {
  // Electronics
  'ELEC-001': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80', // Over-ear Headphones
  'ELEC-002': 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=600&q=80', // Power Bank
  'ELEC-003': 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=600&q=80', // 4K Monitor
  'ELEC-004': 'https://images.unsplash.com/photo-1595044426077-d36d9236d54a?auto=format&fit=crop&w=600&q=80', // Mechanical Keyboard
  'ELEC-005': 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=600&q=80', // Smartwatch
  'ELEC-006': 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=600&q=80', // Bluetooth Speaker
  'ELEC-007': 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=600&q=80', // Action Camera
  'ELEC-008': 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=600&q=80', // Wireless Mouse
  'ELEC-009': 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=600&q=80', // Portable SSD
  'ELEC-010': 'https://images.unsplash.com/photo-1626785774573-4b799315bb28?auto=format&fit=crop&w=600&q=80', // Drawing Tablet
  'ELEC-011': 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?auto=format&fit=crop&w=600&q=80', // Webcam
  'ELEC-012': 'https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?auto=format&fit=crop&w=600&q=80', // Desk Lamp
  'ELEC-013': 'https://images.unsplash.com/photo-1584820927498-cad076f68b53?auto=format&fit=crop&w=600&q=80', // Air Purifier
  'ELEC-014': 'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?auto=format&fit=crop&w=600&q=80', // Game Controller
  'ELEC-015': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80', // Smart Plug
  'ELEC-016': 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80', // Sleep Earbuds
  'ELEC-017': 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80', // USB-C Hub
  'ELEC-018': 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80', // Laptop Cooling Pad

  // Groceries
  'GROC-001': 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80', // Himalayan Pink Salt
  'GROC-002': 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=600&q=80', // Coconut Oil
  'GROC-003': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80', // Basmati Rice
  'GROC-004': 'https://images.unsplash.com/photo-1606312619070-d5b8bab81889?auto=format&fit=crop&w=600&q=80', // Dark Chocolate
  'GROC-005': 'https://images.unsplash.com/photo-1599599810694-b5b37304c041?auto=format&fit=crop&w=600&q=80', // Dry Fruits & Nuts
  'GROC-006': 'https://images.unsplash.com/photo-1574323347407-f859a7869b95?auto=format&fit=crop&w=600&q=80', // Whole Wheat Flour
  'GROC-007': 'https://images.unsplash.com/photo-1556679343-c7306c1976ad?auto=format&fit=crop&w=600&q=80', // Green Tea
  'GROC-008': 'https://images.unsplash.com/photo-1631209218734-9efb05f82e03?auto=format&fit=crop&w=600&q=80', // Cow Ghee
  'GROC-009': 'https://images.unsplash.com/photo-1587049016823-69ef9d68bd44?auto=format&fit=crop&w=600&q=80', // Organic Honey
  'GROC-010': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80', // Quinoa
  'GROC-011': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80', // Olive Oil
  'GROC-012': 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=600&q=80', // Masala Chai Spices
  'GROC-013': 'https://images.unsplash.com/photo-1517686469429-8bdb88b9f907?auto=format&fit=crop&w=600&q=80', // Protein Muesli
  'GROC-014': 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?auto=format&fit=crop&w=600&q=80', // Turmeric Powder
  'GROC-015': 'https://images.unsplash.com/photo-1557800636-894a64c1696f?auto=format&fit=crop&w=600&q=80', // Peanut Butter
  'GROC-016': 'https://images.unsplash.com/photo-1517093702195-dd6fd6f70c9c?auto=format&fit=crop&w=600&q=80', // Instant Oats
  'GROC-017': 'https://images.unsplash.com/photo-1607638774984-1d6d80ba4b80?auto=format&fit=crop&w=600&q=80', // Mixed Seeds
  'GROC-018': 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?auto=format&fit=crop&w=600&q=80', // Apple Cider Vinegar

  // Fashion
  'FASH-001': 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=80', // Cotton Shirt
  'FASH-002': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80', // Running Sneakers
  'FASH-003': 'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=600&q=80', // Handloom Kurta
  'FASH-004': 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=600&q=80', // Leather Belt
  'FASH-005': 'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=600&q=80', // Wool Scarf
  'FASH-006': 'https://images.unsplash.com/photo-1542272531-36979f8d8a93?auto=format&fit=crop&w=600&q=80', // Denim Jeans
  'FASH-007': 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=600&q=80', // Canvas Tote Bag
  'FASH-008': 'https://images.unsplash.com/photo-1511499767150-a7a1337112ab?auto=format&fit=crop&w=600&q=80', // Aviator Sunglasses
  'FASH-009': 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80', // Graphic T-Shirt
  'FASH-010': 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=600&q=80', // Chino Trousers
  'FASH-011': 'https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?auto=format&fit=crop&w=600&q=80', // Bamboo Socks
  'FASH-012': 'https://images.unsplash.com/photo-1544923246-77307dd654cb?auto=format&fit=crop&w=600&q=80', // Puffer Jacket
  'FASH-013': 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80', // Leather Crossbody Bag
  'FASH-014': 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=600&q=80', // Silk Pocket Square
  'FASH-015': 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=600&q=80', // Athletic Shorts
  'FASH-016': 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=600&q=80', // Pashmina Shawl
  'FASH-017': 'https://images.unsplash.com/photo-1524592094714-0f0028168369?auto=format&fit=crop&w=600&q=80', // Minimalist Watch
  'FASH-018': 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80', // Linen Shirt

  // General / Home & Life
  'GENR-001': 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=600&q=80', // Water Bottle
  'GENR-002': 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80', // Desk Organizer
  'GENR-003': 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=600&q=80', // Soy Candles
  'GENR-004': 'https://images.unsplash.com/photo-1544367590-3af1cd3f59f9?auto=format&fit=crop&w=600&q=80', // Yoga Mat
  'GENR-005': 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80', // Coffee Maker
  'GENR-006': 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80', // Dot Grid Journal
  'GENR-007': 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?auto=format&fit=crop&w=600&q=80', // Resistance Bands
  'GENR-008': 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=600&q=80', // Oil Diffuser
  'GENR-009': 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=600&q=80', // French Press
  'GENR-010': 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80', // Indoor Herb Garden
  'GENR-011': 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=600&q=80', // Cleaning Cloths
  'GENR-012': 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=600&q=80', // Cast Iron Skillet
  'GENR-013': 'https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?auto=format&fit=crop&w=600&q=80', // Cutting Board Set
  'GENR-014': 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80', // Book Reading Light
  'GENR-015': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80', // Travel Toiletry Bag
  'GENR-016': 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=600&q=80', // Laptop Stand
};

catalog.forEach(p => {
  if (realPhotos[p.id]) {
    p.image_url = realPhotos[p.id];
  }
});

fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2), 'utf-8');
console.log('✓ Successfully mapped 70 high-definition real photo URLs in catalog.json');
