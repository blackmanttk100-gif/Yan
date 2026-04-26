# NEXTGEN TTS - Production Deployment Guide

## 🚀 Deployment Steps

### 1. Environment Variables
Ensure the following variables are set in your deployment environment (Vercel, Cloud Run, etc.):
- `NEXT_PUBLIC_GEMINI_API_KEY`: Your Google AI Studio API key.

### 2. Frontend (Vercel)
- Connect your GitHub repository to Vercel.
- The framework should be automatically detected as Next.js.
- Add the `NEXT_PUBLIC_GEMINI_API_KEY` in the Environment Variables section.
- Deploy.

### 3. Backend (Optional for this Version)
This version of NEXTGEN TTS runs entirely on the client side using the Gemini 3.1 Flash TTS model to ensure maximum responsiveness and zero server-side latency for audio chunking. 

For high-performance server-side processing:
- You can move the logic in `useTTS.ts` to a Next.js API Route (`/api/tts`).
- Access the `GEMINI_API_KEY` (without `NEXT_PUBLIC_`) on the server.
- Stream the response back to the client.

## 🛠 Tech Stack
- **Framework**: Next.js 15 (App Router)
- **AI Engine**: Google Gemini (gemini-3.1-flash-tts-preview)
- **Styling**: Tailwind CSS 4
- **Animations**: Framer Motion
- **Fonts**: Noto Sans Myanmar (for perfect Burmese rendering)

## 📥 Audio Format
- **Current**: WAV (PCM 16-bit, 24kHz Mono)
- **Download**: Instant blob-based downloads for mobile/desktop.

## 🛡️ Reliability
- **Chunking**: Supports long Burmese texts by splitting into manageable parts for the API.
- **State Preservation**: History panel saves previous sessions locally.
- **Error Boundaries**: Graceful handling of API limits or network issues.

---
Created with ❤️ by NEXTGEN Team.
