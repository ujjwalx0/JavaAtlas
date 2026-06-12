const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// Replace with your Supabase keys (found in App.jsx or supabaseClient.js)
const supabaseUrl = 'https://rexcckhxuoqxxtllfjie.supabase.co';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY; // I will extract this or pass it

const supabase = createClient(supabaseUrl, supabaseKey);

async function mergeAll() {
  console.log('Fetching all chapters...');
  const { data: chapters, error } = await supabase.from('chapters').select('*');
  if (error) throw error;

  for (let chapter of chapters) {
    let mergedMarkdown = '';

    for (let block of chapter.blocks) {
      if (block.type === 'chapter-header') {
        mergedMarkdown += `# ${block.title || ''}\n\n`;
        if (block.description) mergedMarkdown += `> ${block.description}\n\n`;
        if (block.badges && block.badges.length > 0) mergedMarkdown += `*Badges: ${block.badges.join(', ')}*\n\n`;
      } 
      else if (block.type === 'markdown') {
        mergedMarkdown += `${block.content}\n\n`;
      } 
      else if (block.type === 'topic-grid' || block.type === 'layout-grid') {
        if (block.cards) {
          block.cards.forEach(card => {
            if (card.title) mergedMarkdown += `### ${card.title}\n\n`;
            if (card.content) mergedMarkdown += `${card.content}\n\n`;
          });
        }
      } 
      else if (block.type === 'generic-grid') {
        if (block.columns) {
          block.columns.forEach(col => {
            mergedMarkdown += `${col}\n\n`;
          });
        }
      } 
      else if (block.type === 'qa') {
        mergedMarkdown += `### Q: ${block.question}\n\n**A:** ${block.answer}\n\n`;
      } 
      else if (block.type === 'diagram') {
        if (block.title) mergedMarkdown += `#### ${block.title}\n\n`;
        if (block.svg_url) {
          mergedMarkdown += `![Diagram](${block.svg_url})\n\n`;
        } else if (block.svg) {
          mergedMarkdown += `\`\`\`xml\n${block.svg}\n\`\`\`\n\n`;
        }
      } 
      else if (block.type === 'code') {
        mergedMarkdown += `${block.content}\n\n`;
      }
    }

    console.log(`Updating ${chapter.id}...`);
    // Overwrite the blocks array with a single markdown block!
    const newBlocks = [
      {
        type: 'markdown',
        content: mergedMarkdown.trim()
      }
    ];

    await supabase.from('chapters').update({ blocks: newBlocks }).eq('id', chapter.id);
  }
  
  console.log('Done!');
}

mergeAll().catch(console.error);
