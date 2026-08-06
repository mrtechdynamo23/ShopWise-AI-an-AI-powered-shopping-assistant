import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');

const catalogPath = path.join(rootDir, 'src', 'data', 'catalog.json');
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf-8'));

// High-definition real product photography links (Unsplash CDN)
const realPhotos = {
  // Electronics
  'ELEC-001': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
  'ELEC-002': 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600&auto=format&fit=crop&q=80',
  'ELEC-003': 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&auto=format&fit=crop&q=80',
  'ELEC-004': 'https://images.unsplash.com/photo-1595044426077-d36d9236d54a?w=600&auto=format&fit=crop&q=80',
  'ELEC-005': 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600&auto=format&fit=crop&q=80',
  'ELEC-006': 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&auto=format&fit=crop&q=80',
  'ELEC-007': 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&auto=format&fit=crop&q=80',
  'ELEC-008': 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&auto=format&fit=crop&q=80',
  'ELEC-009': 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=600&auto=format&fit=crop&q=80',
  'ELEC-010': 'https://images.unsplash.com/photo-1626785774573-4b799315bb28?w=600&auto=format&fit=crop&q=80',
  'ELEC-011': 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600&auto=format&fit=crop&q=80',
  'ELEC-012': 'https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?w=600&auto=format&fit=crop&q=80',
  'ELEC-013': 'https://images.unsplash.com/photo-1584820927498-cad076f68b53?w=600&auto=format&fit=crop&q=80',
  'ELEC-014': 'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?w=600&auto=format&fit=crop&q=80',
  'ELEC-015': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop&q=80',
  'ELEC-016': 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80',
  'ELEC-017': 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
  'ELEC-018': 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',

  // Groceries
  'GROC-001': 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=600&auto=format&fit=crop&q=80',
  'GROC-002': 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&auto=format&fit=crop&q=80',
  'GROC-003': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80',
  'GROC-004': 'https://images.unsplash.com/photo-1606312619070-d5b8bab81889?w=600&auto=format&fit=crop&q=80',
  'GROC-005': 'https://images.unsplash.com/photo-1599599810694-b5b37304c041?w=600&auto=format&fit=crop&q=80',
  'GROC-006': 'https://images.unsplash.com/photo-1574323347407-f859a7869b95?w=600&auto=format&fit=crop&q=80',
  'GROC-007': 'https://images.unsplash.com/photo-1556679343-c7306c1976ad?w=600&auto=format&fit=crop&q=80',
  'GROC-008': 'https://images.unsplash.com/photo-1631209218734-9efb05f82e03?w=600&auto=format&fit=crop&q=80',
  'GROC-009': 'https://images.unsplash.com/photo-1587049016823-69ef9d68bd44?w=600&auto=format&fit=crop&q=80',
  'GROC-010': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80',
  'GROC-011': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80',
  'GROC-012': 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=600&auto=format&fit=crop&q=80',
  'GROC-013': 'https://images.unsplash.com/photo-1517686469429-8bdb88b9f907?w=600&auto=format&fit=crop&q=80',
  'GROC-014': 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=600&auto=format&fit=crop&q=80',
  'GROC-015': 'https://images.unsplash.com/photo-1557800636-894a64c1696f?w=600&auto=format&fit=crop&q=80',
  'GROC-016': 'https://images.unsplash.com/photo-1517093702195-dd6fd6f70c9c?w=600&auto=format&fit=crop&q=80',
  'GROC-017': 'https://images.unsplash.com/photo-1607638774984-1d6d80ba4b80?w=600&auto=format&fit=crop&q=80',
  'GROC-018': 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=600&auto=format&fit=crop&q=80',

  // Fashion
  'FASH-001': 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&auto=format&fit=crop&q=80',
  'FASH-002': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
  'FASH-003': 'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=600&auto=format&fit=crop&q=80',
  'FASH-004': 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=600&auto=format&fit=crop&q=80',
  'FASH-005': 'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=600&auto=format&fit=crop&q=80',
  'FASH-006': 'https://images.unsplash.com/photo-1542272531-36979f8d8a93?w=600&auto=format&fit=crop&q=80',
  'FASH-007': 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=600&auto=format&fit=crop&q=80',
  'FASH-008': 'https://images.unsplash.com/photo-1511499767150-a7a1337112ab?w=600&auto=format&fit=crop&q=80',
  'FASH-009': 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80',
  'FASH-010': 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&auto=format&fit=crop&q=80',
  'FASH-011': 'https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?w=600&auto=format&fit=crop&q=80',
  'FASH-012': 'https://images.unsplash.com/photo-1544923246-77307dd654cb?w=600&auto=format&fit=crop&q=80',
  'FASH-013': 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=80',
  'FASH-014': 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600&auto=format&fit=crop&q=80',
  'FASH-015': 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=600&auto=format&fit=crop&q=80',
  'FASH-016': 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?w=600&auto=format&fit=crop&q=80',
  'FASH-017': 'https://images.unsplash.com/photo-1524592094714-0f0028168369?w=600&auto=format&fit=crop&q=80',
  'FASH-018': 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80',

  // General / Home & Life
  'GENR-001': 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80',
  'GENR-002': 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&auto=format&fit=crop&q=80',
  'GENR-003': 'https://images.unsplash.com/photo-1603006905003-be475563bc59?w=600&auto=format&fit=crop&q=80',
  'GENR-004': 'https://images.unsplash.com/photo-1544367590-3af1cd3f59f9?w=600&auto=format&fit=crop&q=80',
  'GENR-005': 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80',
  'GENR-006': 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
  'GENR-007': 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=600&auto=format&fit=crop&q=80',
  'GENR-008': 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=600&auto=format&fit=crop&q=80',
  'GENR-009': 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?w=600&auto=format&fit=crop&q=80',
  'GENR-010': 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=600&auto=format&fit=crop&q=80',
  'GENR-011': 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?w=600&auto=format&fit=crop&q=80',
  'GENR-012': 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=600&auto=format&fit=crop&q=80',
  'GENR-013': 'https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=600&auto=format&fit=crop&q=80',
  'GENR-014': 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
  'GENR-015': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80',
  'GENR-016': 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&auto=format&fit=crop&q=80',
};

let count = 0;
catalog.forEach(p => {
  if (realPhotos[p.id]) {
    p.image_url = realPhotos[p.id];
    count++;
  }
});

fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2), 'utf-8');
console.log(`✓ Mapped ${count} real photograph URLs to catalog.json`);
