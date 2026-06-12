import { useState, useEffect, useRef } from 'react';
import { supabase } from './supabaseClient';
import BlockRenderer from './components/BlockRenderer';
import AuthModal from './components/AuthModal';
import PremiumWall from './components/PremiumWall';
import { Toaster, toast } from 'react-hot-toast';
import {
  FileText, Lock, ChevronRight, X,
  BookOpen, Sun, Moon, Download, User, LogOut,
  Crown, Zap, ChevronDown, ArrowRight, Search,
  Clock, Star,
} from 'lucide-react';

// ─── Loading Skeleton ────────────────────────────────────────────────────────
const LoadingSkeleton = () => (
  <div style={{ paddingTop: '1rem' }}>
    {[['66%', '100%', '80%'], ['100%', '70%']].map((row, ri) => (
      <div key={ri} style={{ marginBottom: '2rem' }}>
        {row.map((w, i) => (
          <div key={i} style={{ height: ri === 0 && i === 0 ? '40px' : '16px', width: w, borderRadius: '8px', background: 'var(--c-surface2)', marginBottom: '10px', animation: 'pulse 1.5s ease-in-out infinite' }} />
        ))}
      </div>
    ))}
    <div style={{ height: '200px', borderRadius: '16px', background: 'var(--c-surface2)', margin: '2rem 0', animation: 'pulse 1.5s ease-in-out infinite' }} />
    {['100%', '90%', '75%'].map((w, i) => (
      <div key={i} style={{ height: '16px', width: w, borderRadius: '8px', background: 'var(--c-surface2)', marginBottom: '10px', animation: 'pulse 1.5s ease-in-out infinite' }} />
    ))}
    <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} } @keyframes spin{to{transform:rotate(360deg)}}`}</style>
  </div>
);

// ─── User Menu ────────────────────────────────────────────────────────────────
const UserMenu = ({ user, userTier, onSignOut, onUpgrade }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const isPremium = userTier === 'premium';

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button onClick={() => setOpen(o => !o)} style={{
        display: 'flex', alignItems: 'center', gap: '7px',
        padding: '4px 12px 4px 5px', borderRadius: '24px',
        border: '1px solid var(--c-border)', background: 'var(--c-surface)', cursor: 'pointer',
      }}>
        <div style={{ width: '26px', height: '26px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: isPremium ? 'linear-gradient(135deg,#f59e0b,#d97706)' : 'linear-gradient(135deg,var(--c-accent),var(--c-accent-2))' }}>
          {isPremium ? <Crown style={{ width: '13px', height: '13px', color: 'white' }} /> : <User style={{ width: '13px', height: '13px', color: 'white' }} />}
        </div>
        <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--c-text)', maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {user.email?.split('@')[0]}
        </span>
        {isPremium && <span style={{ fontSize: '10px', fontWeight: 700, color: '#d97706', background: 'rgba(217,119,6,0.1)', padding: '1px 6px', borderRadius: '10px' }}>Pro</span>}
      </button>

      {open && (
        <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', minWidth: '220px', background: 'var(--c-surface)', border: '1px solid var(--c-border)', borderRadius: '14px', boxShadow: '0 12px 40px rgba(0,0,0,0.12)', padding: '8px', zIndex: 200 }}>
          <div style={{ padding: '10px 12px 12px', borderBottom: '1px solid var(--c-border)', marginBottom: '6px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--c-text-3)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '2px' }}>Signed in as</div>
            <div style={{ fontSize: '13px', color: 'var(--c-text)', fontWeight: 600, wordBreak: 'break-all' }}>{user.email}</div>
            <div style={{ marginTop: '8px', display: 'inline-block', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: isPremium ? '#d97706' : '#6b7280', background: isPremium ? 'rgba(217,119,6,0.1)' : 'var(--c-surface2)', padding: '2px 8px', borderRadius: '10px' }}>
              {isPremium ? '✦ Premium' : 'Free Plan'}
            </div>
          </div>
          {!isPremium && (
            <button onClick={() => { setOpen(false); onUpgrade(); }} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '8px', padding: '9px 12px', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: 'white', fontWeight: 700, fontSize: '13px', cursor: 'pointer', marginBottom: '4px' }}>
              <Zap style={{ width: '14px', height: '14px' }} /> Upgrade to Premium
            </button>
          )}
          <button onClick={() => { setOpen(false); onSignOut(); }} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '8px', padding: '9px 12px', borderRadius: '8px', border: 'none', background: 'transparent', color: 'var(--c-text-2)', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--c-surface2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <LogOut style={{ width: '14px', height: '14px' }} /> Sign out
          </button>
        </div>
      )}
    </div>
  );
};

// ─── Curriculum Drawer ────────────────────────────────────────────────────────
const CurriculumDrawer = ({ categories, chapters, activeChapterId, isPremiumUser, onNavigate, onClose }) => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState(null);

  const filtered = search
    ? chapters.filter(ch => ch.title.toLowerCase().includes(search.toLowerCase()))
    : null;

  return (
    <div style={{ position: 'fixed', inset: 0, top: '56px', zIndex: 40, display: 'flex' }}>
      {/* Backdrop */}
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.25)', backdropFilter: 'blur(4px)' }} />

      {/* Drawer panel */}
      <div style={{
        position: 'relative', zIndex: 1,
        width: '100%', maxWidth: '860px', margin: '0 auto',
        background: 'var(--c-bg)', borderBottom: '1px solid var(--c-border)',
        maxHeight: 'calc(100vh - 56px)', overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
      }}>
        {/* Search bar */}
        <div style={{ padding: '16px 24px 12px', borderBottom: '1px solid var(--c-border)', flexShrink: 0 }}>
          <div style={{ position: 'relative' }}>
            <Search style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', width: '15px', height: '15px', color: 'var(--c-text-3)' }} />
            <input
              autoFocus
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search modules…"
              style={{ width: '100%', padding: '10px 14px 10px 40px', borderRadius: '12px', border: '1px solid var(--c-border)', background: 'var(--c-surface)', color: 'var(--c-text)', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: '16px 24px 24px' }}>
          {/* Search results */}
          {filtered ? (
            <div>
              <p style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--c-text-3)', marginBottom: '12px' }}>
                {filtered.length} result{filtered.length !== 1 ? 's' : ''}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {filtered.map((ch, i) => {
                  const locked = ch.tier === 'premium' && !isPremiumUser;
                  return (
                    <button key={i} onClick={() => { onNavigate(ch.id); onClose(); }} style={{
                      display: 'flex', alignItems: 'center', gap: '12px', width: '100%',
                      padding: '10px 14px', borderRadius: '10px', border: 'none',
                      background: activeChapterId === ch.id ? 'var(--c-accent-soft)' : 'transparent',
                      color: 'var(--c-text)', cursor: 'pointer', textAlign: 'left',
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = activeChapterId === ch.id ? 'var(--c-accent-soft)' : 'var(--c-surface2)'}
                      onMouseLeave={e => e.currentTarget.style.background = activeChapterId === ch.id ? 'var(--c-accent-soft)' : 'transparent'}
                    >
                      <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: locked ? 'rgba(217,119,6,0.08)' : 'var(--c-accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {locked ? <Lock style={{ width: '13px', height: '13px', color: 'var(--c-amber)' }} /> : <FileText style={{ width: '13px', height: '13px', color: 'var(--c-accent)' }} />}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--c-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ch.title}</div>
                        <div style={{ fontSize: '11px', color: 'var(--c-text-3)', marginTop: '2px' }}>{ch.category}</div>
                      </div>
                      {ch.tier === 'premium' && (
                        <span style={{ fontSize: '10px', fontWeight: 700, color: isPremiumUser ? 'var(--c-accent)' : 'var(--c-amber)', background: isPremiumUser ? 'var(--c-accent-soft)' : 'var(--c-amber-soft)', padding: '2px 7px', borderRadius: '8px', flexShrink: 0 }}>
                          {isPremiumUser ? '✓ Pro' : 'Pro'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Category grid */
            <div>
              {/* Stats */}
              <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--c-border)' }}>
                {[
                  { icon: BookOpen, label: `${chapters.length} Modules` },
                  { icon: Clock, label: '80+ Hours' },
                  { icon: Star, label: '200+ Patterns' },
                ].map(({ icon: Icon, label }, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, color: 'var(--c-text-2)' }}>
                    <Icon style={{ width: '14px', height: '14px', color: 'var(--c-accent)' }} />
                    {label}
                  </div>
                ))}
              </div>

              {/* Category accordion */}
              {categories.map((cat, ci) => {
                const isOpen = activeCategory === ci || cat.chapters.some(ch => ch.id === activeChapterId);
                return (
                  <div key={ci} style={{ marginBottom: '6px', border: '1px solid var(--c-border)', borderRadius: '14px', overflow: 'hidden' }}>
                    <button
                      onClick={() => setActiveCategory(isOpen ? null : ci)}
                      style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '12px', padding: '13px 16px', background: isOpen ? 'var(--c-surface)' : 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                    >
                      <BookOpen style={{ width: '14px', height: '14px', color: 'var(--c-accent)', flexShrink: 0 }} />
                      <span style={{ flex: 1, fontSize: '13.5px', fontWeight: 700, color: 'var(--c-text)' }}>{cat.title}</span>
                      <span style={{ fontSize: '11px', color: 'var(--c-text-3)', fontWeight: 600 }}>{cat.chapters.length} modules</span>
                      <ChevronDown style={{ width: '14px', height: '14px', color: 'var(--c-text-3)', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0 }} />
                    </button>

                    {isOpen && (
                      <div style={{ borderTop: '1px solid var(--c-border)', padding: '8px', background: 'var(--c-surface)' }}>
                        {cat.chapters.map((ch, i) => {
                          const locked = ch.tier === 'premium' && !isPremiumUser;
                          const isActive = ch.id === activeChapterId;
                          return (
                            <button key={i} onClick={() => { onNavigate(ch.id); onClose(); }} style={{
                              width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 12px', borderRadius: '8px',
                              border: `1px solid ${isActive ? 'rgba(37,99,235,0.2)' : 'transparent'}`,
                              background: isActive ? 'var(--c-accent-soft)' : 'transparent', cursor: 'pointer', textAlign: 'left', marginBottom: '2px',
                            }}
                              onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'var(--c-surface2)'; }}
                              onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                            >
                              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: isActive ? 'var(--c-accent)' : locked ? 'var(--c-amber)' : 'var(--c-border)', flexShrink: 0 }} />
                              <span style={{ flex: 1, fontSize: '13.5px', fontWeight: isActive ? 700 : 500, color: isActive ? 'var(--c-accent)' : 'var(--c-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ch.title}</span>
                              {ch.tier === 'premium' && (
                                <span style={{ fontSize: '10px', fontWeight: 700, color: isPremiumUser ? 'var(--c-accent)' : 'var(--c-amber)', flexShrink: 0 }}>
                                  {isPremiumUser ? '✓' : <Lock style={{ width: '11px', height: '11px' }} />}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [activeChapterId, setActiveChapterId] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    return hash || 'ch-overview';
  });

  const [chapterData, setChapterData]         = useState(null);
  const [chapters, setChapters]               = useState([]);
  const [categories, setCategories]           = useState([]);
  const [loading, setLoading]                 = useState(true);
  const [menuOpen, setMenuOpen]               = useState(false);
  const [theme, setTheme]                     = useState('light');
  const [readingProgress, setReadingProgress] = useState(0);
  const [headings, setHeadings]               = useState([]);

  // Auth
  const [user, setUser]               = useState(null);
  const [userTier, setUserTier]       = useState('free');
  const [authLoading, setAuthLoading] = useState(true);
  const [showAuthModal, setShowAuthModal]   = useState(false);
  const [pendingChapterId, setPendingChapterId] = useState(null);

  const contentRef = useRef(null);
  const cache = useRef({});

  // ── Sync URL Hash ────────────────────────────────────────────────────────
  useEffect(() => {
    if (activeChapterId) window.location.hash = activeChapterId;
  }, [activeChapterId]);

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash && hash !== activeChapterId) setActiveChapterId(hash);
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [activeChapterId]);

  // ── Auth ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) { setUser(session.user); fetchUserTier(session.user.id); }
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_e, s) => {
      if (s?.user) { setUser(s.user); fetchUserTier(s.user.id); }
      else { setUser(null); setUserTier('free'); }
    });
    return () => subscription.unsubscribe();
  }, []);

  const fetchUserTier = async (id) => {
    const { data } = await supabase.from('user_profiles').select('tier').eq('id', id).single();
    setUserTier(data?.tier || 'free');
  };

  const handleSignOut = async () => { await supabase.auth.signOut(); toast('Signed out'); };
  const handleUpgrade = () => toast('Contact: proengineermasterclass@gmail.com', { icon: '✉️', duration: 5000 });
  const isPremiumUser = userTier === 'premium';

  // ── Theme ───────────────────────────────────────────────────────────────────
  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark'); }, [theme]);

  // ── Reading Progress ────────────────────────────────────────────────────────
  useEffect(() => {
    const fn = () => { const h = document.documentElement.scrollHeight - window.innerHeight; setReadingProgress(h > 0 ? window.scrollY / h : 0); };
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  // ── Load Chapter List ───────────────────────────────────────────────────────
  useEffect(() => {
    supabase.from('chapters').select('id,title,category,tier,order_index,pdf_url').eq('is_published', true).order('order_index')
      .then(({ data }) => {
        if (!data) return;
        setChapters(data);
        const g = {};
        data.forEach(ch => { const k = ch.category || 'Other'; if (!g[k]) g[k] = []; g[k].push(ch); });
        setCategories(Object.keys(g).map(k => ({ title: k, chapters: g[k] })));
      });
  }, []);

  // ── Load Chapter Content ────────────────────────────────────────────────────
  useEffect(() => {
    if (!activeChapterId) return;
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (cache.current[activeChapterId]) { setChapterData(cache.current[activeChapterId]); setLoading(false); return; }
    setLoading(true); setChapterData(null);
    supabase.from('chapters').select('*').eq('id', activeChapterId).single()
      .then(({ data, error }) => {
        const d = (error || !data) ? { type: 'error' } : { type: 'json', blocks: data.blocks || [], pdfUrl: data.pdf_url, tier: data.tier };
        cache.current[activeChapterId] = d;
        setChapterData(d); setLoading(false);
      });
  }, [activeChapterId]);

  // ── Extract TOC Headings ────────────────────────────────────────────────────
  useEffect(() => {
    if (loading || !contentRef.current) return;
    const els = contentRef.current.querySelectorAll('h2, h3');
    setHeadings(Array.from(els).map((el, i) => ({ i, text: el.textContent.replace(/^#+\s*/, '').trim(), level: el.tagName })).filter(h => h.text));
  }, [chapterData, loading]);

  // ── Navigate with premium gate ──────────────────────────────────────────────
  const navigateTo = (id) => {
    const ch = chapters.find(c => c.id === id);
    if (ch?.tier === 'premium' && !isPremiumUser && !user) {
      setPendingChapterId(id); setShowAuthModal(true); return;
    }
    setActiveChapterId(id);
  };

  const handleAuthSuccess = () => {
    if (pendingChapterId) { setActiveChapterId(pendingChapterId); setPendingChapterId(null); }
    toast.success('Welcome back! 👋');
  };

  const currentIdx = chapters.findIndex(c => c.id === activeChapterId);
  const prevCh = currentIdx > 0 ? chapters[currentIdx - 1] : null;
  const nextCh = currentIdx < chapters.length - 1 ? chapters[currentIdx + 1] : null;
  const isOverview = activeChapterId === 'ch-overview' || activeChapterId === null;
  const activeChapterMeta = chapters.find(c => c.id === activeChapterId);
  const isGated = activeChapterMeta?.tier === 'premium' && !isPremiumUser;
  const previewBlocks = chapterData?.blocks?.slice(0, 3) || [];

  return (
    <div className="min-h-screen" style={{ background: 'var(--c-bg)', color: 'var(--c-text)' }}>
      <Toaster position="bottom-right" toastOptions={{ style: { background: 'var(--c-surface)', color: 'var(--c-text)', border: '1px solid var(--c-border)', borderRadius: '10px', boxShadow: '0 4px 24px rgba(0,0,0,0.1)' } }} />
      <div className="bg-ambient" />

      {showAuthModal && <AuthModal onClose={() => { setShowAuthModal(false); setPendingChapterId(null); }} onSuccess={handleAuthSuccess} />}

      {/* Progress bar */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: '2px', zIndex: 100, pointerEvents: 'none' }}>
        <div style={{ height: '100%', width: `${readingProgress * 100}%`, background: 'linear-gradient(to right,var(--c-accent),var(--c-accent-2))', transition: 'width 0.1s ease-out' }} />
      </div>

      {/* ── Header ── */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 50, height: '56px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 20px', borderBottom: '1px solid var(--c-border)',
        background: 'rgba(249,247,244,0.9)', backdropFilter: 'blur(20px)',
      }}>
        <style>{`html.dark header { background: rgba(12,10,9,0.9) !important; }`}</style>

        {/* Logo */}
        <button onClick={() => navigateTo('ch-overview')} style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
          <div style={{ width: '30px', height: '30px', borderRadius: '9px', background: 'linear-gradient(135deg,var(--c-accent),var(--c-accent-2))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '14px', boxShadow: '0 2px 8px rgba(37,99,235,0.3)' }}>J</div>
          <span style={{ fontWeight: 800, fontSize: '15px', color: 'var(--c-text)', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Pro Engineer</span>
          <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '12px', background: 'var(--c-accent-soft)', color: 'var(--c-accent)', display: 'none' }} className="sm-inline">Masterclass</span>
        </button>

        {/* Right actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => setMenuOpen(o => !o)}
            style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '6px 12px', borderRadius: '10px', border: '1px solid var(--c-border)', background: menuOpen ? 'var(--c-surface2)' : 'var(--c-surface)', color: 'var(--c-text)', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
          >
            {menuOpen ? <X style={{ width: '14px', height: '14px' }} /> : <BookOpen style={{ width: '14px', height: '14px' }} />}
            <span>Curriculum</span>
            <ChevronDown style={{ width: '12px', height: '12px', opacity: 0.5, transform: menuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
          </button>

          <button onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} style={{ width: '34px', height: '34px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--c-border)', background: 'var(--c-surface)', color: 'var(--c-text-2)', cursor: 'pointer' }}>
            {theme === 'dark' ? <Sun style={{ width: '15px', height: '15px' }} /> : <Moon style={{ width: '15px', height: '15px' }} />}
          </button>

          {!authLoading && (
            user ? (
              <UserMenu user={user} userTier={userTier} onSignOut={handleSignOut} onUpgrade={handleUpgrade} />
            ) : (
              <button onClick={() => setShowAuthModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 14px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg,var(--c-accent),var(--c-accent-2))', color: 'white', fontWeight: 700, fontSize: '13px', cursor: 'pointer', boxShadow: '0 2px 10px rgba(37,99,235,0.25)' }}>
                <User style={{ width: '13px', height: '13px' }} /> Sign In
              </button>
            )
          )}
        </div>
      </header>

      {/* ── Curriculum Drawer ── */}
      {menuOpen && (
        <CurriculumDrawer
          categories={categories}
          chapters={chapters}
          activeChapterId={activeChapterId}
          isPremiumUser={isPremiumUser}
          onNavigate={(id) => { navigateTo(id); }}
          onClose={() => setMenuOpen(false)}
        />
      )}

      {/* ── Main ── */}
      <main style={{ maxWidth: '752px', margin: '0 auto', padding: '3rem 1.5rem 6rem' }}>

        {/* ─── OVERVIEW ─── */}
        {isOverview && (
          <div className="fade-in">
            {/* Hero */}
            <div style={{ marginBottom: '4rem', paddingTop: '1rem' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', padding: '4px 12px', borderRadius: '20px', marginBottom: '1.5rem', background: 'var(--c-accent-soft)', color: 'var(--c-accent)', border: '1px solid rgba(37,99,235,0.15)' }}>
                🚀 Staff Engineer Edition
              </div>
              <h1 style={{ fontSize: 'clamp(2.5rem,6vw,3.75rem)', fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1.08, color: 'var(--c-text)', fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: '1.25rem', marginTop: 0 }}>
                Master Advanced<br />Engineering.
              </h1>
              <p style={{ fontSize: '18px', lineHeight: 1.75, color: 'var(--c-text-2)', maxWidth: '50ch', marginBottom: '2rem', marginTop: 0 }}>
                The definitive handbook for Java Backend Engineers aiming for Staff/Principal roles at FAANG and top-tier companies.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <button onClick={() => chapters.length > 0 && navigateTo(chapters[0].id)} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg,var(--c-accent),var(--c-accent-2))', color: 'white', fontWeight: 700, fontSize: '14px', cursor: 'pointer', boxShadow: '0 4px 20px rgba(37,99,235,0.25)' }}>
                  Start Learning <ArrowRight style={{ width: '15px', height: '15px' }} />
                </button>
                {!user && (
                  <button onClick={() => setShowAuthModal(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 20px', borderRadius: '12px', border: '1px solid var(--c-border)', background: 'var(--c-surface)', color: 'var(--c-text)', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}>
                    <User style={{ width: '14px', height: '14px' }} /> Sign In
                  </button>
                )}
              </div>
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '12px', marginBottom: '4rem' }}>
              {[{ v: chapters.length || 20, l: 'Modules' }, { v: '80+', l: 'Hours' }, { v: '200+', l: 'Patterns' }].map((s, i) => (
                <div key={i} style={{ textAlign: 'center', padding: '1.25rem 1rem', borderRadius: '16px', border: '1px solid var(--c-border)', background: 'var(--c-surface)' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--c-accent)', fontFamily: "'Plus Jakarta Sans',sans-serif", lineHeight: 1.1 }}>{s.v}</div>
                  <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--c-text-3)', marginTop: '4px' }}>{s.l}</div>
                </div>
              ))}
            </div>

            {/* Curriculum — category sections */}
            {categories.map((cat, ci) => (
              <div key={ci} style={{ marginBottom: '3rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
                  <BookOpen style={{ width: '14px', height: '14px', color: 'var(--c-accent)', flexShrink: 0 }} />
                  <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--c-accent)' }}>{cat.title}</span>
                  <div style={{ flex: 1, height: '1px', background: 'var(--c-border)' }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '10px' }}>
                  {cat.chapters.map((ch, i) => {
                    const locked = ch.tier === 'premium' && !isPremiumUser;
                    return (
                      <button key={i} onClick={() => navigateTo(ch.id)} style={{
                        display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '14px 16px',
                        borderRadius: '14px', border: `1px solid ${activeChapterId === ch.id ? 'rgba(37,99,235,0.3)' : 'var(--c-border)'}`,
                        background: activeChapterId === ch.id ? 'var(--c-accent-soft)' : 'var(--c-surface)',
                        cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s', width: '100%',
                      }}
                        onMouseEnter={e => { if (activeChapterId !== ch.id) { e.currentTarget.style.borderColor = 'rgba(37,99,235,0.2)'; e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'; } }}
                        onMouseLeave={e => { if (activeChapterId !== ch.id) { e.currentTarget.style.borderColor = 'var(--c-border)'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; } }}
                      >
                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: locked ? 'rgba(217,119,6,0.08)' : 'var(--c-accent-soft)' }}>
                          {locked ? <Lock style={{ width: '13px', height: '13px', color: 'var(--c-amber)' }} /> : <FileText style={{ width: '13px', height: '13px', color: 'var(--c-accent)' }} />}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                            <span style={{ fontSize: '14px', fontWeight: 600, color: activeChapterId === ch.id ? 'var(--c-accent)' : 'var(--c-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ch.title}</span>
                          </div>
                          {ch.tier === 'premium' && (
                            <span style={{ fontSize: '10px', fontWeight: 700, color: isPremiumUser ? 'var(--c-accent)' : 'var(--c-amber)', background: isPremiumUser ? 'var(--c-accent-soft)' : 'var(--c-amber-soft)', padding: '1px 7px', borderRadius: '8px' }}>
                              {isPremiumUser ? 'Premium ✓' : 'Premium'}
                            </span>
                          )}
                        </div>
                        <ChevronRight style={{ width: '14px', height: '14px', color: 'var(--c-text-3)', flexShrink: 0, marginTop: '4px' }} />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ─── CHAPTER VIEW ─── */}
        {!isOverview && (
          <div className="fade-in">
            {/* PDF download */}
            {!loading && chapterData?.pdfUrl && isPremiumUser && (
              <div style={{ marginBottom: '2rem', padding: '1rem 1.25rem', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', background: 'var(--c-amber-soft)', border: '1px solid rgba(217,119,6,0.2)' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--c-amber)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <Download style={{ width: '13px', height: '13px' }} /> Downloadable PDF
                  </div>
                  <p style={{ fontSize: '12px', color: 'var(--c-text-2)', margin: 0 }}>Offline version available</p>
                </div>
                <a href={chapterData.pdfUrl} target="_blank" rel="noopener noreferrer" style={{ padding: '7px 14px', borderRadius: '8px', background: 'var(--c-amber)', color: 'white', fontWeight: 700, fontSize: '12px', textDecoration: 'none', flexShrink: 0 }}>Download</a>
              </div>
            )}

            {/* Inline TOC */}
            {!loading && !isGated && headings.length > 2 && (
              <div style={{ marginBottom: '2.5rem', padding: '1.25rem 1.5rem', borderRadius: '16px', border: '1px solid var(--c-border)', background: 'var(--c-surface)' }}>
                <p style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--c-text-3)', marginBottom: '12px', marginTop: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <BookOpen style={{ width: '12px', height: '12px' }} /> In this module
                </p>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {headings.map((h, i) => (
                    <li key={i}>
                      <button onClick={() => { const els = contentRef.current?.querySelectorAll('h2,h3') || []; const el = els[h.i]; if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' }); }}
                        style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '4px', paddingBottom: '4px', paddingLeft: h.level === 'H3' ? '16px' : '0', paddingRight: '0' }}>
                        <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--c-accent)', flexShrink: 0, opacity: 0.6 }} />
                        <span style={{ fontSize: '13.5px', fontWeight: 500, color: 'var(--c-text-2)', lineHeight: 1.4 }}
                          onMouseEnter={e => e.target.style.color = 'var(--c-accent)'}
                          onMouseLeave={e => e.target.style.color = 'var(--c-text-2)'}
                        >{h.text}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Chapter Content */}
            <div ref={contentRef}>
              {loading ? <LoadingSkeleton /> :
                isGated ? (
                  <PremiumWall
                    chapterTitle={activeChapterMeta?.title}
                    onUpgrade={() => { if (!user) setShowAuthModal(true); else handleUpgrade(); }}
                    previewContent={<div style={{ pointerEvents: 'none', userSelect: 'none' }}>{previewBlocks.map((b, i) => <BlockRenderer key={i} block={b} />)}</div>}
                  />
                ) : chapterData?.type === 'json' ? (
                  chapterData.blocks.map((b, i) => <BlockRenderer key={i} block={b} />)
                ) : (
                  <p style={{ color: 'var(--c-text-3)' }}>Content unavailable.</p>
                )
              }
            </div>

            {/* Prev / Next */}
            {!loading && !isGated && (prevCh || nextCh) && (
              <div style={{ marginTop: '5rem', paddingTop: '2rem', borderTop: '1px solid var(--c-border)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {prevCh ? (
                  <button onClick={() => navigateTo(prevCh.id)} style={{ padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--c-border)', background: 'var(--c-surface)', cursor: 'pointer', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '4px' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(37,99,235,0.2)'; e.currentTarget.style.background = 'var(--c-accent-soft)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--c-border)'; e.currentTarget.style.background = 'var(--c-surface)'; }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--c-text-3)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <ChevronRight style={{ width: '12px', height: '12px', transform: 'rotate(180deg)' }} /> Previous
                    </span>
                    <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--c-text)' }}>{prevCh.title}</span>
                  </button>
                ) : <div />}
                {nextCh ? (
                  <button onClick={() => navigateTo(nextCh.id)} style={{ padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--c-border)', background: 'var(--c-surface)', cursor: 'pointer', textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-end' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(37,99,235,0.2)'; e.currentTarget.style.background = 'var(--c-accent-soft)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--c-border)'; e.currentTarget.style.background = 'var(--c-surface)'; }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--c-text-3)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      Next <ChevronRight style={{ width: '12px', height: '12px' }} />
                    </span>
                    <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--c-text)' }}>{nextCh.title}</span>
                  </button>
                ) : <div />}
              </div>
            )}

            <footer style={{ marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid var(--c-border)', textAlign: 'center' }}>
              <p style={{ fontSize: '12px', color: 'var(--c-text-3)', margin: 0 }}>© {new Date().getFullYear()} Pro Engineer Masterclass · All rights reserved</p>
            </footer>
          </div>
        )}
      </main>
    </div>
  );
}
