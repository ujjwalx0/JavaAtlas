const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('C:\\\\Users\\\\sw\\\\.gemini\\\\antigravity\\\\scratch\\\\convert.js');
const WebSocket = require('ws');
require('dotenv').config({ path: __dirname + '/.env' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false },
  realtime: { transport: WebSocket } // Fix for Node 20
});

const chapterId = process.argv[2];
const mdFile = process.argv[3];

if (!chapterId || !mdFile) {
  console.error("Usage: node push_to_db.cjs <chapterId> <markdown_file_path>");
  process.exit(1);
}

try {
  const content = fs.readFileSync(mdFile, 'utf8');
  
  async function update() {
    const newBlocks = [{ type: 'markdown', content }];
    const { error } = await supabase.from('chapters').update({ blocks: newBlocks }).eq('id', chapterId);
    if (error) {
      console.error('Error updating:', error);
      process.exit(1);
    }
    console.log(`Successfully updated ${chapterId} in database.`);
  }
  
  update();
} catch (err) {
  console.error("Failed to read file or update db:", err);
  process.exit(1);
}
