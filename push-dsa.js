import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
dotenv.config();

const __dir = path.dirname(fileURLToPath(import.meta.url));

const URL_ = process.env.VITE_SUPABASE_URL;
const KEY  = process.env.VITE_SUPABASE_ANON_KEY;
const HDRS = {
  'Content-Type': 'application/json',
  'apikey': KEY,
  'Authorization': `Bearer ${KEY}`,
  'Prefer': 'resolution=merge-duplicates',
};

async function upsert(chapter) {
  const res = await fetch(`${URL_}/rest/v1/chapters`, {
    method: 'POST', headers: HDRS, body: JSON.stringify(chapter),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
}

async function run() {
  const rawFile = JSON.parse(fs.readFileSync(path.join(__dir, 'public/chapters/ch-dsa-part1.json'), 'utf-8'));
  
  const chapter = {
    id: 'ch-dsa-part1',
    title: rawFile.blocks[0].title.replace('Chapter 7: ', ''),
    category: 'Data Structures & Algorithms',
    tier: 'free',
    is_published: true,
    order_index: 7,
    blocks: rawFile.blocks
  };

  console.log('Pushing ch-dsa-part1 to Supabase...');
  await upsert(chapter);
  console.log('Successfully pushed!');
}

run().catch(console.error);
