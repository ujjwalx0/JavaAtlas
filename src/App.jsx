import { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import Prism from 'prismjs';
import 'prismjs/components/prism-java';

function App() {
  const [config, setConfig] = useState(null);
  const [activeChapterId, setActiveChapterId] = useState('ch-overview');
  const [chapterData, setChapterData] = useState({ type: 'html', content: '' });
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 1024);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(window.innerWidth > 1280);
  const [theme, setTheme] = useState('dark');
  const [headings, setHeadings] = useState([]);
  
  const contentRef = useRef(null);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, [theme]);

  // Load Config
  useEffect(() => {
    fetch('/config.json')
      .then(res => res.json())
      .then(data => setConfig(data));
  }, []);

  // Load Chapter
  useEffect(() => {
    if (!config) return;
    
    // Find chapter type
    let chapterType = 'html';
    for (const section of config.sections) {
      const ch = section.chapters.find(c => c.id === activeChapterId);
      if (ch && ch.type) {
        chapterType = ch.type;
      }
    }

    setLoading(true);
    const extension = chapterType === 'markdown' ? 'md' : 'html';
    fetch(`/chapters/${activeChapterId}.${extension}`)
      .then(res => {
        if (!res.ok) throw new Error('Not found');
        return res.text();
      })
      .then(text => {
        let processedText = text;
        if (chapterType === 'html') {
          // Remove <style> tags injected by AI
          processedText = processedText.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
          // Extract only the body content if a full HTML document was provided
          const bodyMatch = processedText.match(/<body[^>]*>([\s\S]*)<\/body>/i);
          if (bodyMatch) {
            processedText = bodyMatch[1];
          }
        }
        setChapterData({ type: chapterType, content: processedText });
        setLoading(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      })
      .catch(() => {
        setChapterData({ type: 'html', content: `<div style="padding:100px;text-align:center"><h3>Chapter Not Found</h3><p>Could not load /chapters/${activeChapterId}.${extension}</p></div>`});
        setLoading(false);
      });
  }, [activeChapterId, config]);

  // Extract Headings and format Code blocks after render
  useEffect(() => {
    if (loading || !contentRef.current) return;
    
    // Process code blocks for Prism and Copy buttons
    const preElements = contentRef.current.querySelectorAll('pre');
    preElements.forEach((preEl) => {
      let codeContainer = preEl.closest('.code-block');
      
      if (!codeContainer) {
        codeContainer = document.createElement('div');
        codeContainer.className = 'code-block relative my-6 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d0d1f] flex flex-col shadow-sm';
        preEl.parentNode.insertBefore(codeContainer, preEl);
        codeContainer.appendChild(preEl);
      }
      
      const codeEl = preEl.querySelector('code') || preEl;
      try { Prism.highlightElement(codeEl); } catch (e) {}
      
      if (!codeContainer.querySelector('.copy-btn')) {
        let header = codeContainer.querySelector('.code-header');
        if (!header) {
          header = document.createElement('div');
          header.className = 'code-header flex items-center justify-between bg-slate-200/50 dark:bg-white/5 border-b border-slate-200 dark:border-slate-800 px-4 py-2';
          
          let langName = 'Code';
          if (codeEl.className) {
            const match = codeEl.className.match(/language-(\w+)/);
            if (match) langName = match[1];
          }
          
          header.innerHTML = `
            <div class="code-dots flex gap-1.5">
              <div class="w-2.5 h-2.5 rounded-full bg-[#ff5f57]"></div>
              <div class="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]"></div>
              <div class="w-2.5 h-2.5 rounded-full bg-[#28ca41]"></div>
            </div>
            <div class="code-lang text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 font-mono flex items-center gap-3">${langName}</div>
          `;
          codeContainer.insertBefore(header, codeContainer.firstChild);
        }

        let actions = header.querySelector('.code-actions');
        if (!actions) {
          actions = document.createElement('div');
          actions.className = 'code-actions flex gap-2';
          header.appendChild(actions);
        }
        
        if (!actions.querySelector('.copy-btn')) {
          const btn = document.createElement('button');
          btn.className = 'copy-btn bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer transition-all flex items-center gap-1.5 shadow-sm hover:shadow hover:-translate-y-[1px] hover:text-slate-900 dark:hover:text-white';
          btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg> Copy`;
          btn.onclick = async () => {
            const textToCopy = codeEl.textContent;
            const successHtml = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Copied!`;
            const defaultHtml = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg> Copy`;
            
            const onSuccess = () => {
              btn.innerHTML = successHtml;
              btn.classList.add('!bg-green-50', '!dark:bg-green-500/10', '!border-green-200', '!dark:border-green-500/30', '!text-green-600', '!dark:text-green-400', 'shadow-none');
              setTimeout(() => {
                btn.innerHTML = defaultHtml;
                btn.className = 'copy-btn bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer transition-all flex items-center gap-1.5 shadow-sm hover:shadow hover:-translate-y-[1px] hover:text-slate-900 dark:hover:text-white';
              }, 2000);
            };

            try {
              if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(textToCopy);
                onSuccess();
              } else {
                throw new Error('Clipboard API not available');
              }
            } catch (err) {
              const textArea = document.createElement("textarea");
              textArea.value = textToCopy;
              textArea.style.position = "fixed";
              textArea.style.left = "-999999px";
              document.body.appendChild(textArea);
              textArea.select();
              try {
                document.execCommand('copy');
                onSuccess();
              } catch (e) {
                btn.innerHTML = `Failed`;
                setTimeout(() => btn.innerHTML = defaultHtml, 2000);
              }
              document.body.removeChild(textArea);
            }
          };
          actions.appendChild(btn);
        }
      }
    });

    // Extract headings for TOC
    const hElements = contentRef.current.querySelectorAll('h2, h3, h4');
    const newHeadings = [];
    hElements.forEach((h, idx) => {
      if (h.textContent.includes('Content Loading') || h.closest('.diagram-container')) return;
      newHeadings.push({
        idx: idx,
        text: h.textContent,
        level: h.tagName.toLowerCase()
      });
    });
    setHeadings(newHeadings);
    
    // Setup QA accordions
    const qaQuestions = contentRef.current.querySelectorAll('.qa-question');
    qaQuestions.forEach(q => {
      // Remove old listeners just in case
      const newQ = q.cloneNode(true);
      q.parentNode.replaceChild(newQ, q);
      newQ.addEventListener('click', function() {
        const block = this.closest('.qa-block');
        if (block) block.classList.toggle('open');
      });
    });

  }, [chapterData, loading, theme]);

  if (!config) return <div style={{padding: '50px', textAlign: 'center'}}>Loading Config...</div>;

  return (
    <div className="flex pt-16 min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans">
      {/* HEADER */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 md:px-6 z-50 shadow-sm">
        <a href="#" className="flex items-center gap-3 no-underline">
          <div className="w-8 h-8 rounded-md bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-[0_0_15px_rgba(59,130,246,0.3)]">J</div>
          <div>
            <div className="font-bold text-[15px] text-slate-900 dark:text-slate-100">{config.title}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">{config.subtitle}</div>
          </div>
        </a>
        <div className="flex items-center gap-2 md:gap-3">
          <button 
            className="w-9 h-9 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center transition-colors hover:border-blue-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20" 
            onClick={() => setSidebarOpen(!sidebarOpen)} 
            title="Toggle Left Menu"
            style={{ display: window.innerWidth > 1024 ? 'flex' : 'none' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: sidebarOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s' }}>
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="9" y1="3" x2="9" y2="21"></line>
            </svg>
          </button>
          
          <button className="w-9 h-9 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center transition-colors hover:border-blue-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title="Toggle Theme">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          
          <button className="w-9 h-9 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex lg:hidden items-center justify-center transition-colors hover:border-blue-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20" onClick={() => setSidebarOpen(!sidebarOpen)} title="Menu">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
          </button>
        </div>
      </header>

      {/* SIDEBAR OVERLAY (Mobile) */}
      <div 
        className={`fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity duration-300 ${sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setSidebarOpen(false)}
      ></div>

      {/* SIDEBAR */}
      <nav 
        className={`fixed top-16 left-0 h-[calc(100vh-4rem)] w-72 overflow-y-auto bg-white/95 dark:bg-[#0f0f1a]/95 backdrop-blur-xl border-r border-slate-200 dark:border-slate-800 py-5 z-50 transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`} 
        id="sidebar"
      >
        <div className="px-5 mb-4 relative">
          <span className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
          <input className="w-full bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-md py-2 px-3 pl-9 text-sm focus:outline-none focus:border-blue-500 dark:focus:border-blue-500 text-slate-900 dark:text-slate-100 transition-colors" type="text" placeholder="Search chapters..." />
        </div>
        <div id="navContent">
          {config.sections.map((section, idx) => (
            <div key={idx}>
              <div className="mb-2">
                <div className="text-[10px] font-bold uppercase tracking-[1.5px] text-slate-500 dark:text-slate-400 px-5 py-2">{section.title}</div>
                {section.chapters.map((ch, cIdx) => (
                  <a 
                    key={cIdx}
                    className={`flex items-center px-3.5 py-2.5 mx-3 mb-1 rounded-md text-sm font-medium transition-all cursor-pointer border ${activeChapterId === ch.id ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/30 shadow-[inset_0_0_15px_rgba(59,130,246,0.05)]' : 'border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'}`}
                    onClick={() => {
                      setActiveChapterId(ch.id);
                      if (window.innerWidth <= 1024) setSidebarOpen(false);
                    }}
                  >
                    <span className="text-[14px] w-[18px] shrink-0 mr-2.5">{ch.icon}</span> {ch.title}
                  </a>
                ))}
              </div>
              {idx < config.sections.length - 1 && <div className="h-px bg-slate-200 dark:bg-slate-800 my-3 mx-5"></div>}
            </div>
          ))}
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className={`flex-1 transition-[margin] duration-300 ease-in-out min-w-0 flex flex-col xl:flex-row items-start ${sidebarOpen ? 'lg:ml-72' : 'ml-0'}`}>
        
        {/* CENTER COLUMN */}
        <div className="flex-1 w-full max-w-4xl mx-auto px-6 sm:px-12 py-10 lg:py-16">
          {activeChapterId === 'ch-overview' && !loading && (
            <div className="bg-gradient-to-br from-blue-50 to-white dark:from-slate-900 dark:to-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-10 sm:p-14 mb-12 relative overflow-hidden shadow-sm">
              <div className="absolute -top-40 -right-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
              <div className="absolute -bottom-40 -left-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-6 px-4 py-1.5 border border-blue-200 dark:border-blue-500/30 rounded-full bg-blue-50 dark:bg-blue-500/10">🚀 Staff Engineer Edition • 2024-2025</div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-5 max-w-3xl leading-[1.15] font-serif">Master Java Backend Engineering.</h1>
                <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">The definitive guide to JVM internals, Spring Boot, distributed systems, and system design for top-tier tech interviews.</p>
              </div>
            </div>
          )}

          <div 
            id="chapterContent" 
            ref={contentRef} 
            className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-serif prose-h2:text-3xl prose-h2:font-extrabold prose-h2:border-b-2 prose-h2:border-slate-200 dark:prose-h2:border-slate-800 prose-h2:pb-4 prose-h2:mt-12 prose-h3:text-2xl prose-h3:font-bold prose-h3:mt-8 prose-h4:text-xl prose-h4:font-bold prose-p:text-[17px] prose-p:leading-relaxed prose-p:text-slate-700 dark:prose-p:text-slate-300 prose-li:text-[17px] prose-li:text-slate-700 dark:prose-li:text-slate-300 prose-strong:font-extrabold prose-strong:text-slate-900 dark:prose-strong:text-white prose-a:font-semibold prose-a:text-blue-600 dark:prose-a:text-blue-400 hover:prose-a:text-blue-500 prose-code:text-blue-700 dark:prose-code:text-blue-300 prose-code:bg-blue-50 dark:prose-code:bg-blue-900/30 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:font-bold prose-code:before:content-none prose-code:after:content-none"
          >
            {loading ? (
              <div className="text-center py-20">
                <div className="text-5xl mb-6 animate-pulse">⏳</div>
                <h3 className="text-2xl font-bold text-slate-400">Content Loading...</h3>
              </div>
            ) : (
              <>
                {chapterData.type === 'markdown' ? (
                  <ReactMarkdown>{chapterData.content}</ReactMarkdown>
                ) : (
                  <div dangerouslySetInnerHTML={{ __html: chapterData.content }} />
                )}
              </>
            )}
          </div>
        </div>
        
        {/* RIGHT STICKY TOC */}
        {!loading && headings.length > 0 && (
          <div className={`hidden xl:block shrink-0 sticky top-24 pb-24 max-h-[calc(100vh-6rem)] transition-all duration-500 ease-in-out ${rightSidebarOpen ? 'w-64 pr-8 opacity-100 translate-x-0' : 'w-0 pr-0 opacity-0 translate-x-full overflow-hidden'}`}>
            <h4 className="text-sm font-bold uppercase tracking-widest text-slate-900 dark:text-white mb-5 flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
              On This Page
            </h4>
            <ul className="space-y-3 text-[13px] border-l border-slate-200 dark:border-slate-800 ml-1">
              {headings.map((h, i) => (
                <li key={i} className={h.level === 'h4' ? 'pl-6' : 'pl-4'}>
                  <a 
                    href={`#heading-${h.idx}`}
                    className="text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors font-medium block cursor-pointer"
                    onClick={(e) => {
                      e.preventDefault();
                      const target = contentRef.current.querySelectorAll('h2, h3, h4')[h.idx];
                      if (target) {
                        const y = target.getBoundingClientRect().top + window.scrollY - 80;
                        window.scrollTo({ top: y, behavior: 'smooth' });
                      }
                    }}
                  >
                    {h.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* FLOATING TOC TOGGLE (COOL STYLE) */}
        {!loading && headings.length > 0 && (
          <button
            onClick={() => setRightSidebarOpen(!rightSidebarOpen)}
            className={`hidden xl:flex fixed top-32 transition-all duration-500 ease-in-out z-40 items-center justify-center shadow-sm hover:shadow-md border border-r-0 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer ${rightSidebarOpen ? 'right-[245px] w-8 h-10 rounded-l-lg bg-slate-50 dark:bg-slate-900/50 backdrop-blur-sm' : 'right-0 w-12 h-14 rounded-l-2xl'}`}
            title={rightSidebarOpen ? "Close Table of Contents" : "Open Table of Contents"}
          >
            <svg 
              width={rightSidebarOpen ? "16" : "22"} 
              height={rightSidebarOpen ? "16" : "22"} 
              viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" 
              style={{ transform: rightSidebarOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.5s ease-in-out' }}
            >
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </button>
        )}
      </main>
    </div>
  );
}

export default App;
