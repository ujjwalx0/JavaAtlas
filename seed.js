/**
 * seed.js — Seeds a single chapter (ch-overview) from /public/chapters into Supabase.
 * Also re-usable for any single chapter by editing the CHAPTER constant below.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.VITE_SUPABASE_ANON_KEY;

const CHAPTER = {
  id: 'ch-overview',
  title: 'Pro Engineer Handbook — Overview & Roadmap',
  category: 'Getting Started',
  tier: 'free',
  is_published: true,
  order_index: 0,
};

async function main() {
  const filePath = path.join(__dirname, 'public', 'chapters', `${CHAPTER.id}.json`);
  const raw = fs.readFileSync(filePath, 'utf-8');
  const { blocks } = JSON.parse(raw);

  const chapter = { ...CHAPTER, blocks };

  const res = await fetch(`${SUPABASE_URL}/rest/v1/chapters`, {
    method: 'POST',
    headers: {
      'apikey':        SUPABASE_KEY,
      'Authorization': `Bearer ${SUPABASE_KEY}`,
      'Content-Type':  'application/json',
      'Prefer':        'resolution=merge-duplicates',
    },
    body: JSON.stringify(chapter),
  });

  if (res.ok) {
    console.log(`✅  Seeded: ${CHAPTER.id}`);
  } else {
    console.error(`❌  Error:`, await res.text());
  }
}

main();
