const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const TurndownService = require('turndown');

const turndownService = new TurndownService({
  headingStyle: 'atx',
  bulletListMarker: '-',
  codeBlockStyle: 'fenced'
});

// Configure Turndown to keep pre blocks but format them correctly
// Wait, actually pre/code is better handled manually or we let turndown do it.
// If it's a code block, we will store it as a code type in JSON.

const dir = path.join(__dirname, 'public', 'chapters');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

files.forEach(file => {
  const htmlContent = fs.readFileSync(path.join(dir, file), 'utf8');
  const dom = new JSDOM(htmlContent);
  const doc = dom.window.document;
  
  const rootNodes = Array.from((doc.body.children.length === 1 && doc.body.children[0].tagName === 'SECTION') ? doc.body.children[0].childNodes : doc.body.childNodes);
  const blocks = [];
  let currentHtmlBlock = "";

  const pushMarkdownBlock = () => {
    if (currentHtmlBlock.trim()) {
      const markdown = turndownService.turndown(currentHtmlBlock.trim());
      blocks.push({ type: 'markdown', content: markdown });
      currentHtmlBlock = "";
    }
  };

  rootNodes.forEach(node => {
    if (node.nodeType === 3) { 
      const text = node.textContent;
      if (text.trim()) currentHtmlBlock += text;
      return;
    }
    if (node.nodeType !== 1) return; 

    const el = node;
    const tagName = el.tagName.toLowerCase();
    
    if (el.classList.contains('chapter-header')) {
       pushMarkdownBlock();
       blocks.push({
         type: 'chapter-header',
         title: el.querySelector('h2')?.textContent || '',
         description: el.querySelector('p')?.textContent || '',
         badges: Array.from(el.querySelectorAll('.badge')).map(b => b.textContent.trim())
       });
    }
    else if (el.classList.contains('topic-grid')) {
       pushMarkdownBlock();
       let cols = 'auto';
       if (el.classList.contains('cols-3')) cols = 3;
       else if (el.classList.contains('cols-2')) cols = 2;
       
       const cards = Array.from(el.querySelectorAll('.topic-card')).map(card => {
         const h4 = card.querySelector('h4');
         const title = h4 ? h4.textContent : '';
         if(h4) h4.remove();
         return { title, content: turndownService.turndown(card.innerHTML.trim()) };
       });
       blocks.push({ type: 'topic-grid', cols, cards });
    }
    else if (el.classList.contains('two-col') || el.classList.contains('three-col')) {
       pushMarkdownBlock();
       const cols = el.classList.contains('three-col') ? 3 : 2;
       const cards = Array.from(el.querySelectorAll('.topic-card')).map(card => {
         const h4 = card.querySelector('h4');
         const title = h4 ? h4.textContent : '';
         if(h4) h4.remove();
         return { title, content: turndownService.turndown(card.innerHTML.trim()) };
       });
       
       if (cards.length > 0) {
         blocks.push({ type: 'layout-grid', cols, cards });
       } else {
         const columns = Array.from(el.children).map(child => turndownService.turndown(child.innerHTML));
         blocks.push({ type: 'generic-grid', cols, columns });
       }
    }
    else if (el.classList.contains('diagram-container')) {
       pushMarkdownBlock();
       const title = el.querySelector('h4')?.textContent || el.querySelector('.diagram-title')?.textContent || '';
       const svg = el.querySelector('svg')?.outerHTML || '';
       blocks.push({ type: 'diagram', title, svg });
    }
    else if (tagName === 'pre' || el.classList.contains('code-block')) {
       pushMarkdownBlock();
       // For code block, we can convert it to markdown fenced block or keep as pure code text. 
       // Keeping as fenced markdown might be easier for ReactMarkdown
       const codeText = el.textContent.trim();
       blocks.push({ type: 'markdown', content: `\`\`\`java\n${codeText}\n\`\`\`` });
    }
    else if (el.classList.contains('qa-block')) {
       pushMarkdownBlock();
       const q = el.querySelector('.qa-question')?.textContent.trim() || '';
       const aHtml = el.querySelector('.qa-answer')?.innerHTML || '';
       blocks.push({ type: 'qa', question: q, answer: turndownService.turndown(aHtml) });
    }
    else {
       currentHtmlBlock += el.outerHTML + '\n';
    }
  });

  pushMarkdownBlock();

  const jsonFilename = file.replace('.html', '.json');
  fs.writeFileSync(path.join(dir, jsonFilename), JSON.stringify({ blocks }, null, 2));
  console.log(`Converted ${file} to Pure JSON (${blocks.length} blocks)`);
});
