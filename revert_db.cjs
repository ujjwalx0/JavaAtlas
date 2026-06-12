const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env");
  process.exit(1);
}

globalThis.WebSocket = require('ws');
const supabase = createClient(supabaseUrl, supabaseKey);

async function revertDatabase() {
  const chaptersDir = path.join(__dirname, 'public', 'chapters');
  
  if (!fs.existsSync(chaptersDir)) {
    console.error(`Directory not found: ${chaptersDir}`);
    return;
  }
  
  const files = fs.readdirSync(chaptersDir).filter(f => f.endsWith('.json'));
  console.log(`Found ${files.length} original JSON backups. Reverting database...`);
  
  for (const file of files) {
    const chapterId = file.replace('.json', '');
    const filePath = path.join(chaptersDir, file);
    
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const blocks = JSON.parse(content);
      
      console.log(`Reverting ${chapterId} to original ${blocks.length} blocks...`);
      
      const { error } = await supabase
        .from('chapters')
        .update({ blocks: blocks })
        .eq('id', chapterId);
        
      if (error) {
        console.error(`❌ Failed to revert ${chapterId}:`, error.message);
      } else {
        console.log(`✅ Success for ${chapterId}`);
      }
    } catch (e) {
      console.error(`❌ Error parsing ${file}:`, e.message);
    }
  }
  console.log('All available chapters reverted to original JSON format!');
}

revertDatabase();
