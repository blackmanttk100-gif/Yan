'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  Video, 
  FileText, 
  Mic2, 
  Play, 
  Pause, 
  Download, 
  AlertCircle, 
  Sparkles, 
  Check, 
  Settings2,
  Trash2,
  ChevronRight,
  ArrowLeft,
  Loader2,
  Volume2,
  RotateCcw
} from 'lucide-react';
import { useMovieRecap } from '@/hooks/use-movie-recap';
import { useTTS, TTSOptions } from '@/hooks/use-tts';

type Step = 'UPLOAD' | 'PROCESS' | 'EDITOR' | 'EXPORT';

export default function MovieRecapDashboard() {
  const [step, setStep] = useState<Step>('UPLOAD');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [options, setOptions] = useState<TTSOptions>({
    voice: 'Charon',
    emotion: 'Professional',
    tone: 'Narrative',
  });

  const { processVideo, isProcessing, transcription, script, setScript, error: recapError } = useMovieRecap();
  const { generateTTS, loading: ttsLoading, audioUrl, error: ttsError } = useTTS();

  const onDrop = (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setVideoFile(file);
      setVideoUrl(URL.createObjectURL(file));
      setStep('PROCESS');
      processVideo(file);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'video/*': [] },
    multiple: false,
  });

  useEffect(() => {
    if (!isProcessing && script && step === 'PROCESS') {
      const timer = setTimeout(() => setStep('EDITOR'), 0);
      return () => clearTimeout(timer);
    }
  }, [isProcessing, script, step]);

  const handleGenerateNarration = async () => {
    await generateTTS(script, options);
  };

  const handleExport = async () => {
    if (!videoFile || !audioUrl) return;
    setExporting(true);
    try {
      const audioBlob = await fetch(audioUrl).then(r => r.blob());
      const formData = new FormData();
      formData.append('video', videoFile);
      formData.append('audio', new File([audioBlob], 'narration.wav', { type: 'audio/wav' }));

      const response = await fetch('/api/export-recap', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Failed to export video');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `recap_${videoFile.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

    } catch (err) {
      console.error(err);
      alert('Export failed. Please check backend logs.');
    } finally {
      setExporting(false);
    }
  };

  const voices = [
    { name: 'Charon', type: 'Male', label: 'Highly Natural' },
    { name: 'Zyphar', type: 'Female', label: 'Expressive' },
    { name: 'Puck', type: 'Genderless', label: 'Balanced' },
    { name: 'Kore', type: 'Female', label: 'Soft' }
  ];
  const tones = ['Calm', 'Professional', 'Excited', 'Narrative'];

  return (
    <div className="flex h-screen w-full bg-[#0a0a0b] text-[#e0e0e0] font-sans overflow-hidden">
      {/* Sidebar for Navigation/Progress */}
      <aside className="w-20 lg:w-64 border-r border-white/5 bg-[#0d0d0f] flex flex-col p-6 shrink-0 transition-all">
        <div className="flex items-center gap-3 mb-10 overflow-hidden">
          <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center font-bold text-black text-xl shadow-[0_0_20px_rgba(245,158,11,0.2)] shrink-0">
            M
          </div>
          <span className="hidden lg:block font-bold text-sm tracking-widest uppercase">Movie Recap AI</span>
        </div>

        <nav className="flex-1 space-y-2">
          <StepItem active={step === 'UPLOAD'} completed={!!videoFile && step !== 'UPLOAD'} icon={<Upload size={18} />} label="Upload Video" />
          <StepItem active={step === 'PROCESS'} completed={!!script && step !== 'PROCESS'} icon={<Loader2 className={isProcessing ? 'animate-spin' : ''} size={18} />} label="AI Transcription" />
          <StepItem active={step === 'EDITOR'} completed={!!audioUrl && step === 'EXPORT'} icon={<FileText size={18} />} label="Script Editor" />
          <StepItem active={step === 'EXPORT'} completed={false} icon={<Mic2 size={18} />} label="Narration & Export" />
          
          {(step === 'EDITOR' || step === 'EXPORT' || (step === 'PROCESS' && !isProcessing)) && (
            <button 
              onClick={() => {
                setStep('UPLOAD');
                setVideoFile(null);
                setVideoUrl(null);
                setScript('');
              }}
              className="w-full mt-8 p-3 flex items-center gap-4 text-white/30 hover:text-white hover:bg-white/5 rounded-xl transition-all group"
            >
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                <RotateCcw size={16} />
              </div>
              <span className="font-bold text-[11px] uppercase tracking-widest hidden lg:block">New Recap</span>
            </button>
          )}
        </nav>

        <div className="mt-auto opacity-30 text-[10px] uppercase font-mono tracking-widest hidden lg:block">
          Powered by Gemini 1.5 Pro
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden relative">
        <AnimatePresence mode="wait">
          {step === 'UPLOAD' && (
            <motion.div 
              key="upload" 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -20 }}
              className="flex-1 flex flex-col items-center justify-center p-8"
            >
              <div 
                {...getRootProps()} 
                className={`w-full max-w-2xl aspect-video border-2 border-dashed rounded-3xl flex flex-col items-center justify-center gap-6 cursor-pointer transition-all ${
                  isDragActive ? 'border-amber-500 bg-amber-500/5' : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.05]'
                }`}
              >
                <input {...getInputProps()} />
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center">
                  <Video className="w-10 h-10 text-amber-500" />
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-bold">Start Your Movie Recap</h3>
                  <p className="text-white/40 text-sm">Drag and drop any video file for AI analysis</p>
                </div>
                <button className="px-10 py-4 bg-amber-500 text-black font-bold uppercase text-[10px] tracking-[0.25em] rounded-2xl mt-4 hover:bg-white hover:scale-105 transition-all shadow-[0_0_30px_rgba(245,158,11,0.2)]">
                  Upload Video
                </button>
              </div>
            </motion.div>
          )}

          {step === 'PROCESS' && (
            <motion.div 
              key="process" 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="flex-1 flex flex-col items-center justify-center p-8 text-center"
            >
              <div className="relative w-32 h-32 mb-8">
                <div className="absolute inset-0 border-4 border-amber-500/20 rounded-full"></div>
                <motion.div 
                  className="absolute inset-0 border-4 border-amber-500 rounded-full border-t-transparent"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                />
                <Sparkles className="absolute inset-0 m-auto w-10 h-10 text-amber-500" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Analyzing Movie Content</h2>
              <p className="text-white/40 max-w-sm mb-8">Gemini is transcribing dialogue and writing a professional Myanmar Recap script...</p>
              
              <div className="flex flex-col gap-2 w-full max-w-md">
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-amber-500" 
                    initial={{ width: 0 }} 
                    animate={{ width: transcription ? '70%' : '30%' }} 
                    transition={{ duration: 20 }}
                  />
                </div>
                <div className="flex justify-between text-[10px] uppercase font-bold tracking-widest text-white/20">
                  <span>Extracting Features</span>
                  <span>{transcription ? 'Scripting...' : 'Pending'}</span>
                </div>
              </div>
            </motion.div>
          )}

          {step === 'EDITOR' && (
            <motion.div 
              key="editor" 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="flex-1 flex flex-col p-8 gap-6 overflow-hidden"
            >
              <header className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <button onClick={() => setStep('UPLOAD')} className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white transition-colors">
                    <ArrowLeft size={20} />
                  </button>
                  <div>
                    <h2 className="text-sm font-bold uppercase tracking-widest">Myanmar Script Editor</h2>
                    <p className="text-[10px] text-white/40 font-mono">Generated from {videoFile?.name}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setStep('EXPORT')} className="px-6 py-2 bg-amber-500 text-black text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-amber-400">
                    Next: Narration
                  </button>
                </div>
              </header>

              <div className="flex-1 flex gap-6 min-h-0">
                <div className="flex-1 bg-[#121214] border border-white/10 rounded-2xl p-6 flex flex-col gap-4 overflow-hidden shadow-2xl">
                   <label className="text-[10px] uppercase font-bold text-white/20 tracking-widest">Recap Script (Edit if needed)</label>
                   <textarea
                    value={script}
                    onChange={(e) => setScript(e.target.value)}
                    className="flex-1 bg-transparent text-lg font-myanmar leading-relaxed focus:outline-none resize-none placeholder:text-white/10 text-white/90"
                   />
                </div>
                
                <div className="w-80 space-y-6 overflow-y-auto pr-2">
                  <div className="p-5 bg-white/2 border border-white/5 rounded-2xl">
                    <label className="text-[10px] uppercase font-bold text-white/20 tracking-widest block mb-4">Transcription Reference</label>
                    <p className="text-xs text-white/50 leading-relaxed italic">{transcription || "No transcription available."}</p>
                  </div>
                  
                  <div className="space-y-4">
                    <label className="text-[10px] uppercase font-bold text-white/20 tracking-widest block">Voice Selection</label>
                    <div className="grid gap-2">
                      {voices.map(v => (
                        <button 
                          key={v.name}
                          onClick={() => setOptions({...options, voice: v.name})}
                          className={`p-3 border rounded-xl flex items-center gap-3 transition-all ${
                            options.voice === v.name ? 'border-amber-500/50 bg-amber-500/5' : 'border-white/5 bg-white/2 hover:border-white/10'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold ${options.voice === v.name ? 'bg-amber-500 text-black' : 'bg-white/10 text-white/40'}`}>
                            {v.name[0]}
                          </div>
                          <div className="text-left">
                            <div className={`text-[10px] font-bold ${options.voice === v.name ? 'text-white' : 'text-white/40'}`}>{v.name}</div>
                            <div className="text-[8px] uppercase tracking-tighter text-white/20">{v.label}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 'EXPORT' && (
            <motion.div 
              key="export" 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="flex-1 flex flex-col p-8 gap-6 overflow-hidden"
            >
              <header className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <button onClick={() => setStep('EDITOR')} className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white transition-colors">
                    <ArrowLeft size={20} />
                  </button>
                  <h2 className="text-sm font-bold uppercase tracking-widest">Final Preview & Export</h2>
                </div>
                <button 
                  onClick={handleExport}
                  disabled={!audioUrl || exporting}
                  className="px-8 py-3 bg-white text-black text-xs font-bold uppercase tracking-[0.2em] rounded-xl hover:bg-white/90 disabled:opacity-20 flex items-center gap-2"
                >
                  {exporting ? <Loader2 className="animate-spin" size={16} /> : <Download size={16} />}
                  {exporting ? 'Processing Final Video...' : 'Export Final Movie'}
                </button>
              </header>

              <div className="flex-1 flex gap-6 min-h-0">
                <div className="flex-1 bg-black rounded-3xl overflow-hidden relative border border-white/10 flex items-center justify-center">
                  {videoUrl ? (
                    <video 
                      src={videoUrl} 
                      className="max-h-full max-w-full" 
                      controls 
                    />
                  ) : <div className="text-white/20">Video Preview Unavailable</div>}
                  
                  {!audioUrl && !ttsLoading && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <button 
                        onClick={handleGenerateNarration}
                        className="px-8 py-4 bg-amber-500 text-black font-bold rounded-2xl flex items-center gap-3 hover:scale-105 transition-transform"
                      >
                        <Mic2 size={20} />
                        Synthesize Myanmar Narration
                      </button>
                    </div>
                  )}

                  {ttsLoading && (
                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center gap-6">
                      <div className="w-16 h-1 bg-white/10 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-amber-500" 
                          initial={{ width: 0 }} 
                          animate={{ width: '100%' }} 
                          transition={{ duration: 10 }}
                        />
                      </div>
                      <p className="text-xs uppercase tracking-widest font-bold text-amber-500">Generating Voice...</p>
                    </div>
                  )}
                </div>

                <div className="w-80 flex flex-col gap-6">
                  <div className="flex-1 bg-[#121214] border border-white/10 rounded-2xl p-6 overflow-y-auto">
                    <label className="text-[10px] uppercase font-bold text-white/20 tracking-widest block mb-4">Narration Audio</label>
                    {audioUrl ? (
                       <div className="space-y-4">
                          <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl border border-white/5">
                            <div className="w-10 h-10 bg-amber-500 rounded-full flex items-center justify-center text-black">
                              <Play size={18} fill="currentColor" />
                            </div>
                            <div>
                               <div className="text-[10px] font-bold text-white uppercase tracking-widest">Narration Ready</div>
                               <div className="text-[8px] text-white/30 uppercase font-mono">Format: WAV 24kHz</div>
                            </div>
                          </div>
                          <audio src={audioUrl} controls className="w-full h-8 opacity-50 contrast-125" />
                       </div>
                    ) : (
                      <div className="h-full flex items-center justify-center text-center p-8 text-white/10 italic text-[11px] uppercase tracking-widest leading-loose">
                        Audio narration will appear here after synthesis.
                      </div>
                    )}
                  </div>

                  <div className="p-6 bg-amber-500/5 border border-amber-500/20 rounded-2xl space-y-3">
                    <div className="flex items-center gap-2 text-amber-500">
                      <AlertCircle size={14} />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Export Note</span>
                    </div>
                    <p className="text-[10px] text-white/40 leading-relaxed font-medium">
                      The export process merges the high-quality Myanmar narration with your uploaded clip. This may take a minute depending on video length.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function StepItem({ active, completed, icon, label }: { active: boolean, completed: boolean, icon: React.ReactNode, label: string }) {
  return (
    <div className={`flex items-center gap-4 p-3 rounded-xl transition-all ${
      active ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : completed ? 'text-emerald-500' : 'text-white/20'
    }`}>
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
        active ? 'bg-amber-500 text-black' : completed ? 'bg-emerald-500/20' : 'bg-white/5'
      }`}>
        {completed ? <Check size={16} /> : icon}
      </div>
      <span className="font-bold text-[11px] uppercase tracking-widest truncate hidden lg:block">{label}</span>
      {active && <ChevronRight size={14} className="ml-auto hidden lg:block" />}
    </div>
  );
}
