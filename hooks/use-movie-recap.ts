'use client';

import { useState } from 'react';
import { GoogleGenAI } from '@google/genai';

export function useMovieRecap() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [script, setScript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const processVideo = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    try {
      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      if (!apiKey) throw new Error('Gemini API key is missing.');

      const ai = new GoogleGenAI({ apiKey });

      // Convert file to base64 for Gemini
      const base64Data = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1];
          resolve(base64);
        };
        reader.readAsDataURL(file);
      });

      const prompt = `
        Analyze this movie clip. 
        1. Transcribe the main audio events and dialogue.
        2. Write a professional and engaging Movie Recap script in Myanmar Language (Unicode). 
        3. The script should be suitable for a movie reviewer on social media. 
        4. Focus on the main plot points and emotional highlights.
        
        Output format:
        TRANSCRIPTION: [Your English/Original transcription here]
        SCRIPT: [Your Myanmar Recap Script here]
      `;

      const result = await ai.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  data: base64Data,
                  mimeType: file.type,
                },
              },
              { text: prompt },
            ],
          },
        ],
      });

      const responseText = result.candidates?.[0]?.content?.parts?.[0]?.text || '';
      
      const transcriptionPart = responseText.match(/TRANSCRIPTION:([\s\S]*?)SCRIPT:/)?.[1]?.trim() || '';
      const scriptPart = responseText.match(/SCRIPT:([\s\S]*)/)?.[1]?.trim() || '';

      setTranscription(transcriptionPart);
      setScript(scriptPart);

    } catch (err: any) {
      console.error('Movie Recap Error:', err);
      setError(err.message || 'Failed to process video.');
    } finally {
      setIsProcessing(false);
    }
  };

  return { processVideo, isProcessing, transcription, script, setScript, error };
}
