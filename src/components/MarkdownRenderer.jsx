import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import Prism from 'prismjs';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-json';
import { Copy, Check } from 'lucide-react';
import remarkGfm from 'remark-gfm';

// ─── Block Code Wrapper (Terminal UI) ─────────────────────────────────────────
const PreBlock = ({ children }) => {
  // react-markdown passes the <code> element as the child of <pre>
  const codeElement = React.Children.toArray(children)[0];
  const className = codeElement?.props?.className || '';
  const match = /language-(\w+)/.exec(className);
  const lang = match ? match[1] : null;
  const rawCode = String(codeElement?.props?.children || '');

  const [copied, setCopied] = useState(false);
  const codeRef = useRef(null);

  useEffect(() => {
    if (codeRef.current && lang) {
      Prism.highlightElement(codeRef.current);
    }
  }, [rawCode, lang]);

  const handleCopy = () => {
    navigator.clipboard.writeText(rawCode.replace(/\n$/, ''));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--c-border)', margin: '2rem 0', background: '#1a1512', boxShadow: '0 4px 24px rgba(0,0,0,0.15)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: '#221e1b', borderBottom: '1px solid #2d2926' }}>
        {/* Traffic lights */}
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ff5f57' }} />
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ffbd2e' }} />
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#28ca41' }} />
        </div>
        {lang && <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#60a5fa', fontFamily: "'JetBrains Mono', monospace" }}>{lang}</span>}
        <button
          onClick={handleCopy}
          style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 600, background: '#2d2926', border: '1px solid #3d3935', color: copied ? '#10b981' : '#a8a29e', cursor: 'pointer', transition: 'all 0.15s' }}
        >
          {copied ? <Check style={{ width: '12px', height: '12px' }} /> : <Copy style={{ width: '12px', height: '12px' }} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      {/* Code */}
      <pre style={{ margin: 0, padding: '1.25rem 1.5rem', overflowX: 'auto', background: 'transparent' }}>
        <code ref={codeRef} className={className} style={{ fontFamily: "'JetBrains Mono', 'SF Mono', monospace", fontSize: '13.5px', lineHeight: '1.65', color: 'inherit' }}>
          {rawCode}
        </code>
      </pre>
    </div>
  );
};

// ─── Main Renderer ────────────────────────────────────────────────────────────
export default function MarkdownRenderer({ children }) {
  return (
    <div className="prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          pre: PreBlock,
          code: ({ node, ...props }) => <code {...props} />
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
