const fs = require('fs');

const data = JSON.parse(fs.readFileSync('C:/Users/sw/.gemini/antigravity/scratch/handbook-ui/public/chapters/ch-jvm.json', 'utf8'));

let md = '';

function enrich(text) {
    // Basic enrichment placeholder
    return text;
}

function processTable(text, colCount) {
    const lines = text.split(/\n\n+/).map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length < colCount) return text;

    let tableMd = '';
    let isHeader = true;

    for (let i = 0; i < lines.length; i += colCount) {
        const row = lines.slice(i, i + colCount);
        if (row.length === colCount) {
            tableMd += '| ' + row.join(' | ') + ' |\n';
            if (isHeader) {
                tableMd += '|' + Array(colCount).fill('---').join('|') + '|\n';
                isHeader = false;
            }
        } else {
            tableMd += '\n' + row.join('\n\n') + '\n';
        }
    }
    return tableMd;
}

data.blocks.forEach(block => {
    if (block.type === 'chapter-header') {
        md += `# ${block.title}\n\n`;
        md += `> ${block.description.trim()}\n\n`;
        md += `**Badges:** ${block.badges.join(' | ')}\n\n`;
    } else if (block.type === 'markdown') {
        let content = block.content;
        
        // Detect tables
        if (content.includes('Collector\n\nAlgorithm\n\nSTW Pause')) {
            content = content.replace(/Collector[\s\S]*?-XX:\+UseShenandoahGC`/, match => processTable(match, 8));
        }
        if (content.includes('Happens-Before Rule\n\nAction A')) {
            content = content.replace(/Happens-Before Rule[\s\S]*?Class initialization lock/, match => processTable(match, 4));
        }
        if (content.includes('Tier\n\nName\n\nCompiler')) {
            content = content.replace(/Tier[\s\S]*?Maximum \(near native C\+\+\)/, match => processTable(match, 6));
        }
        if (content.includes('Tool\n\nPurpose\n\nCommand / Usage')) {
            content = content.replace(/Tool[\s\S]*?OQL for leak detection/, match => processTable(match, 4));
        }

        md += `${content}\n\n`;
    } else if (block.type === 'diagram') {
        if (block.title) {
            md += `#### ${block.title}\n\n`;
        }
        if (block.svg_url) {
            md += `![Diagram](${block.svg_url})\n\n`;
        } else if (block.svg) {
            md += `${block.svg}\n\n`;
        }
    } else if (block.type === 'topic-grid' || block.type === 'layout-grid') {
        block.cards.forEach(card => {
            md += `#### ${card.title}\n${card.content}\n\n`;
        });
    } else if (block.type === 'generic-grid') {
        block.columns.forEach((col, idx) => {
            md += `\n${col}\n\n`;
        });
    } else if (block.type === 'qa') {
        let q = block.question.startsWith('Q') ? block.question : 'Q: ' + block.question;
        md += `### ${q}\n\n${block.answer}\n\n`;
    }
});

// Enrichment logic: add some FAANG-level insights as requested
md = md.replace('### 8\\. JVM Tuning', '### 8\\. JVM Tuning — Production Configuration Reference\n\n> **FAANG Insight:** At hyperscale companies, JVM tuning often involves running rigorous A/B tests with real production traffic. Meticulous sizing of the Young Generation and selecting the right GC (like ZGC for P99 latency requirements) can save millions in compute costs. Always profile using JFR (Java Flight Recorder) in production.\n');

md = md.replace('#### 3.3 ZGC', '#### 3.3 ZGC — The Ultra-Low-Latency Collector\n\n> **FAANG Insight:** High-frequency trading systems and massive real-time ad exchanges at scale often standardize on ZGC or Shenandoah to guarantee sub-millisecond GC pauses. Generational ZGC in Java 21+ is considered a game-changer, largely replacing G1GC for large heap sizes (>32GB) where pause times are critical.\n');

fs.writeFileSync('C:/Users/sw/.gemini/antigravity/scratch/ch-jvm-refactored.md', md, 'utf8');
console.log('Markdown generation complete.');
