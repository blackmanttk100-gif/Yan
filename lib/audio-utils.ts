/**
 * Converts raw PCM data (Float32Array) to a WAV Blob.
 * The Gemini TTS output is raw PCM with a sample rate of 24000.
 */
export function pcmToWav(pcmData: Float32Array, sampleRate: number = 24000): Blob {
  const buffer = new ArrayBuffer(44 + pcmData.length * 2);
  const view = new DataView(buffer);

  // RIFF identifier
  writeString(view, 0, 'RIFF');
  // File length
  view.setUint32(4, 36 + pcmData.length * 2, true);
  // RIFF type
  writeString(view, 8, 'WAVE');
  // Format chunk identifier
  writeString(view, 12, 'fmt ');
  // Format chunk length
  view.setUint32(16, 16, true);
  // Sample format (raw PCM)
  view.setUint16(20, 1, true);
  // Channel count
  view.setUint16(22, 1, true);
  // Sample rate
  view.setUint32(24, sampleRate, true);
  // Byte rate (sampleRate * channelCount * bitDepth / 8)
  view.setUint32(28, sampleRate * 2, true);
  // Block align (channelCount * bitDepth / 8)
  view.setUint16(32, 2, true);
  // Bits per sample
  view.setUint16(34, 16, true);
  // Data chunk identifier
  writeString(view, 36, 'data');
  // Data chunk length
  view.setUint32(40, pcmData.length * 2, true);

  // Write PCM samples
  const offset = 44;
  for (let i = 0; i < pcmData.length; i++) {
    const s = Math.max(-1, Math.min(1, pcmData[i]));
    view.setInt16(offset + i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

/**
 * Decodes base64 string to Float32Array (PCM)
 * Note: The Gemini TTS API returns base64 encoded PCM.
 * We need to convert it to Float32Array for processing or playback.
 */
export function base64ToFloat32Array(base64: string): Float32Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  // PCM is 16-bit, so 2 bytes per sample
  const bytes = new Int16Array(len / 2);
  for (let i = 0; i < len; i += 2) {
    // Little-endian
    const val = binaryString.charCodeAt(i) | (binaryString.charCodeAt(i + 1) << 8);
    // Handle signed 16-bit
    bytes[i / 2] = val >= 32768 ? val - 65536 : val;
  }

  const float32 = new Float32Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    float32[i] = bytes[i] / 32768;
  }
  return float32;
}

/**
 * Merges multiple Float32Arrays into one.
 */
export function mergeAudioChunks(chunks: Float32Array[]): Float32Array {
  const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
  const merged = new Float32Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.length;
  }
  return merged;
}
