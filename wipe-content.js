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

async function run() {
  console.log('Fetching all chapters from DB...');
  const res = await fetch(`${URL_}/rest/v1/chapters?select=*`, { headers: HDRS });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const chapters = await res.json();
  
  console.log(`Found ${chapters.length} chapters in DB.`);

  for (const chapter of chapters) {
    if (!chapter.blocks) continue;

    // Filter to KEEP ONLY 'diagram' blocks (which contain SVGs) or 'chapter-header' if we want to keep titles?
    // User said: "only svg rkhh okie baki sab gayb krdre"
    const svgBlocks = chapter.blocks.filter(b => b.type === 'diagram');
    
    console.log(`Chapter ${chapter.id}: Keeping ${svgBlocks.length} SVG blocks, deleting the rest.`);
    
    // Update the chapter in DB
    const updateRes = await fetch(`${URL_}/rest/v1/chapters?id=eq.${chapter.id}`, {
      method: 'PATCH',
      headers: HDRS,
      body: JSON.stringify({ blocks: svgBlocks })
    });
    
    if (!updateRes.ok) {
      console.error(`Failed to update ${chapter.id}: ${await updateRes.text()}`);
    }
  }

  // Now delete all JSON files in public/chapters
  const chaptersDir = path.join(__dir, 'public', 'chapters');
  if (fs.existsSync(chaptersDir)) {
    const files = fs.readdirSync(chaptersDir);
    for (const file of files) {
      if (file.endsWith('.json')) {
        // Wait, maybe we should extract SVGs from local files too just in case they aren't in DB?
        const localPath = path.join(chaptersDir, file);
        try {
          const localData = JSON.parse(fs.readFileSync(localPath, 'utf-8'));
          if (localData.blocks) {
            const localSvgs = localData.blocks.filter(b => b.type === 'diagram');
            if (localSvgs.length > 0) {
               // save them temporarily so we don't lose them
               const backupPath = path.join(__dir, 'svg_backup', file);
               if (!fs.existsSync(path.join(__dir, 'svg_backup'))) {
                 fs.mkdirSync(path.join(__dir, 'svg_backup'));
               }
               fs.writeFileSync(backupPath, JSON.stringify({ blocks: localSvgs }, null, 2));
               console.log(`Backed up SVGs from ${file} to svg_backup/`);
            }
          }
        } catch(e) {
          console.error(`Error reading ${file}: ${e.message}`);
        }
        
        fs.unlinkSync(localPath);
        console.log(`Deleted local file: ${file}`);
      }
    }
  }

  console.log('Database wiped of content (kept SVGs) and local JSON files deleted.');
}

run().catch(console.error);
