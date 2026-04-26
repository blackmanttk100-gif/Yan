'use client';

import { useState, useCallback, useEffect } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { base64ToFloat32Array, mergeAudioChunks, pcmToWav } from '@/lib/audio-utils';

export interface TTSOptions {
  voice: string;
  emotion: string;
  tone: string;
}

export function useTTS() {
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generateTTS = useCallback(async (text: string, options: TTSOptions) => {
    if (!text.trim()) return;

    setLoading(true);
    setError(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }

    try {
      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('Gemini API key is missing. Please configure NEXT_PUBLIC_GEMINI_API_KEY.');
      }

      const ai = new GoogleGenAI({ apiKey });
      
      // Multi-speaker or system instructions for emotions/tone
      const systemInstruction = `You are a high-performance Burmese Text-to-Speech engine. 
      The user wants a response in Burmese (Myanmar) language.
      Tone: ${options.tone}. Emotion: ${options.emotion}.
      Speak naturally, clearly, and with the requested emotional undertone.
      Avoid robotic pauses. Use correct Burmese pronunciation for all characters.`;

      // Split text into chunks if too long (approx 2000 chars per chunk to be safe)
      const maxChars = 1500;
      const chunks = [];
      for (let i = 0; i < text.length; i += maxChars) {
        chunks.push(text.slice(i, i + maxChars));
      }

      const audioChunks: Float32Array[] = [];

      for (const chunk of chunks) {
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-tts-preview',
          contents: [{ parts: [{ text: `Generate Burmese speech for: ${chunk}` }] }],
          config: {
            systemInstruction,
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: options.voice },
              },
            },
          },
        });

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (base64Audio) {
          audioChunks.push(base64ToFloat32Array(base64Audio));
        } else {
          console.error('No audio data returned for chunk:', chunk);
        }
      }

      if (audioChunks.length === 0) {
        throw new Error('Failed to generate any audio. Please try a different text or voice.');
      }

      const mergedPcm = mergeAudioChunks(audioChunks);
      const wavBlob = pcmToWav(mergedPcm, 24000);
      const url = URL.createObjectURL(wavBlob);
      setAudioUrl(url);

    } catch (err: any) {
      console.error('TTS Error:', err);
      setError(err.message || 'An unexpected error occurred during audio generation.');
    } finally {
      setLoading(false);
    }
  }, [audioUrl]);

  // Cleanup URL on unmount
  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  return { generateTTS, loading, audioUrl, error, setAudioUrl };
}
