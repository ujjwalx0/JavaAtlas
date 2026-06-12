/**
 * BlockRenderer.jsx — Shared chapter content renderer.
 * Used by both the user-facing reader and the admin preview panel.
 */
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import MarkdownRenderer from './MarkdownRenderer';

// ─── SVG Diagram ─────────────────────────────────────────────────────────────
const SvgBlock = ({ block }) => {
  const [svg, setSvg] = useState(block.svg || null);
  const [err, setErr] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    if (block.svg_url && !block.svg) {
      fetch(block.svg_url)
        .then(r => r.text()).then(setSvg)
        .catch(() => setErr(true));
    }
  }, [block.svg_url, block.svg]);

  const downloadSvg = () => {
    if (!svg) return;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = (block.title || 'diagram') + '.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  const diagramContent = (
    <div style={{ overflowX: 'auto', display: 'flex', justifyContent: 'center', width: '100%' }}>
      {err && <p style={{ color: 'var(--c-text-3)', textAlign: 'center', padding: '2rem' }}>Failed to load diagram</p>}
      {!err && !svg && block.svg_url && (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--c-text-3)' }}>
          <div style={{ width: '24px', height: '24px', border: '2px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: '0 auto 8px' }} />
          Loading diagram…
        </div>
      )}
      {svg && <div dangerouslySetInnerHTML={{ __html: svg }} style={{ width: '100%', maxWidth: '100%' }} />}
    </div>
  );

  return (
    <>
      <div style={{
        margin: '2rem 0',
        borderRadius: '16px',
        overflow: 'hidden',
        border: '1px solid var(--c-border)',
        background: '#0a0a14',
        boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
      }}>
        {/* Diagram toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444' }} />
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b' }} />
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
            {block.title && <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginLeft: '8px', letterSpacing: '0.03em' }}>{block.title}</span>}
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            {svg && (
              <button onClick={downloadSvg} title="Download SVG" style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '7px', padding: '4px 10px', color: 'rgba(255,255,255,0.6)', fontSize: '11px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                ↓ SVG
              </button>
            )}
            {svg && (
              <button onClick={() => setFullscreen(true)} title="Fullscreen" style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '7px', padding: '4px 10px', color: 'rgba(255,255,255,0.6)', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>
                ⤢ Expand
              </button>
            )}
          </div>
        </div>
        {/* Diagram body */}
        <div style={{ padding: '1.5rem' }}>
          {diagramContent}
        </div>
      </div>

      {/* Fullscreen overlay */}
      {fullscreen && createPortal(
        <div style={{ position: 'fixed', inset: 0, zIndex: 99999, background: '#0a0a14', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.07)', flexShrink: 0 }}>
            <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', fontWeight: 600 }}>{block.title || 'Diagram'}</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              {svg && (
                <button onClick={downloadSvg} style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '6px 14px', color: 'rgba(255,255,255,0.8)', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                  ↓ Download SVG
                </button>
              )}
              <button onClick={() => setFullscreen(false)} style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', padding: '6px 14px', color: '#f87171', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                ✕ Close
              </button>
            </div>
          </div>
          <div style={{ flex: 1, overflow: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            {/* Force the SVG to expand fully by overriding its inline styles using a wrapper class */}
            {svg && (
              <div 
                className="fullscreen-svg-wrapper"
                dangerouslySetInnerHTML={{ __html: svg }} 
                style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }} 
              />
            )}
            <style>{`
              .fullscreen-svg-wrapper svg {
                width: 100% !important;
                max-width: 90vw !important;
                max-height: 85vh !important;
                height: auto !important;
              }
            `}</style>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

// ─── Q&A Accordion ───────────────────────────────────────────────────────────
const QaBlock = ({ block }) => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{
      margin: '1.5rem 0',
      borderRadius: '16px',
      border: open ? '1px solid var(--c-accent)' : '1px solid var(--c-border)',
      background: open ? 'var(--c-accent-soft)' : 'var(--c-surface)',
      boxShadow: open ? '0 4px 20px rgba(37,99,235,0.1)' : '0 1px 3px rgba(0,0,0,0.02)',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      overflow: 'hidden'
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', padding: '1.25rem 1.5rem', cursor: 'pointer' }} onClick={() => setOpen(o => !o)}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{
            flexShrink: 0, width: '28px', height: '28px', borderRadius: '8px',
            background: open ? 'var(--c-accent)' : 'var(--c-surface2)',
            color: open ? 'white' : 'var(--c-text-3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '13px', fontWeight: 800,
            transition: 'all 0.3s'
          }}>Q</div>
          <p style={{ fontWeight: 700, fontSize: '15.5px', lineHeight: 1.5, color: open ? 'var(--c-accent)' : 'var(--c-text)', margin: 0, marginTop: '2px' }}>
            {block.question}
          </p>
        </div>
        <span style={{
          flexShrink: 0, width: '24px', height: '24px', borderRadius: '50%',
          background: open ? 'rgba(37,99,235,0.15)' : 'var(--c-surface2)',
          color: open ? 'var(--c-accent)' : 'var(--c-text-3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '18px', fontWeight: 300, lineHeight: 1,
          transform: open ? 'rotate(45deg)' : 'none', transition: 'transform 0.25s, background 0.25s, color 0.25s',
        }}>+</span>
      </div>
      <div style={{
        overflow: 'hidden', maxHeight: open ? '4000px' : '0',
        opacity: open ? 1 : 0, transition: 'max-height 0.4s ease, opacity 0.3s',
      }}>
        <div style={{ padding: '0 1.5rem 1.5rem 3.5rem', color: 'var(--c-text-2)', fontSize: '15px', lineHeight: 1.8 }}>
          <MarkdownRenderer>{block.answer || ''}</MarkdownRenderer>
        </div>
      </div>
    </div>
  );
};

// ─── Card Grid ───────────────────────────────────────────────────────────────
const GridCards = ({ block }) => {
  const cols = typeof block.cols === 'number' ? block.cols : 2;
  const gridCols = cols === 3 ? 'repeat(3,1fr)' : cols === 1 ? '1fr' : 'repeat(2,1fr)';
  
  return (
    <div style={{ display: 'grid', gridTemplateColumns: gridCols, gap: '16px', margin: '2rem 0' }}>
      {(block.cards || []).map((c, i) => (
        <div key={i} style={{
          position: 'relative',
          padding: '1.5rem', borderRadius: '16px',
          border: '1px solid var(--c-border)',
          background: 'linear-gradient(180deg, var(--c-surface) 0%, var(--c-surface2) 100%)',
          boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
          overflow: 'hidden',
          transition: 'transform 0.2s, box-shadow 0.2s, border-color 0.2s'
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.06)'; e.currentTarget.style.borderColor = 'rgba(37,99,235,0.3)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.03)'; e.currentTarget.style.borderColor = 'var(--c-border)'; }}
        >
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg, var(--c-accent), var(--c-accent-2))', opacity: 0.8 }} />
          {c.title && <h4 style={{ fontWeight: 800, fontSize: '15px', color: 'var(--c-text)', marginBottom: '12px', marginTop: 0, letterSpacing: '-0.01em' }}>{c.title}</h4>}
          <div style={{ color: 'var(--c-text-2)', fontSize: '14.5px', lineHeight: 1.7 }}>
            <MarkdownRenderer>{c.content || ''}</MarkdownRenderer>
          </div>
        </div>
      ))}
    </div>
  );
};

// ─── Chapter Header ──────────────────────────────────────────────────────────
const ChapterHeader = ({ block }) => (
  <div style={{ marginBottom: '3rem' }}>
    {block.title && (
      <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 800, letterSpacing: '-0.035em', color: 'var(--c-text)', fontFamily: "'Plus Jakarta Sans',sans-serif", lineHeight: 1.15, marginBottom: '1rem', marginTop: 0 }}>
        {block.title}
      </h1>
    )}
    {block.description && (
      <p style={{ fontSize: '17px', lineHeight: 1.75, color: 'var(--c-text-2)', maxWidth: '68ch', marginBottom: '1.25rem', marginTop: 0 }}>
        {block.description}
      </p>
    )}
    {block.badges?.length > 0 && (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {block.badges.map((b, i) => (
          <span key={i} style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', padding: '4px 12px', borderRadius: '20px', background: 'var(--c-accent-soft)', color: 'var(--c-accent)', border: '1px solid rgba(37,99,235,0.18)' }}>
            {b}
          </span>
        ))}
      </div>
    )}
  </div>
);

// ─── Main Block Router ────────────────────────────────────────────────────────
export default function BlockRenderer({ block }) {
  if (!block?.type) return null;

  switch (block.type) {
    case 'chapter-header':
      return <ChapterHeader block={block} />;

    case 'markdown':
      return (
        <div style={{ margin: '0 0 1rem' }}>
          <MarkdownRenderer>{block.content || ''}</MarkdownRenderer>
        </div>
      );

    case 'qa':
      return <QaBlock block={block} />;

    case 'topic-grid':
    case 'layout-grid':
      return <GridCards block={block} />;

    case 'generic-grid':
      return (
        <div style={{ display: 'grid', gridTemplateColumns: block.cols === 3 ? 'repeat(3,1fr)' : 'repeat(2,1fr)', gap: '14px', margin: '1.5rem 0' }}>
          {(block.columns || []).map((c, i) => (
            <div key={i} style={{ padding: '1rem', borderRadius: '12px', border: '1px solid var(--c-border)', background: 'var(--c-surface)', color: 'var(--c-text-2)', fontSize: '14px' }}>
              <MarkdownRenderer>{c || ''}</MarkdownRenderer>
            </div>
          ))}
        </div>
      );

    case 'diagram':
      return <SvgBlock block={block} />;

    case 'code':
      return (
        <div style={{ margin: '1rem 0' }}>
          <MarkdownRenderer>{`\`\`\`${block.language || 'java'}\n${block.content || ''}\n\`\`\``}</MarkdownRenderer>
        </div>
      );

    default:
      return null;
  }
}
