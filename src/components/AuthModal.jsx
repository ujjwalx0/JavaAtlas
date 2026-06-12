import { useState } from 'react';
import { supabase } from '../supabaseClient';
import { X, Mail, Lock, Eye, EyeOff, Zap, CheckCircle } from 'lucide-react';

const PERKS = [
  '20+ in-depth engineering modules',
  '50+ Staff-level interview Q&As',
  'System design deep-dives & diagrams',
  'Kafka, Redis, JVM, Spring mastery',
  'Salary negotiation playbook',
];

export default function AuthModal({ onClose, onSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false); // signup confirmation

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        const { data, error: err } = await supabase.auth.signUp({ email, password });
        if (err) throw err;
        // Insert user profile row with free tier
        if (data?.user) {
          await supabase.from('user_profiles').upsert({
            id: data.user.id,
            email: data.user.email,
            tier: 'free',
          }, { onConflict: 'id' });
        }
        setDone(true);
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        onSuccess?.();
        onClose?.();
      }
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 999,
        background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1rem',
      }}
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div style={{
        width: '100%', maxWidth: '860px',
        background: 'var(--c-surface)',
        border: '1px solid var(--c-border)',
        borderRadius: '24px',
        overflow: 'hidden',
        boxShadow: '0 32px 80px rgba(0,0,0,0.2)',
        display: 'flex',
        minHeight: '520px',
      }}>
        {/* ── Left Panel — Benefits ── */}
        <div style={{
          flex: '0 0 360px', display: 'none',
          flexDirection: 'column', justifyContent: 'space-between',
          padding: '2.5rem',
          background: 'linear-gradient(140deg, #1e40af 0%, #6d28d9 100%)',
          position: 'relative', overflow: 'hidden',
        }}
          className="auth-left-panel"
        >
          {/* Decorative blobs */}
          <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '220px', height: '220px', borderRadius: '50%', background: 'rgba(255,255,255,0.07)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: '-40px', left: '-40px', width: '160px', height: '160px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', pointerEvents: 'none' }} />

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2rem' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Zap style={{ width: '18px', height: '18px', color: '#fbbf24' }} />
              </div>
              <span style={{ color: 'white', fontWeight: 800, fontSize: '16px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Pro Engineer</span>
            </div>

            <h2 style={{ color: 'white', fontSize: '26px', fontWeight: 800, lineHeight: 1.2, marginBottom: '12px', fontFamily: "'Plus Jakarta Sans', sans-serif", letterSpacing: '-0.03em' }}>
              Unlock the full<br />Masterclass
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px', lineHeight: 1.6, marginBottom: '2rem' }}>
              Everything you need to reach Staff/Principal Engineer level.
            </p>

            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {PERKS.map((p, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', color: 'rgba(255,255,255,0.9)', fontSize: '13.5px', lineHeight: 1.5 }}>
                  <CheckCircle style={{ width: '16px', height: '16px', color: '#4ade80', shrink: 0, marginTop: '2px', flexShrink: 0 }} />
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>
            Join 2,000+ engineers levelling up
          </div>
        </div>

        {/* ── Right Panel — Form ── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '2.5rem', position: 'relative' }}>
          {/* Close */}
          <button
            onClick={onClose}
            style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--c-surface2)', border: '1px solid var(--c-border)', color: 'var(--c-text-2)', cursor: 'pointer' }}
          >
            <X style={{ width: '16px', height: '16px' }} />
          </button>

          {done ? (
            /* ── Signup Confirmation ── */
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: '16px' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--c-accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' }}>
                <CheckCircle style={{ width: '32px', height: '32px', color: 'var(--c-accent)' }} />
              </div>
              <h3 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--c-text)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Check your email</h3>
              <p style={{ color: 'var(--c-text-2)', fontSize: '14px', maxWidth: '30ch', lineHeight: 1.65 }}>
                We sent a confirmation link to <strong>{email}</strong>. Click it to activate your account.
              </p>
              <button
                onClick={() => setMode('login') || setDone(false)}
                style={{ marginTop: '8px', fontSize: '13px', color: 'var(--c-accent)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
              >
                Back to sign in →
              </button>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--c-text)', fontFamily: "'Plus Jakarta Sans', sans-serif", letterSpacing: '-0.03em', marginBottom: '6px' }}>
                  {mode === 'login' ? 'Welcome back' : 'Create your account'}
                </h2>
                <p style={{ color: 'var(--c-text-2)', fontSize: '14px' }}>
                  {mode === 'login'
                    ? 'Sign in to access your premium content.'
                    : 'Sign up to start your engineering journey.'}
                </p>
              </div>

              <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Email */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--c-text-2)', marginBottom: '6px', letterSpacing: '0.04em', textTransform: 'uppercase' }}>Email</label>
                  <div style={{ position: 'relative' }}>
                    <Mail style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', color: 'var(--c-text-3)' }} />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      style={{
                        width: '100%', padding: '11px 14px 11px 42px',
                        fontSize: '14px', borderRadius: '10px',
                        border: '1px solid var(--c-border)',
                        background: 'var(--c-bg)', color: 'var(--c-text)',
                        outline: 'none', boxSizing: 'border-box',
                      }}
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--c-text-2)', marginBottom: '6px', letterSpacing: '0.04em', textTransform: 'uppercase' }}>Password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', color: 'var(--c-text-3)' }} />
                    <input
                      type={showPw ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder={mode === 'signup' ? 'Min 6 characters' : '••••••••'}
                      minLength={6}
                      style={{
                        width: '100%', padding: '11px 42px 11px 42px',
                        fontSize: '14px', borderRadius: '10px',
                        border: '1px solid var(--c-border)',
                        background: 'var(--c-bg)', color: 'var(--c-text)',
                        outline: 'none', boxSizing: 'border-box',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(p => !p)}
                      style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--c-text-3)', padding: 0 }}
                    >
                      {showPw ? <EyeOff style={{ width: '16px', height: '16px' }} /> : <Eye style={{ width: '16px', height: '16px' }} />}
                    </button>
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div style={{ fontSize: '13px', color: '#dc2626', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '10px 14px' }}>
                    {error}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    padding: '13px', borderRadius: '12px', border: 'none',
                    background: 'linear-gradient(135deg, var(--c-accent), var(--c-accent-2))',
                    color: 'white', fontWeight: 700, fontSize: '15px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.7 : 1,
                    transition: 'all 0.15s',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  }}
                >
                  {loading && <span style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />}
                  {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
                </button>
              </form>

              {/* Toggle mode */}
              <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '13.5px', color: 'var(--c-text-2)' }}>
                {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                <button
                  onClick={() => { setMode(m => m === 'login' ? 'signup' : 'login'); setError(''); }}
                  style={{ color: 'var(--c-accent)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '13.5px' }}
                >
                  {mode === 'login' ? 'Sign up free' : 'Sign in'}
                </button>
              </p>
            </>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (min-width: 640px) { .auth-left-panel { display: flex !important; } }
      `}</style>
    </div>
  );
}
