'use client';

import React, { useState } from 'react';
import TTSDashboard from '@/components/TTSDashboard';
import MovieRecapDashboard from '@/components/MovieRecapDashboard';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, Video, ChevronRight, Sparkles } from 'lucide-react';

type Mode = 'TTS' | 'RECAP' | 'LANDING';

export default function Home() {
  const [mode, setMode] = useState<Mode>('RECAP');

  return (
    <main className="min-h-screen bg-[#0a0a0b]">
      <AnimatePresence mode="wait">
        {mode === 'LANDING' && (
          <motion.div 
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-screen flex items-center justify-center p-8 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.05)_0%,transparent_70%)]"
          >
            <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="md:col-span-2 text-center space-y-4 mb-8">
                 <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-500 text-[10px] font-bold uppercase tracking-widest">
                   <Sparkles size={12} />
                   NextGen AI Platform
                 </div>
                 <h1 className="text-5xl font-bold tracking-tight text-white">Select Your Workflow</h1>
                 <p className="text-white/40 max-w-xl mx-auto">High-performance AI tools specialized for Myanmar (Burmese) language processing.</p>
              </div>

              <ModeCard 
                icon={<Video className="w-8 h-8 text-amber-500" />}
                title="Movie Recap AI"
                description="Automated Video-to-Script, Burmese narration, and video synchronization."
                onClick={() => setMode('RECAP')}
              />
              <ModeCard 
                icon={<Volume2 className="w-8 h-8 text-white" />}
                title="Simple TTS"
                description="Natural Burmese voice synthesis for documents and messages."
                onClick={() => setMode('TTS')}
              />
            </div>
          </motion.div>
        )}

        {mode === 'TTS' && (
          <motion.div key="tts" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
             <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[200]">
                <button onClick={() => setMode('RECAP')} className="px-4 py-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-full text-[10px] uppercase font-bold tracking-widest hover:bg-white/10 transition-all">
                  Switch to Movie Recap
                </button>
             </div>
             <TTSDashboard />
          </motion.div>
        )}

        {mode === 'RECAP' && (
          <motion.div key="recap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[200]">
                <button onClick={() => setMode('TTS')} className="px-4 py-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-full text-[10px] uppercase font-bold tracking-widest hover:bg-white/10 transition-all">
                  Switch to Simple TTS
                </button>
             </div>
             <MovieRecapDashboard />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function ModeCard({ icon, title, description, onClick }: { icon: React.ReactNode, title: string, description: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="group p-8 bg-zinc-900/50 border border-white/5 rounded-3xl text-left hover:border-amber-500/50 transition-all hover:bg-zinc-900 shadow-2xl relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-100 transition-opacity">
        <ChevronRight className="text-amber-500" />
      </div>
      <div className="mb-6">{icon}</div>
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-sm text-white/40 leading-relaxed">{description}</p>
    </button>
  );
}
