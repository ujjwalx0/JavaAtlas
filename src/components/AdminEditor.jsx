import { useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, ChevronDown, ChevronRight, Image as ImageIcon, UploadCloud } from 'lucide-react';
import { supabase } from '../supabaseClient';
import MDEditor from '@uiw/react-md-editor';
import toast from 'react-hot-toast';

import { Settings } from 'lucide-react';

export default function AdminEditor({ chapterData, onSave }) {
  const [blocks, setBlocks] = useState(chapterData.blocks || []);
  const [title, setTitle] = useState(chapterData.title || '');
  const [category, setCategory] = useState(chapterData.category || 'Uncategorized');
  const [tier, setTier] = useState(chapterData.tier || 'free');
  const [isPublished, setIsPublished] = useState(chapterData.is_published || false);
  const [orderIndex, setOrderIndex] = useState(chapterData.order_index || 0);
  const [pdfUrl, setPdfUrl] = useState(chapterData.pdf_url || '');
  const [showSettings, setShowSettings] = useState(false);

  const [saving, setSaving] = useState(false);
  const [expandedBlocks, setExpandedBlocks] = useState({});

  const toggleBlock = (index) => {
    setExpandedBlocks(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const addBlock = (type) => {
    const newBlock = { type };
    if (type === 'chapter-header') newBlock.title = '';
    if (type === 'markdown') newBlock.content = '';
    if (type === 'topic-grid') { newBlock.cols = 2; newBlock.cards = []; }
    if (type === 'qa') { newBlock.question = ''; newBlock.answer = ''; }
    if (type === 'diagram') { newBlock.title = ''; newBlock.svg = ''; }
    
    setBlocks([...blocks, newBlock]);
    setExpandedBlocks(prev => ({ ...prev, [blocks.length]: true })); // Expand new block
  };

  const updateBlock = (index, field, value) => {
    const newBlocks = [...blocks];
    newBlocks[index][field] = value;
    setBlocks(newBlocks);
  };

  const removeBlock = (index) => {
    setBlocks(blocks.filter((_, i) => i !== index));
  };

  const moveBlock = (index, direction) => {
    if (direction === -1 && index === 0) return;
    if (direction === 1 && index === blocks.length - 1) return;
    const newBlocks = [...blocks];
    const temp = newBlocks[index];
    newBlocks[index] = newBlocks[index + direction];
    newBlocks[index + direction] = temp;
    setBlocks(newBlocks);
  };

  const handleSave = async () => {
    setSaving(true);
    
    // Process any newly pasted SVGs before saving to keep DB clean
    const blocksToSave = [...blocks];
    for (let i = 0; i < blocksToSave.length; i++) {
      const block = blocksToSave[i];
      if (block.type === 'diagram' && block.svg) {
        const fileName = `${chapterData.id}-diagram-${i}-${Date.now()}.svg`;
        const file = new Blob([block.svg], { type: 'image/svg+xml' });
        
        const { error: uploadErr } = await supabase.storage.from('diagrams').upload(fileName, file, { upsert: true });
        if (!uploadErr) {
          const { data: publicUrlData } = supabase.storage.from('diagrams').getPublicUrl(fileName);
          block.svg_url = publicUrlData.publicUrl;
          delete block.svg;
        }
      }
    }
    
    await onSave({
      ...chapterData,
      title,
      category,
      tier,
      is_published: isPublished,
      order_index: orderIndex,
      pdf_url: pdfUrl,
      blocks: blocksToSave
    });
    setSaving(false);
    toast.success('Chapter saved successfully!');
  };

  const handleImageUpload = async (event, index, field, currentValue) => {
    const file = event.target.files[0];
    if (!file) return;
    
    setSaving(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `img-${Date.now()}.${fileExt}`;
    
    const { error } = await supabase.storage.from('diagrams').upload(fileName, file);
    if (!error) {
      const { data } = supabase.storage.from('diagrams').getPublicUrl(fileName);
      const markdownImage = `\n\n![Image](${data.publicUrl})\n`;
      updateBlock(index, field, (currentValue || '') + markdownImage);
      toast.success('Image uploaded successfully!');
    } else {
      toast.error('Upload failed: ' + error.message);
    }
    setSaving(false);
  };



  return (
    <div className="max-w-5xl mx-auto pb-24" data-color-mode="dark">
      <div className="flex justify-between items-center mb-6 sticky top-0 bg-[#09090b]/80 backdrop-blur-xl py-5 z-40 border-b border-zinc-800/80 shadow-sm">
        <div className="flex flex-col">
          <h2 className="text-3xl font-extrabold text-white flex items-center gap-3 font-display">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">Editing:</span> {chapterData.id}
          </h2>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 border border-zinc-700"
          >
            <Settings className="w-5 h-5"/> Settings
          </button>
          <button 
            onClick={handleSave}
            disabled={saving}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white px-8 py-2.5 rounded-xl font-bold shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2"
          >
            {saving ? 'Saving...' : <><UploadCloud className="w-5 h-5"/> Publish Changes</>}
          </button>
        </div>
      </div>

      {showSettings && (
        <div className="mb-8 p-6 bg-zinc-900/80 border border-blue-500/30 rounded-2xl shadow-xl shadow-blue-900/10 backdrop-blur-sm">
          <h3 className="text-lg font-bold text-white mb-4 border-b border-zinc-800 pb-2">Chapter Metadata</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-zinc-400 block mb-1">Title</label>
              <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-white outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="text-sm text-zinc-400 block mb-1">Category (Sidebar Grouping)</label>
              <input type="text" value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-white outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="text-sm text-zinc-400 block mb-1">Tier (Monetization)</label>
              <select value={tier} onChange={e => setTier(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-white outline-none focus:border-blue-500">
                <option value="free">Free</option>
                <option value="premium">Premium (Locked)</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-zinc-400 block mb-1">Status</label>
              <select value={isPublished} onChange={e => setIsPublished(e.target.value === 'true')} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-white outline-none focus:border-blue-500">
                <option value="false">Draft (Hidden)</option>
                <option value="true">Published (Visible)</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-zinc-400 block mb-1">Sort Order (0, 1, 2...)</label>
              <input type="number" value={orderIndex} onChange={e => setOrderIndex(parseInt(e.target.value))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-white outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="text-sm text-zinc-400 block mb-1">PDF Download URL</label>
              <input type="text" value={pdfUrl} onChange={e => setPdfUrl(e.target.value)} placeholder="https://..." className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-white outline-none focus:border-blue-500" />
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {blocks.map((block, index) => {
          const isExpanded = expandedBlocks[index];
          
          return (
            <div key={index} className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800/80 rounded-2xl overflow-hidden shadow-lg transition-all hover:border-blue-500/50">
              {/* Block Header (Always Visible) */}
              <div 
                className="px-5 py-4 bg-zinc-800/30 flex justify-between items-center cursor-pointer group"
                onClick={() => toggleBlock(index)}
              >
                <div className="flex items-center gap-3">
                  <div className="text-slate-400 group-hover:text-blue-400 transition-colors">
                    {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                  </div>
                  <span className="text-[11px] font-extrabold text-blue-300 uppercase tracking-widest bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full">
                    {block.type.replace('-', ' ')}
                  </span>
                  <span className="text-sm text-zinc-300 truncate max-w-sm font-medium">
                    {block.title || block.question || (block.content && block.content.substring(0, 40) + '...') || 'Untitled Block'}
                  </span>
                </div>
                
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                  <button onClick={() => moveBlock(index, -1)} className="p-1.5 bg-slate-700 hover:bg-slate-600 rounded text-slate-300"><ArrowUp className="w-4 h-4" /></button>
                  <button onClick={() => moveBlock(index, 1)} className="p-1.5 bg-slate-700 hover:bg-slate-600 rounded text-slate-300"><ArrowDown className="w-4 h-4" /></button>
                  <button onClick={() => removeBlock(index)} className="p-1.5 bg-red-900/50 hover:bg-red-800/80 rounded text-red-400 ml-2"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>

              {/* Block Content (Expandable) */}
              {isExpanded && (
                <div className="p-5 border-t border-slate-700/50">
                  {block.type === 'chapter-header' && (
                    <div className="space-y-4">
                      <input type="text" placeholder="Chapter Title" value={block.title || ''} onChange={e => updateBlock(index, 'title', e.target.value)} className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-4 py-3 text-white font-bold focus:border-blue-500 outline-none" />
                      <textarea placeholder="Description" value={block.description || ''} onChange={e => updateBlock(index, 'description', e.target.value)} className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-4 py-3 text-slate-300 focus:border-blue-500 outline-none" rows="3" />
                      <input type="text" placeholder="Badges (comma separated)" value={(block.badges || []).join(', ')} onChange={e => updateBlock(index, 'badges', e.target.value.split(',').map(s=>s.trim()))} className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-4 py-3 text-slate-400 text-sm focus:border-blue-500 outline-none" />
                    </div>
                  )}

                  {block.type === 'markdown' && (
                    <div className="space-y-3" data-color-mode="dark">
                      <div className="flex justify-end">
                        <label className="flex items-center gap-1.5 cursor-pointer bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1.5 rounded text-xs font-medium transition-colors">
                          <UploadCloud className="w-3.5 h-3.5" /> Upload Image
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, index, 'content', block.content)} />
                        </label>
                      </div>
                        <MDEditor
                          value={block.content || ''}
                          onChange={(val) => updateBlock(index, 'content', val)}
                          preview="edit"
                          height={400}
                          className="!bg-[#0d1117] !border-zinc-800/80 !shadow-none"
                        />
                    </div>
                  )}

                  {block.type === 'qa' && (
                    <div className="space-y-4" data-color-mode="dark">
                      <input type="text" placeholder="Question" value={block.question || ''} onChange={e => updateBlock(index, 'question', e.target.value)} className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-4 py-3 text-white font-bold focus:border-blue-500 outline-none" />
                      <div className="flex justify-end -mb-2">
                        <label className="flex items-center gap-1.5 cursor-pointer bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1.5 rounded text-xs font-medium transition-colors z-10">
                          <UploadCloud className="w-3.5 h-3.5" /> Add Image
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, index, 'answer', block.answer)} />
                        </label>
                      </div>
                      <MDEditor
                        value={block.answer || ''}
                        onChange={(val) => updateBlock(index, 'answer', val)}
                        preview="edit"
                        height={200}
                        className="!bg-slate-900 !border-slate-700"
                      />
                    </div>
                  )}

                  {block.type === 'diagram' && (
                    <div className="space-y-4">
                      <input type="text" placeholder="Diagram Title" value={block.title || ''} onChange={e => updateBlock(index, 'title', e.target.value)} className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-blue-500 outline-none" />
                      
                      {block.svg_url ? (
                        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700 flex flex-col items-center justify-center gap-3">
                           <ImageIcon className="w-8 h-8 text-slate-500" />
                           <p className="text-sm text-slate-400">SVG stored at: <a href={block.svg_url} target="_blank" className="text-blue-400 hover:underline">View File</a></p>
                           <button onClick={() => updateBlock(index, 'svg_url', null)} className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded text-slate-300">Replace SVG</button>
                        </div>
                      ) : (
                        <textarea placeholder="Paste new SVG Code here (Will be auto-uploaded on Save)" value={block.svg || ''} onChange={e => updateBlock(index, 'svg', e.target.value)} className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-4 py-3 text-emerald-400 font-mono text-xs focus:border-blue-500 outline-none" rows="6" />
                      )}
                    </div>
                  )}

                  {block.type === 'topic-grid' && (
                    <div className="space-y-6">
                      <div className="flex items-center gap-4 bg-slate-900/50 p-3 rounded-lg w-fit border border-slate-700">
                        <label className="text-sm font-medium text-slate-300">Columns Layout:</label>
                        <select value={block.cols} onChange={e => updateBlock(index, 'cols', parseInt(e.target.value))} className="bg-slate-800 border border-slate-600 rounded px-3 py-1.5 text-white outline-none focus:border-blue-500">
                          <option value={2}>2 Columns</option>
                          <option value={3}>3 Columns</option>
                        </select>
                      </div>
                      
                      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${block.cols}, minmax(0, 1fr))` }}>
                        {block.cards?.map((card, cIndex) => (
                          <div key={cIndex} className="bg-slate-900/80 border border-slate-700 p-4 rounded-xl relative group/card">
                            <button onClick={() => {
                              const newCards = [...block.cards];
                              newCards.splice(cIndex, 1);
                              updateBlock(index, 'cards', newCards);
                            }} className="absolute top-3 right-3 text-red-500/50 hover:text-red-400 opacity-0 group-hover/card:opacity-100 transition-opacity"><Trash2 className="w-4 h-4" /></button>
                            
                            <input type="text" placeholder="Card Title" value={card.title || ''} onChange={e => {
                              const newCards = [...block.cards];
                              newCards[cIndex].title = e.target.value;
                              updateBlock(index, 'cards', newCards);
                            }} className="w-full bg-transparent border-b border-slate-700 mb-3 pb-2 text-white font-bold outline-none focus:border-blue-500" />
                            
                            <div data-color-mode="dark">
                              <MDEditor
                                value={card.content || ''}
                                onChange={(val) => {
                                  const newCards = [...block.cards];
                                  newCards[cIndex].content = val;
                                  updateBlock(index, 'cards', newCards);
                                }}
                                preview="edit"
                                height={200}
                                className="!bg-slate-800/50 !border-slate-700"
                              />
                            </div>
                          </div>
                        ))}
                        
                        <div 
                          onClick={() => {
                            const newCards = [...(block.cards || [])];
                            newCards.push({ title: '', content: '' });
                            updateBlock(index, 'cards', newCards);
                          }} 
                          className="border-2 border-dashed border-slate-700 rounded-xl flex flex-col items-center justify-center p-6 cursor-pointer hover:border-blue-500/50 hover:bg-blue-500/5 transition-colors text-slate-400 hover:text-blue-400 min-h-[160px]"
                        >
                          <Plus className="w-6 h-6 mb-2" />
                          <span className="text-sm font-medium">Add Card</span>
                        </div>
                      </div>
                    </div>
                  )}
                  
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-8 bg-zinc-900/80 backdrop-blur-xl border border-blue-500/20 rounded-2xl p-6 shadow-2xl shadow-blue-900/10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
        <h3 className="text-sm font-black text-white mb-4 uppercase tracking-[0.2em] text-center flex items-center justify-center gap-2">
          <Plus className="w-4 h-4 text-blue-400" /> Build Chapter Content
        </h3>
        
        <div className="flex flex-wrap gap-3 justify-center mb-6">
          <button onClick={() => addBlock('markdown')} className="px-5 py-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-blue-500/50 rounded-xl text-sm text-white font-semibold flex items-center gap-2 transition-all hover:shadow-[0_0_15px_rgba(59,130,246,0.2)]"><Plus className="w-4 h-4 text-blue-400"/> Text / Markdown</button>
          <button onClick={() => addBlock('topic-grid')} className="px-5 py-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-purple-500/50 rounded-xl text-sm text-white font-semibold flex items-center gap-2 transition-all hover:shadow-[0_0_15px_rgba(168,85,247,0.2)]"><Plus className="w-4 h-4 text-purple-400"/> Topic Grid</button>
          <button onClick={() => addBlock('qa')} className="px-5 py-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-emerald-500/50 rounded-xl text-sm text-white font-semibold flex items-center gap-2 transition-all hover:shadow-[0_0_15px_rgba(16,185,129,0.2)]"><Plus className="w-4 h-4 text-emerald-400"/> Q&A Block</button>
          <button onClick={() => addBlock('diagram')} className="px-5 py-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-pink-500/50 rounded-xl text-sm text-white font-semibold flex items-center gap-2 transition-all hover:shadow-[0_0_15px_rgba(236,72,153,0.2)]"><Plus className="w-4 h-4 text-pink-400"/> Diagram (SVG)</button>
          <button onClick={() => addBlock('chapter-header')} className="px-5 py-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-amber-500/50 rounded-xl text-sm text-white font-semibold flex items-center gap-2 transition-all hover:shadow-[0_0_15px_rgba(245,158,11,0.2)]"><Plus className="w-4 h-4 text-amber-400"/> Chapter Header</button>
        </div>

        <div className="pt-4 border-t border-zinc-800/80 flex justify-center">
          <button onClick={() => {
            const newBlock = { 
              type: 'diagram', 
              title: 'New Architecture Diagram', 
              svg: '<svg viewBox="0 0 800 400" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:800px;display:block;margin:auto;"><rect width="800" height="400" fill="#0d1117" rx="12"/><rect x="0" y="0" width="800" height="40" fill="#1565c0" rx="12"/><text x="400" y="25" fill="white" font-size="14" font-weight="bold" font-family="sans-serif" text-anchor="middle">Premium Architecture Template</text><rect x="50" y="100" width="200" height="100" fill="#1a1a2e" stroke="#4fc3f7" stroke-width="2" rx="8"/><text x="150" y="155" fill="#4fc3f7" font-size="16" font-weight="bold" font-family="sans-serif" text-anchor="middle">Component A</text><rect x="550" y="100" width="200" height="100" fill="#1a1a2e" stroke="#81c784" stroke-width="2" rx="8"/><text x="650" y="155" fill="#81c784" font-size="16" font-weight="bold" font-family="sans-serif" text-anchor="middle">Component B</text><line x1="260" y1="150" x2="530" y2="150" stroke="#ffb74d" stroke-width="3" stroke-dasharray="8,4"/><text x="400" y="140" fill="#ffb74d" font-size="12" font-family="sans-serif" text-anchor="middle">Async Flow</text></svg>'
            };
            setBlocks([...blocks, newBlock]);
            setExpandedBlocks(prev => ({ ...prev, [blocks.length]: true }));
            toast.success('Added Premium SVG Template!');
          }} className="px-6 py-2 bg-gradient-to-r from-blue-900/40 to-purple-900/40 hover:from-blue-600/50 hover:to-purple-600/50 border border-blue-500/30 rounded-full text-xs text-blue-200 font-bold tracking-widest uppercase flex items-center gap-2 transition-all">
            ✨ Add Premium SVG Template
          </button>
        </div>
      </div>
    </div>,
  );
}
