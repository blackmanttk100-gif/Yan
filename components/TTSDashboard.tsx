'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  Download, 
  Volume2, 
  RotateCcw, 
  Copy, 
  History, 
  Settings2, 
  Sparkles,
  Check,
  ChevronDown,
  Trash2,
  AlertCircle
} from 'lucide-react';
import { useTTS, TTSOptions } from '@/hooks/use-tts';
import { v4 as uuidv4 } from 'uuid';

interface HistoryItem {
  id: string;
  text: string;
  timestamp: number;
  audioUrl: string;
}

export default function TTSDashboard() {
  const [text, setText] = useState('');
  const [options, setOptions] = useState<TTSOptions>({
    voice: 'Charon',
    emotion: 'Neutral',
    tone: 'Normal',
  });
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const { generateTTS, loading, audioUrl, error, setAudioUrl } = useTTS();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const handleGenerate = async () => {
    if (!text.trim()) return;
    await generateTTS(text, options);
  };

  // Sync history when audioUrl is generated and loading ends
  const prevAudioUrlRef = useRef<string | null>(null);
  React.useEffect(() => {
    if (audioUrl && !loading && audioUrl !== prevAudioUrlRef.current) {
      const newItem: HistoryItem = {
        id: uuidv4(),
        text: text.slice(0, 100) + (text.length > 100 ? '...' : ''),
        timestamp: Date.now(),
        audioUrl: audioUrl,
      };
      setHistory(prev => [newItem, ...prev].slice(0, 50));
      prevAudioUrlRef.current = audioUrl;
    }
  }, [audioUrl, loading, text]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!audioUrl) return;
    const a = document.createElement('a');
    a.href = audioUrl;
    a.download = `nextgen_tts_${new Date().getTime()}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const voices = [
    { name: 'Charon', type: 'Male', label: 'Highly Natural' },
    { name: 'Zyphar', type: 'Female', label: 'Expressive' },
    { name: 'Puck', type: 'Genderless', label: 'Balanced' },
    { name: 'Kore', type: 'Female', label: 'Soft' }
  ];
  const emotions = ['Neutral', 'Cheerful', 'Empathetic', 'Urgent'];
  const tones = ['Calm', 'Professional', 'Excited', 'Narrative'];

  return (
    <div className="flex h-screen w-full bg-[#0a0a0b] text-[#e0e0e0] font-sans selection:bg-amber-500/30 overflow-hidden">
      {/* Decorative Left Sidebar */}
      <aside className="w-16 border-r border-white/5 flex flex-col items-center py-8 space-y-8 bg-[#0d0d0f] shrink-0">
        <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center font-bold text-black text-xl shadow-[0_0_20px_rgba(245,158,11,0.2)]">
          N
        </div>
        <div className="space-y-6 opacity-30 mt-auto mb-8">
          <div className="w-6 h-6 border border-current rounded-sm"></div>
          <div className="w-6 h-6 border border-current rounded-sm"></div>
          <div className="w-6 h-6 border border-current rounded-sm"></div>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 bg-[#0a0a0b]/50 backdrop-blur-md shrink-0">
          <div className="flex flex-col">
            <h1 className="text-sm font-semibold tracking-[0.2em] uppercase text-white">
              NextGen TTS <span className="text-amber-500 ml-1">PRO</span>
            </h1>
          </div>
          
          <div className="flex items-center space-x-6 text-[10px] uppercase tracking-widest">
            <div className="flex items-center gap-2 group cursor-help text-white/40 hover:text-white/60 transition-colors">
              <Settings2 className="w-3 h-3" />
              <span>Google Studio AI (Charon)</span>
            </div>
            <div className="w-px h-4 bg-white/10"></div>
            <div className="flex items-center gap-2 text-emerald-500 font-bold">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              <span>API Connected</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          <section className="flex-1 p-8 flex flex-col space-y-6 overflow-y-auto">
            {/* Editor Box */}
            <div className="flex-1 min-h-[300px] relative">
              <div className="absolute -inset-0.5 bg-gradient-to-b from-amber-500/10 to-transparent rounded-2xl opacity-40"></div>
              
              <div className="absolute top-4 right-4 flex gap-2 z-10">
                <button 
                  onClick={copyToClipboard}
                  className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-white/40 hover:text-white border border-white/5 backdrop-blur-md"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                </button>
                <button 
                  onClick={() => setText('')}
                  className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-white/40 hover:text-white border border-white/5 backdrop-blur-md"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <textarea 
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  if (audioUrl) setAudioUrl(null);
                }}
                className="relative w-full h-full bg-[#121214] border border-white/10 rounded-2xl p-8 pt-16 text-xl font-myanmar leading-loose focus:outline-none focus:border-amber-500/30 resize-none text-white/90 placeholder:text-white/10" 
                placeholder="Enter Burmese text here... မင်္ဂလာပါ။" 
                spellCheck="false"
              />
              
              <div className="absolute bottom-6 left-8 flex space-x-4">
                <div className="px-3 py-1.5 bg-white/5 rounded-lg text-[10px] uppercase tracking-widest text-white/30 border border-white/5 font-mono">
                  Language: <span className="text-white/60">Burmese (MY)</span>
                </div>
                <div className="px-3 py-1.5 bg-white/5 rounded-lg text-[10px] uppercase tracking-widest text-white/30 border border-white/5 font-mono">
                  Characters: <span className="text-white/60">{text.length}</span>
                </div>
              </div>
            </div>

            {/* Audio Widget */}
            <div className={`h-28 bg-[#121214] border border-white/10 rounded-2xl flex items-center px-8 transition-all duration-700 ${audioUrl || loading ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0 pointer-events-none'}`}>
              <div className="flex items-center space-x-6 flex-1 min-w-0">
                <button 
                  onClick={() => {
                    if (isPlaying) audioRef.current?.pause();
                    else audioRef.current?.play();
                  }}
                  disabled={!audioUrl}
                  className="w-12 h-12 rounded-full bg-amber-500 flex items-center justify-center text-black shrink-0 hover:bg-amber-400 transition-colors shadow-[0_0_15px_rgba(245,158,11,0.3)] disabled:opacity-30"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  ) : isPlaying ? (
                    <Pause className="w-5 h-5 fill-current" />
                  ) : (
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  )}
                </button>
                
                <div className="flex flex-col flex-1 min-w-0">
                  <span className="text-[11px] font-bold text-white tracking-widest uppercase truncate max-w-xs">
                    {loading ? 'Synthesizing Audio Stream...' : 'NextGen_Engine_Output.wav'}
                  </span>
                  
                  <div className="relative w-full h-1 bg-white/5 mt-3 rounded-full overflow-hidden">
                    <motion.div 
                      className="absolute top-0 left-0 h-full bg-amber-500"
                      initial={{ width: 0 }}
                      animate={{ width: loading ? '60%' : isPlaying ? '100%' : '0%' }}
                      transition={{ duration: loading ? 10 : 0.5, ease: "linear" }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4 ml-8 shrink-0">
                <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs font-bold hover:bg-white/10 transition-colors text-white/60">WAV</button>
                <button 
                  onClick={handleDownload}
                  disabled={!audioUrl}
                  className="px-6 py-2 bg-amber-500 text-black rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-accent hover:shadow-[0_0_20px_rgba(245,158,11,0.2)] transition-all disabled:opacity-20"
                >
                  Download
                </button>
              </div>
            </div>
            
            <audio 
              ref={audioRef} 
              src={audioUrl || undefined} 
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              className="hidden"
            />
          </section>

          {/* Right Sidebar */}
          <aside className="w-80 border-l border-white/5 p-8 flex flex-col space-y-8 bg-[#0d0d0f] shrink-0 overflow-y-auto">
            {/* Voice Model Selection */}
            <div>
              <label className="text-[10px] uppercase tracking-widest text-white/30 mb-4 block font-bold">Voice Model</label>
              <div className="space-y-3">
                {voices.map((v) => (
                  <div 
                    key={v.name}
                    onClick={() => setOptions(prev => ({ ...prev, voice: v.name }))}
                    className={`p-4 border rounded-xl flex items-center space-x-4 cursor-pointer transition-all ${
                      options.voice === v.name 
                        ? 'bg-amber-500/10 border-amber-500/30' 
                        : 'bg-white/2 bg-opacity-5 border-white/5 hover:border-white/10'
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                      options.voice === v.name ? 'bg-amber-500 text-black' : 'bg-white/10 text-white/40'
                    }`}>
                      {v.name[0]}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className={`text-[11px] font-bold truncate ${options.voice === v.name ? 'text-white' : 'text-white/40'}`}>
                        {v.name} ({v.type})
                      </span>
                      <span className={`text-[9px] uppercase tracking-tighter ${
                        options.voice === v.name ? 'text-amber-500/80' : 'text-white/20'
                      }`}>
                        {v.label}
                      </span>
                    </div>
                    {options.voice === v.name && <Sparkles className="w-3 h-3 text-amber-500 ml-auto shrink-0" />}
                  </div>
                ))}
              </div>
            </div>

            {/* Atmosphere & Tone */}
            <div>
              <label className="text-[10px] uppercase tracking-widest text-white/30 mb-4 block font-bold">Atmosphere & Tone</label>
              <div className="grid grid-cols-2 gap-2">
                {tones.map((t) => (
                  <button 
                    key={t}
                    onClick={() => setOptions(prev => ({ ...prev, tone: t }))}
                    className={`p-2.5 rounded-lg text-[10px] text-center uppercase tracking-widest transition-all border ${
                      options.tone === t 
                        ? 'bg-amber-500/10 border-amber-500/40 text-amber-500 font-bold' 
                        : 'bg-white/5 border-white/5 text-white/40 hover:border-white/10'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="text-[10px] uppercase tracking-widest text-white/30 font-bold">Recent History</label>
                {history.length > 0 && (
                  <button onClick={() => setHistory([])} className="text-[9px] uppercase tracking-tighter text-white/20 hover:text-red-500 transition-colors">
                    Clear
                  </button>
                )}
              </div>
              <div className="space-y-4">
                {history.slice(0, 5).map((item) => (
                  <div key={item.id} className="text-[11px] flex justify-between border-b border-white/5 pb-2.5 group cursor-pointer hover:border-white/10 transition-colors">
                    <span className="text-white/40 group-hover:text-white/60 truncate max-w-[120px] font-myanmar">{item.text}</span>
                    <span className="text-white/20 shrink-0 tabular-nums">{new Date(item.timestamp).getHours()}:{new Date(item.timestamp).getMinutes()}</span>
                  </div>
                ))}
                {history.length === 0 && (
                  <div className="text-[10px] text-white/10 uppercase italic tracking-widest text-center py-4">No activity</div>
                )}
              </div>
            </div>

            {/* Global Generate Button */}
            <div className="mt-auto">
              {error && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-500 text-[10px] uppercase font-bold tracking-tighter">
                  <AlertCircle className="w-3 h-3" />
                  <span>Synthesis Failed</span>
                </div>
              )}
              <button 
                onClick={handleGenerate}
                disabled={loading || !text.trim()}
                className="w-full py-5 bg-white text-black rounded-xl text-[11px] font-bold uppercase tracking-[0.25em] hover:bg-white/90 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-[0_0_40px_rgba(255,255,255,0.1)] active:scale-[0.98]"
              >
                {loading ? 'Synthesizing...' : 'Generate Audio'}
              </button>
            </div>
          </aside>
        </div>
      </main>

      {/* Legacy History Drawer - we moved it to sidebar, but kept logic. Removing the drawer as styling is handled in sidebar */}
    </div>
  );
}
