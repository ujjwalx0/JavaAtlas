const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const dir = path.join(__dirname, 'handbook-ui', 'public', 'chapters');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

files.forEach(file => {
  const htmlContent = fs.readFileSync(path.join(dir, file), 'utf8');
  const dom = new JSDOM(htmlContent);
  const doc = dom.window.document;
  
  const rootNodes = Array.from(doc.body.childNodes);
  const blocks = [];
  let currentHtmlBlock = "";

  const pushHtmlBlock = () => {
    if (currentHtmlBlock.trim()) {
      blocks.push({ type: 'html', content: currentHtmlBlock.trim() });
      currentHtmlBlock = "";
    }
  };

  rootNodes.forEach(node => {
    // Text node
    if (node.nodeType === 3) { 
      const text = node.textContent;
      if (text.trim()) currentHtmlBlock += text;
      return;
    }
    
    // Ignore comments
    if (node.nodeType !== 1) return; 

    const el = node;
    const tagName = el.tagName.toLowerCase();
    
    if (el.classList.contains('chapter-header')) {
       pushHtmlBlock();
       blocks.push({
         type: 'chapter-header',
         title: el.querySelector('h2')?.innerHTML || '',
         description: el.querySelector('p')?.innerHTML || '',
         badges: Array.from(el.querySelectorAll('.badge')).map(b => b.outerHTML).join(' ')
       });
    }
    else if (el.classList.contains('topic-grid')) {
       pushHtmlBlock();
       let cols = 'auto';
       if (el.classList.contains('cols-3')) cols = 3;
       else if (el.classList.contains('cols-2')) cols = 2;
       
       const cards = Array.from(el.querySelectorAll('.topic-card')).map(card => {
         const h4 = card.querySelector('h4');
         const title = h4 ? h4.innerHTML : '';
         if(h4) h4.remove();
         return { title, content: card.innerHTML.trim() };
       });
       blocks.push({ type: 'topic-grid', cols, cards });
    }
    else if (el.classList.contains('two-col') || el.classList.contains('three-col')) {
       pushHtmlBlock();
       const cols = el.classList.contains('three-col') ? 3 : 2;
       const cards = Array.from(el.querySelectorAll('.topic-card')).map(card => {
         const h4 = card.querySelector('h4');
         const title = h4 ? h4.innerHTML : '';
         if(h4) h4.remove();
         return { title, content: card.innerHTML.trim() };
       });
       
       if (cards.length > 0) {
         blocks.push({ type: 'layout-grid', cols, cards });
       } else {
         const columns = Array.from(el.children).map(child => child.outerHTML);
         blocks.push({ type: 'generic-grid', cols, columns });
       }
    }
    else if (el.classList.contains('diagram-container')) {
       pushHtmlBlock();
       const title = el.querySelector('h4')?.innerHTML || el.querySelector('.diagram-title')?.innerHTML || '';
       const svg = el.querySelector('svg')?.outerHTML || '';
       blocks.push({ type: 'diagram', title, svg });
    }
    else if (tagName === 'pre' || el.classList.contains('code-block')) {
       pushHtmlBlock();
       blocks.push({ type: 'code', content: el.outerHTML });
    }
    else if (el.classList.contains('qa-block')) {
       pushHtmlBlock();
       blocks.push({ type: 'qa', content: el.outerHTML });
    }
    else {
       // Everything else (h2, p, ul, table, callouts, etc.) is grouped as generic HTML content
       currentHtmlBlock += el.outerHTML + '\n';
    }
  });

  pushHtmlBlock();

  const jsonFilename = file.replace('.html', '.json');
  fs.writeFileSync(path.join(dir, jsonFilename), JSON.stringify({ blocks }, null, 2));
  console.log(`Converted ${file} to JSON (${blocks.length} blocks)`);
});
