import { useState, useEffect, useCallback } from 'react';
import BlockRenderer from './components/BlockRenderer';
import { supabase } from './supabaseClient';
import MDEditor from '@uiw/react-md-editor';
import toast, { Toaster } from 'react-hot-toast';
import {
  LogIn, LogOut, Plus, Trash2, Eye, EyeOff, Loader2,
  ChevronUp, ChevronDown, Save, Globe, FileText,
  Code, Grid, HelpCircle, Image, GripVertical,
  Search, Filter, PenLine, X, Check, Settings,
  BookOpen, AlertCircle, RefreshCw, PlusCircle,
  ChevronRight, ArrowLeft, Layers, Zap, Crown,
} from 'lucide-react';

// ─── Theme ──────────────────────────────────────────────────────────────────
const D = {
  bg: '#0c0a09',
  surface: '#161412',
  surface2: '#1f1c19',
  surface3: '#2a2520',
  border: '#2d2926',
  border2: '#3d3935',
  text: '#faf9f8',
  text2: '#a8a29e',
  text3: '#57534e',
  accent: '#2563eb',
  accent2: '#7c3aed',
  green: '#10b981',
  amber: '#f59e0b',
  red: '#ef4444',
};

const S = {
  input: {
    width: '100%', background: D.bg, border: `1px solid ${D.border}`,
    borderRadius: '10px', color: D.text, fontSize: '14px',
    padding: '9px 14px', outline: 'none', boxSizing: 'border-box',
    transition: 'border-color 0.15s',
  },
  label: {
    display: 'block', fontSize: '11px', fontWeight: 700,
    textTransform: 'uppercase', letterSpacing: '0.06em',
    color: D.text3, marginBottom: '6px',
  },
  btn: (variant = 'primary') => ({
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    gap: '7px', padding: '8px 16px', borderRadius: '10px', border: 'none',
    fontSize: '13px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s',
    ...(variant === 'primary' && {
      background: `linear-gradient(135deg, ${D.accent}, ${D.accent2})`,
      color: 'white', boxShadow: '0 2px 12px rgba(37,99,235,0.3)',
    }),
    ...(variant === 'ghost' && {
      background: 'transparent', color: D.text2,
      border: `1px solid ${D.border}`,
    }),
    ...(variant === 'green' && {
      background: 'rgba(16,185,129,0.12)', color: D.green,
      border: `1px solid rgba(16,185,129,0.25)`,
    }),
    ...(variant === 'amber' && {
      background: 'rgba(245,158,11,0.12)', color: D.amber,
      border: `1px solid rgba(245,158,11,0.25)`,
    }),
    ...(variant === 'red' && {
      background: 'rgba(239,68,68,0.1)', color: D.red,
      border: `1px solid rgba(239,68,68,0.2)`,
    }),
    ...(variant === 'surface' && {
      background: D.surface2, color: D.text2,
      border: `1px solid ${D.border}`,
    }),
  }),
};

const CATEGORIES = [
  'Getting Started', 'Core Java', 'Backend Frameworks',
  'Data Layer', 'Messaging', 'Infrastructure', 'Architecture',
  'Interview Prep', 'DSA', 'Other',
];

const BLOCK_TYPES = [
  { type: 'chapter-header', label: 'Chapter Header', icon: BookOpen, color: D.accent },
  { type: 'markdown',       label: 'Markdown',       icon: FileText,  color: '#6366f1' },
  { type: 'qa',             label: 'Q & A',           icon: HelpCircle,color: D.green },
  { type: 'topic-grid',     label: 'Card Grid',       icon: Grid,      color: D.amber },
  { type: 'code',           label: 'Code Block',      icon: Code,      color: '#ec4899' },
  { type: 'diagram',        label: 'Diagram (SVG)',    icon: Image,     color: '#14b8a6' },
];

// ─── helpers ────────────────────────────────────────────────────────────────
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const newBlock = (type) => {
  if (type === 'chapter-header') return { type, title: '', description: '', badges: [] };
  if (type === 'qa')             return { type, question: '', answer: '' };
  if (type === 'topic-grid')     return { type, cols: 2, cards: [{ title: '', content: '' }] };
  if (type === 'code')           return { type, language: 'java', content: '' };
  if (type === 'diagram')        return { type, title: '', svg_url: '' };
  return { type: 'markdown', content: '' };
};

// ─── Login Screen ────────────────────────────────────────────────────────────
const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
    if (error) toast.error(error.message);
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: D.bg, padding: '1rem' }}>
      <div style={{ width: '100%', maxWidth: '380px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: '52px', height: '52px', borderRadius: '16px', background: `linear-gradient(135deg, ${D.accent}, ${D.accent2})`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '22px', margin: '0 auto 1rem', boxShadow: '0 4px 20px rgba(37,99,235,0.3)' }}>J</div>
          <h1 style={{ color: D.text, fontSize: '22px', fontWeight: 800, fontFamily: "'Plus Jakarta Sans', sans-serif", marginBottom: '4px' }}>Admin Portal</h1>
          <p style={{ color: D.text3, fontSize: '13px' }}>Pro Engineer Masterclass CMS</p>
        </div>
        <form onSubmit={submit} style={{ background: D.surface, border: `1px solid ${D.border}`, borderRadius: '20px', padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={S.label}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required style={S.input}
              onFocus={e => e.target.style.borderColor = D.accent} onBlur={e => e.target.style.borderColor = D.border} />
          </div>
          <div>
            <label style={S.label}>Password</label>
            <div style={{ position: 'relative' }}>
              <input type={show ? 'text' : 'password'} value={pw} onChange={e => setPw(e.target.value)} required style={{ ...S.input, paddingRight: '40px' }}
                onFocus={e => e.target.style.borderColor = D.accent} onBlur={e => e.target.style.borderColor = D.border} />
              <button type="button" onClick={() => setShow(s => !s)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: D.text3, padding: 0 }}>
                {show ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} style={{ ...S.btn('primary'), padding: '11px', width: '100%', opacity: loading ? 0.7 : 1 }}>
            {loading ? <Loader2 size={15} style={{ animation: 'spin 0.7s linear infinite' }} /> : <LogIn size={15} />}
            {loading ? 'Signing in…' : 'Sign In to CMS'}
          </button>
        </form>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

// ─── Block Icon ──────────────────────────────────────────────────────────────
const BlockIcon = ({ type, size = 14 }) => {
  const t = BLOCK_TYPES.find(b => b.type === type) || BLOCK_TYPES[1];
  const Icon = t.icon;
  return <Icon size={size} style={{ color: t.color, flexShrink: 0 }} />;
};

// ─── Markdown Block Editor ───────────────────────────────────────────────────
const MdBlockEditor = ({ value, onChange }) => {
  const [tab, setTab] = useState('write'); // 'write' | 'preview'
  return (
    <div style={{ border: `1px solid ${D.border}`, borderRadius: '12px', overflow: 'hidden' }}>
      {/* Tab bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '2px', padding: '8px 10px', background: D.surface2, borderBottom: `1px solid ${D.border}` }}>
        {['write', 'preview'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: '4px 14px', borderRadius: '7px', border: 'none', fontSize: '12px', fontWeight: 600,
            background: tab === t ? D.accent : 'transparent',
            color: tab === t ? 'white' : D.text3, cursor: 'pointer', textTransform: 'capitalize',
          }}>{t}</button>
        ))}
        <span style={{ marginLeft: 'auto', fontSize: '11px', color: D.text3 }}>Markdown · GFM supported</span>
      </div>
      {tab === 'write' ? (
        <textarea
          value={value}
          onChange={e => onChange(e.target.value)}
          rows={12}
          placeholder="Write markdown here…&#10;&#10;## Heading&#10;&#10;| Col A | Col B |&#10;|---|---|&#10;| value | value |&#10;&#10;```java&#10;// code here&#10;```"
          style={{ width: '100%', background: D.bg, color: D.text, border: 'none', padding: '1rem', fontSize: '13.5px', fontFamily: "'JetBrains Mono', 'Courier New', monospace", lineHeight: 1.7, resize: 'vertical', outline: 'none', boxSizing: 'border-box', minHeight: '280px' }}
        />
      ) : (
        <div style={{ background: D.bg, padding: '1rem', minHeight: '200px', color: D.text2, fontSize: '14px', lineHeight: 1.75, fontFamily: "'Inter', sans-serif" }}>
          <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: D.text2, fontFamily: "'Inter', sans-serif", fontSize: '14px' }}>{value || <span style={{ color: D.text3 }}>Nothing to preview…</span>}</pre>
        </div>
      )}
    </div>
  );
};

// ─── QA Block Editor ─────────────────────────────────────────────────────────
const QaEditor = ({ block, onChange }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
    <div>
      <label style={S.label}>Question</label>
      <input value={block.question || ''} onChange={e => onChange({ ...block, question: e.target.value })}
        placeholder="e.g. How does ConcurrentHashMap achieve thread safety?"
        style={S.input} onFocus={e => e.target.style.borderColor = D.green} onBlur={e => e.target.style.borderColor = D.border} />
    </div>
    <div>
      <label style={S.label}>Answer (Markdown supported)</label>
      <MdBlockEditor value={block.answer || ''} onChange={v => onChange({ ...block, answer: v })} />
    </div>
  </div>
);

// ─── Card Grid Editor ────────────────────────────────────────────────────────
const CardGridEditor = ({ block, onChange }) => {
  const cards = block.cards || [{ title: '', content: '' }];
  const update = (i, field, val) => {
    const next = cards.map((c, ci) => ci === i ? { ...c, [field]: val } : c);
    onChange({ ...block, cards: next });
  };
  const addCard = () => onChange({ ...block, cards: [...cards, { title: '', content: '' }] });
  const removeCard = (i) => onChange({ ...block, cards: cards.filter((_, ci) => ci !== i) });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ flex: 1 }}>
          <label style={S.label}>Columns</label>
          <select value={block.cols || 2} onChange={e => onChange({ ...block, cols: Number(e.target.value) })}
            style={{ ...S.input, width: '100px' }}>
            <option value={1}>1 col</option>
            <option value={2}>2 cols</option>
            <option value={3}>3 cols</option>
          </select>
        </div>
        <button onClick={addCard} style={{ ...S.btn('green'), marginTop: '18px' }}>
          <Plus size={13} /> Add Card
        </button>
      </div>
      {cards.map((c, i) => (
        <div key={i} style={{ background: D.surface2, border: `1px solid ${D.border}`, borderRadius: '12px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px', position: 'relative' }}>
          <button onClick={() => removeCard(i)} style={{ position: 'absolute', top: '10px', right: '10px', background: 'none', border: 'none', cursor: 'pointer', color: D.text3, padding: 0 }}>
            <X size={14} />
          </button>
          <input value={c.title} onChange={e => update(i, 'title', e.target.value)}
            placeholder={`Card ${i + 1} title`} style={{ ...S.input, fontSize: '13px', fontWeight: 600 }} />
          <textarea value={c.content} onChange={e => update(i, 'content', e.target.value)}
            placeholder="Card content (markdown supported)…" rows={4}
            style={{ ...S.input, resize: 'vertical', fontFamily: 'monospace', fontSize: '13px' }} />
        </div>
      ))}
    </div>
  );
};

// ─── Chapter Header Editor ──────────────────────────────────────────────────
const ChapterHeaderEditor = ({ block, onChange }) => {
  const badges = block.badges || [];
  const [newBadge, setNewBadge] = useState('');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div>
        <label style={S.label}>Chapter Title</label>
        <input value={block.title || ''} onChange={e => onChange({ ...block, title: e.target.value })}
          placeholder="e.g. JVM Internals & Memory Model" style={{ ...S.input, fontSize: '16px', fontWeight: 700 }}
          onFocus={e => e.target.style.borderColor = D.accent} onBlur={e => e.target.style.borderColor = D.border} />
      </div>
      <div>
        <label style={S.label}>Description</label>
        <textarea value={block.description || ''} onChange={e => onChange({ ...block, description: e.target.value })}
          placeholder="Short chapter overview…" rows={3}
          style={{ ...S.input, resize: 'vertical' }} />
      </div>
      <div>
        <label style={S.label}>Badges</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
          {badges.map((b, i) => (
            <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '3px 10px', borderRadius: '20px', background: 'rgba(37,99,235,0.15)', color: '#60a5fa', fontSize: '12px', fontWeight: 600 }}>
              {b}
              <button onClick={() => onChange({ ...block, badges: badges.filter((_, bi) => bi !== i) })}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#60a5fa', padding: 0, lineHeight: 1 }}><X size={11} /></button>
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input value={newBadge} onChange={e => setNewBadge(e.target.value)}
            placeholder="Add badge (e.g. 20 Q&As)…" style={{ ...S.input, flex: 1 }}
            onKeyDown={e => { if (e.key === 'Enter' && newBadge.trim()) { onChange({ ...block, badges: [...badges, newBadge.trim()] }); setNewBadge(''); } }} />
          <button onClick={() => { if (newBadge.trim()) { onChange({ ...block, badges: [...badges, newBadge.trim()] }); setNewBadge(''); } }}
            style={S.btn('ghost')}><Plus size={14} /></button>
        </div>
      </div>
    </div>
  );
};

// ─── Diagram Editor ──────────────────────────────────────────────────────────
const DiagramEditor = ({ block, onChange }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
    <div>
      <label style={S.label}>Diagram Title</label>
      <input value={block.title || ''} onChange={e => onChange({ ...block, title: e.target.value })}
        placeholder="e.g. JVM Memory Architecture" style={S.input}
        onFocus={e => e.target.style.borderColor = '#14b8a6'} onBlur={e => e.target.style.borderColor = D.border} />
    </div>
    <div>
      <label style={S.label}>SVG URL <span style={{ color: D.text3, textTransform: 'none', letterSpacing: 0 }}>— host on Supabase Storage or any CDN</span></label>
      <input value={block.svg_url || ''} onChange={e => onChange({ ...block, svg_url: e.target.value })}
        placeholder="https://…/diagram.svg" style={S.input} />
    </div>
    <div>
      <label style={S.label}>Or paste inline SVG</label>
      <textarea value={block.svg || ''} onChange={e => onChange({ ...block, svg: e.target.value })}
        placeholder="<svg …>…</svg>" rows={6}
        style={{ ...S.input, resize: 'vertical', fontFamily: 'monospace', fontSize: '12px' }} />
    </div>
  </div>
);

// ─── Code Block Editor ────────────────────────────────────────────────────────
const CodeBlockEditor = ({ block, onChange }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
    <div>
      <label style={S.label}>Language</label>
      <select value={block.language || 'java'} onChange={e => onChange({ ...block, language: e.target.value })}
        style={{ ...S.input, width: '150px' }}>
        {['java', 'sql', 'bash', 'yaml', 'json', 'kotlin', 'python', 'typescript', 'xml', 'text'].map(l => (
          <option key={l} value={l}>{l}</option>
        ))}
      </select>
    </div>
    <div>
      <label style={S.label}>Code</label>
      <textarea value={block.content || ''} onChange={e => onChange({ ...block, content: e.target.value })}
        rows={12} placeholder="// Your code here…"
        style={{ ...S.input, resize: 'vertical', fontFamily: "'JetBrains Mono', monospace", fontSize: '13px', lineHeight: 1.65 }} />
    </div>
  </div>
);

// ─── Single Block Card ────────────────────────────────────────────────────────
const BlockCard = ({ block, index, total, onChange, onDelete, onMove }) => {
  const [expanded, setExpanded] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const typeMeta = BLOCK_TYPES.find(b => b.type === block.type) || BLOCK_TYPES[1];

  const renderEditor = () => {
    switch (block.type) {
      case 'chapter-header': return <ChapterHeaderEditor block={block} onChange={onChange} />;
      case 'qa':             return <QaEditor block={block} onChange={onChange} />;
      case 'topic-grid':
      case 'layout-grid':    return <CardGridEditor block={block} onChange={onChange} />;
      case 'code':           return <CodeBlockEditor block={block} onChange={onChange} />;
      case 'diagram':        return <DiagramEditor block={block} onChange={onChange} />;
      default:               return <MdBlockEditor value={block.content || ''} onChange={v => onChange({ ...block, content: v })} />;
    }
  };

  return (
    <div style={{ background: D.surface, border: `1px solid ${D.border}`, borderRadius: '14px', overflow: 'hidden', marginBottom: '10px' }}>
      {/* Block header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 14px', background: D.surface2, borderBottom: expanded ? `1px solid ${D.border}` : 'none', cursor: 'pointer' }}
        onClick={() => setExpanded(e => !e)}>
        {/* Drag handle */}
        <GripVertical size={14} style={{ color: D.text3, flexShrink: 0 }} />
        
        {/* Block type badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '3px 10px', borderRadius: '20px', background: `${typeMeta.color}18`, border: `1px solid ${typeMeta.color}30` }}>
          <BlockIcon type={block.type} size={12} />
          <span style={{ fontSize: '11px', fontWeight: 700, color: typeMeta.color, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{typeMeta.label}</span>
        </div>

        {/* Preview text */}
        <span style={{ flex: 1, fontSize: '12.5px', color: D.text2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {block.title || block.question || block.content?.slice(0, 60) || <span style={{ color: D.text3 }}>Empty block</span>}
        </span>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }} onClick={e => e.stopPropagation()}>
          <button onClick={() => onMove(index, -1)} disabled={index === 0}
            style={{ ...S.btn('surface'), padding: '4px 8px', opacity: index === 0 ? 0.3 : 1 }}>
            <ChevronUp size={13} />
          </button>
          <button onClick={() => onMove(index, 1)} disabled={index === total - 1}
            style={{ ...S.btn('surface'), padding: '4px 8px', opacity: index === total - 1 ? 0.3 : 1 }}>
            <ChevronDown size={13} />
          </button>
          <button onClick={() => onDelete(index)} style={{ ...S.btn('red'), padding: '4px 8px' }}>
            <Trash2 size={13} />
          </button>
          <button
            onClick={() => setShowPreview(p => !p)}
            style={{ ...S.btn('surface'), padding: '4px 8px', background: showPreview ? 'rgba(99,102,241,0.15)' : undefined, color: showPreview ? '#818cf8' : undefined }}
            title="Toggle preview"
          >
            <Eye size={13} />
          </button>
          <button onClick={() => setExpanded(e => !e)} style={{ ...S.btn('surface'), padding: '4px 8px' }}>
            {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
        </div>
      </div>

      {/* Block body */}
      {expanded && (
        <div style={{ padding: '16px' }}>
          {renderEditor()}
        </div>
      )}

      {/* Per-block preview */}
      {showPreview && (
        <div style={{ borderTop: `1px solid ${D.border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: D.surface3 }}>
            <Eye size={11} style={{ color: '#818cf8' }} />
            <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#818cf8' }}>Block Preview</span>
          </div>
          <div style={{
            background: '#f9f7f4', padding: '1.25rem 1.5rem',
            /* inject all light-mode CSS vars for BlockRenderer */
            '--c-bg': '#f9f7f4', '--c-surface': '#ffffff', '--c-surface2': '#f3f1ee',
            '--c-border': '#e5e2de', '--c-text': '#1c1917', '--c-text-2': '#57534e',
            '--c-text-3': '#a8a29e', '--c-accent': '#2563eb', '--c-accent-2': '#7c3aed',
            '--c-accent-soft': 'rgba(37,99,235,0.08)', '--c-amber': '#d97706',
            '--c-amber-soft': 'rgba(217,119,6,0.08)',
          }}>
            <BlockRenderer block={block} />
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Add Block Picker ────────────────────────────────────────────────────────
const AddBlockPicker = ({ onAdd }) => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button onClick={() => setOpen(o => !o)} style={{ ...S.btn('ghost'), padding: '9px 16px' }}>
        <Plus size={14} /> Add Block
      </button>
      {open && (
        <div style={{ position: 'absolute', top: 'calc(100% + 8px)', left: 0, background: D.surface, border: `1px solid ${D.border}`, borderRadius: '14px', padding: '8px', zIndex: 100, width: '240px', boxShadow: '0 12px 40px rgba(0,0,0,0.3)' }}>
          {BLOCK_TYPES.map(bt => {
            const Icon = bt.icon;
            return (
              <button key={bt.type}
                onClick={() => { onAdd(bt.type); setOpen(false); }}
                style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '9px 12px', borderRadius: '8px', border: 'none', background: 'transparent', cursor: 'pointer', textAlign: 'left', color: D.text2, fontSize: '13px', fontWeight: 500 }}
                onMouseEnter={e => e.currentTarget.style.background = D.surface2}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: `${bt.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={14} style={{ color: bt.color }} />
                </div>
                {bt.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ─── Chapter Editor Panel ────────────────────────────────────────────────────
const ChapterEditor = ({ chapter, onSaved, onClose }) => {
  const [meta, setMeta] = useState({
    title: chapter?.title || '',
    category: chapter?.category || 'Getting Started',
    tier: chapter?.tier || 'free',
    order_index: chapter?.order_index ?? 0,
    is_published: chapter?.is_published ?? false,
  });
  const [blocks, setBlocks] = useState(chapter?.blocks || []);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [showFullPreview, setShowFullPreview] = useState(false);

  const updateMeta = (k, v) => { setMeta(m => ({ ...m, [k]: v })); setDirty(true); };
  const updateBlock = useCallback((i, b) => {
    setBlocks(bs => bs.map((old, idx) => idx === i ? b : old));
    setDirty(true);
  }, []);
  const deleteBlock = useCallback((i) => {
    setBlocks(bs => bs.filter((_, idx) => idx !== i));
    setDirty(true);
  }, []);
  const moveBlock = useCallback((i, dir) => {
    setBlocks(bs => {
      const next = [...bs];
      const ni = i + dir;
      if (ni < 0 || ni >= next.length) return bs;
      [next[i], next[ni]] = [next[ni], next[i]];
      return next;
    });
    setDirty(true);
  }, []);
  const addBlock = useCallback((type) => {
    setBlocks(bs => [...bs, newBlock(type)]);
    setDirty(true);
  }, []);

  const save = async (publish = null) => {
    const isPublish = publish !== null;
    if (isPublish) setPublishing(true); else setSaving(true);

    const payload = {
      ...meta,
      blocks,
      ...(publish !== null ? { is_published: publish } : {}),
    };
    if (publish !== null) setMeta(m => ({ ...m, is_published: publish }));

    const { error } = await supabase.from('chapters')
      .update(payload)
      .eq('id', chapter.id);

    if (error) {
      toast.error('Save failed: ' + error.message);
    } else {
      toast.success(publish === true ? '🚀 Published!' : publish === false ? 'Set to Draft' : '✅ Saved');
      setDirty(false);
      onSaved?.({ ...chapter, ...payload });
    }

    if (isPublish) setPublishing(false); else setSaving(false);
  };

  const isPublished = meta.is_published;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Editor Top Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 20px', background: D.surface, borderBottom: `1px solid ${D.border}`, flexShrink: 0 }}>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.text3, padding: '4px' }}>
          <ArrowLeft size={16} />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '14px', fontWeight: 700, color: D.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {chapter.id}
          </div>
          <div style={{ fontSize: '11px', color: D.text3 }}>
            {blocks.length} blocks · {isPublished ? '🟢 Live' : '⚪ Draft'}
            {dirty && <span style={{ color: D.amber, marginLeft: '8px' }}>● Unsaved changes</span>}
          </div>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
          <button onClick={() => setShowFullPreview(p => !p)} style={{ ...S.btn(showFullPreview ? 'amber' : 'ghost') }}>
            <Eye size={14} />
            {showFullPreview ? 'Edit Mode' : 'Preview'}
          </button>
          <button onClick={() => save()} disabled={saving || !dirty}
            style={{ ...S.btn('ghost'), opacity: (!dirty || saving) ? 0.5 : 1 }}>
            <Save size={14} />
            {saving ? 'Saving…' : 'Save Draft'}
          </button>
          {isPublished ? (
            <button onClick={() => save(false)} disabled={publishing}
              style={S.btn('amber')}>
              <EyeOff size={14} />
              {publishing ? '…' : 'Unpublish'}
            </button>
          ) : (
            <button onClick={() => save(true)} disabled={publishing}
              style={{ ...S.btn('primary'), boxShadow: '0 2px 14px rgba(37,99,235,0.35)' }}>
              {publishing ? <Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> : <Globe size={14} />}
              {publishing ? 'Publishing…' : 'Publish'}
            </button>
          )}
        </div>
      </div>

      {/* Editor body — scrollable */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
        {showFullPreview ? (
          <div style={{ background: '#f9f7f4', borderRadius: '16px', padding: '2.5rem', minHeight: '400px' }}>
            <div style={{ maxWidth: '720px', margin: '0 auto' }}>
              <style>{`
                .preview-wrap { --c-bg: #f9f7f4; --c-surface: #ffffff; --c-surface2: #f3f1ee; --c-border: #e5e2de; --c-text: #1c1917; --c-text-2: #57534e; --c-text-3: #a8a29e; --c-accent: #2563eb; --c-accent-2: #7c3aed; --c-accent-soft: rgba(37,99,235,0.08); --c-amber: #d97706; --c-amber-soft: rgba(217,119,6,0.08); }
              `}</style>
              <div className="preview-wrap">
                {blocks.map((b, i) => <BlockRenderer key={i} block={b} />)}
              </div>
              {blocks.length === 0 && (
                <p style={{ textAlign: 'center', color: '#999', padding: '3rem' }}>No blocks to preview</p>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Chapter Metadata */}
            <div style={{ background: D.surface2, border: `1px solid ${D.border}`, borderRadius: '16px', padding: '18px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <Settings size={14} style={{ color: D.text3 }} />
                <span style={{ fontSize: '12px', fontWeight: 700, color: D.text3, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Chapter Metadata</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={S.label}>Title</label>
                  <input value={meta.title} onChange={e => updateMeta('title', e.target.value)}
                    placeholder="Chapter title…" style={{ ...S.input, fontSize: '15px', fontWeight: 600 }}
                    onFocus={e => e.target.style.borderColor = D.accent} onBlur={e => e.target.style.borderColor = D.border} />
                </div>
                <div>
                  <label style={S.label}>Category</label>
                  <select value={meta.category} onChange={e => updateMeta('category', e.target.value)} style={S.input}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={S.label}>Access Tier</label>
                  <select value={meta.tier} onChange={e => updateMeta('tier', e.target.value)} style={S.input}>
                    <option value="free">🌐 Free</option>
                    <option value="premium">✦ Premium</option>
                  </select>
                </div>
                <div>
                  <label style={S.label}>Order Index</label>
                  <input type="number" value={meta.order_index} onChange={e => updateMeta('order_index', Number(e.target.value))}
                    style={{ ...S.input, width: '100px' }} />
                </div>
              </div>
            </div>

            {/* Blocks */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: D.text3, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Content Blocks <span style={{ color: D.text2 }}>({blocks.length})</span>
              </span>
              <AddBlockPicker onAdd={addBlock} />
            </div>

            {blocks.length === 0 && (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', border: `2px dashed ${D.border}`, borderRadius: '16px', color: D.text3 }}>
                <Layers size={28} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
                <p style={{ fontSize: '14px', marginBottom: '12px' }}>No content blocks yet</p>
                <AddBlockPicker onAdd={addBlock} />
              </div>
            )}

            {blocks.map((b, i) => (
              <BlockCard
                key={i}
                block={b}
                index={i}
                total={blocks.length}
                onChange={(updated) => updateBlock(i, updated)}
                onDelete={deleteBlock}
                onMove={moveBlock}
              />
            ))}

            {blocks.length > 0 && (
              <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'center' }}>
                <AddBlockPicker onAdd={addBlock} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

// ─── Create Chapter Modal ────────────────────────────────────────────────────
const CreateModal = ({ onClose, onCreated, count }) => {
  const [title, setTitle] = useState('');
  const [id, setId] = useState('');
  const [category, setCategory] = useState('Getting Started');
  const [loading, setLoading] = useState(false);

  const handleTitle = (v) => {
    setTitle(v);
    setId('ch-' + slugify(v));
  };

  const create = async () => {
    if (!title || !id) { toast.error('Title is required'); return; }
    setLoading(true);
    const { error } = await supabase.from('chapters').insert({
      id, title, category, tier: 'free',
      is_published: false, order_index: count + 1, blocks: [],
    });
    if (error) toast.error(error.message);
    else { toast.success('Chapter created!'); onCreated(); onClose(); }
    setLoading(false);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ width: '100%', maxWidth: '460px', background: D.surface, border: `1px solid ${D.border}`, borderRadius: '20px', padding: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h2 style={{ color: D.text, fontSize: '17px', fontWeight: 800, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>New Chapter</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.text3 }}><X size={18} /></button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={S.label}>Chapter Title</label>
            <input value={title} onChange={e => handleTitle(e.target.value)} placeholder="e.g. Spring Security Deep Dive"
              style={S.input} onFocus={e => e.target.style.borderColor = D.accent} onBlur={e => e.target.style.borderColor = D.border} autoFocus />
          </div>
          <div>
            <label style={S.label}>Slug (auto-generated)</label>
            <input value={id} onChange={e => setId(e.target.value)} placeholder="ch-spring-security"
              style={{ ...S.input, fontFamily: 'monospace', color: D.text3 }} />
          </div>
          <div>
            <label style={S.label}>Category</label>
            <select value={category} onChange={e => setCategory(e.target.value)} style={S.input}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
            <button onClick={onClose} style={{ ...S.btn('ghost'), flex: 1 }}>Cancel</button>
            <button onClick={create} disabled={loading} style={{ ...S.btn('primary'), flex: 1 }}>
              {loading ? <Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> : <Plus size={14} />}
              Create Chapter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Main Admin Portal ────────────────────────────────────────────────────────
export default function AdminPortal() {
  const [user, setUser]       = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null); // chapter being edited
  const [search, setSearch]   = useState('');
  const [filterTier, setFilterTier] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showCreate, setShowCreate] = useState(false);

  // ── Auth ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user || null);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => {
      setUser(s?.user || null);
    });
    return () => subscription.unsubscribe();
  }, []);

  // ── Select chapter (load full data with blocks) ───────────────────────────
  const selectChapter = useCallback(async (ch) => {
    if (selected?.id === ch.id) { setSelected(null); return; }
    setSelected({ ...ch, _loading: true });
    const { data, error } = await supabase.from('chapters').select('*').eq('id', ch.id).single();
    if (error) { toast.error('Failed to load chapter'); setSelected(null); return; }
    setSelected(data);
  }, [selected]);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('chapters')
      .select('id, title, category, tier, is_published, order_index')
      .order('order_index');
    setChapters(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { if (user) load(); }, [user, load]);

  // ── Delete chapter ────────────────────────────────────────────────────────
  const deleteChapter = async (ch) => {
    if (!window.confirm(`Delete "${ch.title}"? This is permanent.`)) return;
    const { error } = await supabase.from('chapters').delete().eq('id', ch.id);
    if (error) toast.error(error.message);
    else { toast.success('Deleted'); if (selected?.id === ch.id) setSelected(null); load(); }
  };

  // ── Quick toggle publish ──────────────────────────────────────────────────
  const togglePublish = async (ch, e) => {
    e.stopPropagation();
    const next = !ch.is_published;
    const { error } = await supabase.from('chapters').update({ is_published: next }).eq('id', ch.id);
    if (error) toast.error(error.message);
    else {
      toast.success(next ? '🚀 Published' : 'Set to Draft');
      setChapters(cs => cs.map(c => c.id === ch.id ? { ...c, is_published: next } : c));
    }
  };

  const filteredChapters = chapters.filter(ch => {
    const matchSearch = ch.title.toLowerCase().includes(search.toLowerCase()) || ch.id.includes(search.toLowerCase());
    const matchTier = filterTier === 'all' || ch.tier === filterTier;
    const matchStatus = filterStatus === 'all' || (filterStatus === 'live' ? ch.is_published : !ch.is_published);
    return matchSearch && matchTier && matchStatus;
  });

  if (authLoading) return (
    <div style={{ minHeight: '100vh', background: D.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Loader2 size={28} style={{ color: D.text3, animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (!user) return <LoginScreen />;

  // ── Main Layout ─────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', background: D.bg, display: 'flex', flexDirection: 'column' }}>
      <Toaster position="bottom-right"
        toastOptions={{ style: { background: D.surface, color: D.text, border: `1px solid ${D.border}`, borderRadius: '10px' } }} />

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${D.border2}; border-radius: 3px; }
        input, textarea, select { color-scheme: dark; }
      `}</style>

      {/* Top Nav */}
      <div style={{ height: '52px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', background: D.surface, borderBottom: `1px solid ${D.border}`, flexShrink: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: `linear-gradient(135deg, ${D.accent}, ${D.accent2})`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '14px' }}>J</div>
          <span style={{ color: D.text, fontWeight: 800, fontSize: '14px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Admin CMS</span>
          <span style={{ fontSize: '11px', color: D.text3, padding: '2px 8px', background: D.surface2, border: `1px solid ${D.border}`, borderRadius: '6px' }}>Pro Engineer</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '12px', color: D.text3 }}>{user.email}</span>
          <button onClick={() => supabase.auth.signOut()} style={{ ...S.btn('ghost'), padding: '5px 10px' }}>
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </div>

      {/* Body: Left list + Right editor */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* ── Left Panel: Chapter List ── */}
        <div style={{ width: '300px', flexShrink: 0, borderRight: `1px solid ${D.border}`, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: D.surface }}>
          {/* List header */}
          <div style={{ padding: '14px 14px 10px', borderBottom: `1px solid ${D.border}`, flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: D.text3, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Chapters <span style={{ color: D.text2 }}>({filteredChapters.length})</span>
              </span>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button onClick={load} style={{ ...S.btn('ghost'), padding: '4px 8px' }} title="Refresh">
                  <RefreshCw size={12} />
                </button>
                <button onClick={() => setShowCreate(true)} style={{ ...S.btn('primary'), padding: '5px 10px', fontSize: '12px' }}>
                  <Plus size={13} /> New
                </button>
              </div>
            </div>

            {/* Search */}
            <div style={{ position: 'relative', marginBottom: '8px' }}>
              <Search size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: D.text3 }} />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search chapters…"
                style={{ ...S.input, paddingLeft: '30px', fontSize: '13px', padding: '7px 10px 7px 30px' }} />
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: '6px' }}>
              {[['all', 'All'], ['live', '🟢 Live'], ['draft', '⚪ Draft']].map(([v, l]) => (
                <button key={v} onClick={() => setFilterStatus(v)}
                  style={{ flex: 1, padding: '4px 6px', borderRadius: '7px', border: `1px solid ${filterStatus === v ? D.accent : D.border}`, background: filterStatus === v ? 'rgba(37,99,235,0.12)' : 'transparent', color: filterStatus === v ? '#60a5fa' : D.text3, fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* Chapter list */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
            {loading && (
              <div style={{ textAlign: 'center', padding: '2rem', color: D.text3 }}>
                <Loader2 size={20} style={{ animation: 'spin 0.7s linear infinite', margin: '0 auto' }} />
              </div>
            )}
            {!loading && filteredChapters.map(ch => (
              <div key={ch.id}
                onClick={() => selectChapter(ch)}
                role="button"
                style={{
                  width: '100%', display: 'flex', alignItems: 'flex-start', gap: '10px',
                  padding: '10px 10px', borderRadius: '10px', border: `1px solid ${selected?.id === ch.id ? D.accent : 'transparent'}`,
                  background: selected?.id === ch.id ? 'rgba(37,99,235,0.08)' : 'transparent',
                  cursor: 'pointer', textAlign: 'left', marginBottom: '2px', transition: 'all 0.1s',
                }}
                onMouseEnter={e => { if (selected?.id !== ch.id) e.currentTarget.style.background = D.surface2; }}
                onMouseLeave={e => { if (selected?.id !== ch.id) e.currentTarget.style.background = 'transparent'; }}
              >
                {/* Status dot */}
                <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: ch.is_published ? D.green : D.border2, marginTop: '6px', flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: D.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', lineHeight: 1.4 }}>
                    {ch.title}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
                    <span style={{ fontSize: '10px', color: D.text3 }}>{ch.id}</span>
                    {ch.tier === 'premium' && (
                      <span style={{ fontSize: '9px', fontWeight: 700, color: D.amber, background: 'rgba(245,158,11,0.12)', padding: '1px 5px', borderRadius: '4px' }}>PRO</span>
                    )}
                  </div>
                </div>
                {/* Quick publish toggle */}
                <button
                  onClick={e => togglePublish(ch, e)}
                  title={ch.is_published ? 'Unpublish' : 'Publish'}
                  style={{ flexShrink: 0, background: 'none', border: 'none', cursor: 'pointer', color: ch.is_published ? D.green : D.text3, padding: '2px', transition: 'color 0.15s' }}
                >
                  {ch.is_published ? <Eye size={13} /> : <EyeOff size={13} />}
                </button>
                {/* Delete */}
                <button
                  onClick={e => { e.stopPropagation(); deleteChapter(ch); }}
                  style={{ flexShrink: 0, background: 'none', border: 'none', cursor: 'pointer', color: D.text3, padding: '2px', transition: 'color 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.color = D.red}
                  onMouseLeave={e => e.currentTarget.style.color = D.text3}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
            {!loading && filteredChapters.length === 0 && (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: D.text3 }}>
                <AlertCircle size={24} style={{ margin: '0 auto 10px', opacity: 0.4 }} />
                <p style={{ fontSize: '13px' }}>No chapters found</p>
              </div>
            )}
          </div>
        </div>

        {/* ── Right Panel: Editor or Empty State ── */}
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {selected?._loading ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.text3 }}>
              <Loader2 size={24} style={{ animation: 'spin 0.7s linear infinite' }} />
            </div>
          ) : selected ? (
            <ChapterEditor
              key={selected.id}
              chapter={selected}
              onSaved={(updated) => {
                setChapters(cs => cs.map(c => c.id === updated.id ? { ...c, ...updated } : c));
                setSelected(updated);
              }}
              onClose={() => setSelected(null)}
            />
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '16px', color: D.text3 }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '20px', background: D.surface2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <PenLine size={28} style={{ opacity: 0.4 }} />
              </div>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '16px', fontWeight: 700, color: D.text2, marginBottom: '6px' }}>Select a chapter to edit</p>
                <p style={{ fontSize: '13px' }}>or create a new one from the panel</p>
              </div>
              <button onClick={() => setShowCreate(true)} style={{ ...S.btn('primary'), marginTop: '8px' }}>
                <Plus size={14} /> New Chapter
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {showCreate && (
        <CreateModal onClose={() => setShowCreate(false)} onCreated={load} count={chapters.length} />
      )}
    </div>
  );
}
