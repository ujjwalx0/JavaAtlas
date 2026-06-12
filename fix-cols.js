/**
 * fix-cols.js — Quick fix: convert cols:"auto" → 2 across all chapter JSONs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.join(__dirname, 'public', 'chapters');

let total = 0;
for (const file of fs.readdirSync(DIR).filter(f => f.endsWith('.json'))) {
  const fp = path.join(DIR, file);
  let raw = fs.readFileSync(fp, 'utf-8');
  const fixed = raw.replace(/"cols"\s*:\s*"auto"/g, '"cols": 2');
  if (fixed !== raw) {
    fs.writeFileSync(fp, fixed, 'utf-8');
    console.log(`  ✅ Fixed cols in: ${file}`);
    total++;
  }
}
console.log(`\nFixed ${total} files.`);
