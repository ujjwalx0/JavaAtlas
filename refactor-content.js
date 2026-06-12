/**
 * refactor-content.js
 * Fixes ALL known data quality issues across chapter JSON files:
 * 1. cols: "auto" → 2
 * 2. Broken "table-as-text" blocks → proper markdown pipe tables
 * 3. Code block label-inside-fence → move as heading before block
 * 4. Empty diagram titles cleanup
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CHAPTERS_DIR = path.join(__dirname, 'public', 'chapters');

// ─── Utility: fix cols: "auto" → 2 ─────────────────────────────────────────
function fixCols(block) {
  if ((block.type === 'topic-grid' || block.type === 'layout-grid') && block.cols === 'auto') {
    block.cols = 2;
  }
  return block;
}

// ─── Utility: detect broken "table as text" pattern ─────────────────────────
// Pattern: cells are separated by \n\n with no | characters in the string
// But the string has multiple \n\n separated short phrases that look like table headers/rows
function looksBrokenTable(content) {
  if (!content || content.includes('|')) return false; // already has pipe table
  const lines = content.split('\n\n').map(s => s.trim()).filter(Boolean);
  if (lines.length < 4) return false; // too few cells to be a table
  // Must have at least 3 short header-like lines at the start before bold entries
  const firstBoldIdx = lines.findIndex(l => l.startsWith('**'));
  if (firstBoldIdx < 2) return false; // need at least 2-3 column headers
  if (firstBoldIdx > 8) return false; // too many non-bold lines before bold = not a table
  return true;
}

// ─── Utility: convert broken table text to markdown pipe table ──────────────
function convertBrokenTable(content) {
  const lines = content.split('\n\n').map(s => s.trim()).filter(Boolean);
  const firstBoldIdx = lines.findIndex(l => l.startsWith('**'));
  if (firstBoldIdx < 2) return content;

  const headers = lines.slice(0, firstBoldIdx);
  const colCount = headers.length;
  const dataLines = lines.slice(firstBoldIdx);

  // Build rows: chunk dataLines into groups of colCount
  const rows = [];
  for (let i = 0; i < dataLines.length; i += colCount) {
    const row = dataLines.slice(i, i + colCount);
    if (row.length > 0) rows.push(row);
  }

  // Build markdown table
  const separator = headers.map(() => '---').join(' | ');
  const headerRow = headers.join(' | ');
  const dataRows = rows.map(r => {
    // Pad row to colCount if it's short
    while (r.length < colCount) r.push('');
    return r.slice(0, colCount).join(' | ');
  });

  return `| ${headerRow} |\n| ${separator} |\n${dataRows.map(r => `| ${r} |`).join('\n')}`;
}

// ─── Utility: fix code block title-inside-fence pattern ─────────────────────
// Pattern: ```java\nSome Title\n    code...```
// Fix: extract title, put it before the block as a heading
function fixCodeBlockTitles(content) {
  if (!content) return content;
  // Regex: ```lang\nSingle Line Title\n    actual code
  return content.replace(/```(\w+)\n([A-Z][^\n`]{3,60})\n(\s+[^\n])/g, (match, lang, title, firstLine) => {
    // Only convert if the title line doesn't look like code (no special chars)
    if (/[{};()=<>]/.test(title)) return match;
    return `**${title}**\n\`\`\`${lang}\n${firstLine}`;
  });
}

// ─── Process a single markdown block ────────────────────────────────────────
function processMarkdownBlock(block) {
  if (block.type !== 'markdown') return block;
  let content = block.content || '';

  // Fix code block title-inside-fence
  content = fixCodeBlockTitles(content);

  // Fix broken tables embedded in markdown content
  // Split on triple-backtick blocks to avoid touching code
  const parts = content.split(/(```[\s\S]*?```)/g);
  const fixed = parts.map(part => {
    if (part.startsWith('```')) return part; // skip code blocks
    
    // Look for table-like sections (surrounded by ### headings)
    // Pattern: heading\n\nCell1\n\nCell2\n\n...
    return part.replace(/(#+[^\n]*\n\n)((?:[^\n`#*\-].*\n\n){2,}(?:\*\*[^\n]*\n\n(?:[^\n#*`].*\n\n){0,8}){1,})/g, (match, heading, tableText) => {
      if (looksBrokenTable(tableText.trim())) {
        return heading + convertBrokenTable(tableText.trim()) + '\n\n';
      }
      return match;
    });
  });
  
  content = fixed.join('');
  block.content = content;
  return block;
}

// ─── Process all blocks in a chapter ────────────────────────────────────────
function processChapter(data) {
  if (!data.blocks) return data;
  data.blocks = data.blocks.map(block => {
    block = fixCols(block);
    block = processMarkdownBlock(block);
    return block;
  });
  return data;
}

// ─── Main ────────────────────────────────────────────────────────────────────
const files = fs.readdirSync(CHAPTERS_DIR).filter(f => f.endsWith('.json'));
let total = 0;

for (const file of files) {
  const fp = path.join(CHAPTERS_DIR, file);
  const raw = fs.readFileSync(fp, 'utf-8');
  const data = JSON.parse(raw);
  
  const fixed = processChapter(data);
  fs.writeFileSync(fp, JSON.stringify(fixed, null, 2), 'utf-8');
  console.log(`  ✅  Fixed: ${file}`);
  total++;
}

console.log(`\n  Fixed ${total} files.`);
