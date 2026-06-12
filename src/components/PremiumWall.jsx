import { Zap, Lock, CheckCircle, ArrowRight } from 'lucide-react';

const FEATURES = [
  'All 20 engineering modules — fully unlocked',
  'JVM internals, GC tuning, Spring architecture',
  'Kafka, Redis, Distributed systems mastery',
  '50+ Staff-level interview Q&As with production context',
  'System design deep-dives with diagrams',
  'Salary negotiation playbook',
  'DSA patterns, complexity cheat sheets',
];

/**
 * PremiumWall — shown when a logged-in free-tier user tries to access a premium chapter.
 * Props:
 *   chapterTitle — string
 *   onUpgrade    — () => void  (opens upgrade flow / mailto / payment link)
 *   previewBlocks — first 2-3 rendered blocks to tease the content (optional)
 */
export default function PremiumWall({ chapterTitle, onUpgrade, previewContent }) {
  return (
    <div style={{ position: 'relative' }}>
      {/* Faded preview of content */}
      {previewContent && (
        <div style={{ position: 'relative', marginBottom: 0 }}>
          <div style={{ pointerEvents: 'none', userSelect: 'none' }}>
            {previewContent}
          </div>
          {/* Fade gradient */}
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            height: '260px',
            background: 'linear-gradient(to bottom, transparent, var(--c-bg) 85%)',
            pointerEvents: 'none',
          }} />
        </div>
      )}

      {/* Paywall card */}
      <div style={{
        margin: previewContent ? '-60px auto 0' : '3rem auto 0',
        maxWidth: '600px',
        borderRadius: '24px',
        overflow: 'hidden',
        border: '1px solid var(--c-border)',
        boxShadow: '0 24px 64px rgba(0,0,0,0.10)',
        background: 'var(--c-surface)',
        position: 'relative',
      }}>
        {/* Top gradient strip */}
        <div style={{ height: '4px', background: 'linear-gradient(to right, #2563eb, #7c3aed)' }} />

        <div style={{ padding: '2.5rem 2.5rem 2rem' }}>
          {/* Icon + lock badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.25rem' }}>
            <div style={{
              width: '48px', height: '48px', borderRadius: '14px',
              background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 16px rgba(37,99,235,0.25)',
            }}>
              <Zap style={{ width: '24px', height: '24px', color: 'white' }} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#d97706', background: 'rgba(217,119,6,0.1)', border: '1px solid rgba(217,119,6,0.2)', padding: '2px 8px', borderRadius: '20px' }}>
                  Premium Content
                </span>
                <Lock style={{ width: '13px', height: '13px', color: '#d97706' }} />
              </div>
            </div>
          </div>

          <h2 style={{
            fontSize: '22px', fontWeight: 800, color: 'var(--c-text)',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            letterSpacing: '-0.03em', marginBottom: '8px', lineHeight: 1.25,
          }}>
            {chapterTitle ? `"${chapterTitle}" is a Premium module` : 'This is a Premium module'}
          </h2>
          <p style={{ color: 'var(--c-text-2)', fontSize: '14.5px', lineHeight: 1.65, marginBottom: '1.75rem', maxWidth: '48ch' }}>
            Upgrade to unlock this chapter and get full access to the entire Pro Engineer Masterclass.
          </p>

          {/* Feature list */}
          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {FEATURES.map((f, i) => (
              <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '13.5px', color: 'var(--c-text-2)' }}>
                <CheckCircle style={{ width: '15px', height: '15px', color: '#10b981', flexShrink: 0, marginTop: '2px' }} />
                {f}
              </li>
            ))}
          </ul>

          {/* CTA buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button
              id="upgrade-premium-btn"
              onClick={onUpgrade}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                padding: '14px 24px', borderRadius: '12px', border: 'none',
                background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                color: 'white', fontWeight: 700, fontSize: '15px',
                cursor: 'pointer', boxShadow: '0 4px 20px rgba(37,99,235,0.3)',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              Upgrade to Premium
              <ArrowRight style={{ width: '16px', height: '16px' }} />
            </button>
          </div>

          <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '12px', color: 'var(--c-text-3)' }}>
            One-time purchase · Lifetime access · No subscription
          </p>
        </div>
      </div>
    </div>
  );
}
