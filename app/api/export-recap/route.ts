import { NextRequest, NextResponse } from 'next/server';
import ffmpeg from 'fluent-ffmpeg';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import os from 'os';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const videoFile = formData.get('video') as File;
    const audioFile = formData.get('audio') as File;

    if (!videoFile || !audioFile) {
      return NextResponse.json({ error: 'Missing video or audio file' }, { status: 400 });
    }

    const tempDir = path.join(os.tmpdir(), 'recap-exports');
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);

    const videoPath = path.join(tempDir, `${uuidv4()}_${videoFile.name}`);
    const audioPath = path.join(tempDir, `${uuidv4()}_${audioFile.name}`);
    const outputPath = path.join(tempDir, `${uuidv4()}_final.mp4`);

    // Write files to temp
    const videoBuffer = Buffer.from(await videoFile.arrayBuffer());
    const audioBuffer = Buffer.from(await audioFile.arrayBuffer());
    fs.writeFileSync(videoPath, videoBuffer);
    fs.writeFileSync(audioPath, audioBuffer);

    // Merge video and audio using FFmpeg
    // We'll replace the original audio with the narration
    return new Promise<Response>((resolve, reject) => {
      ffmpeg(videoPath)
        .input(audioPath)
        .outputOptions([
          '-c:v copy', // Copy video stream
          '-c:a aac',  // Encode audio to AAC
          '-map 0:v:0', // Use video from first input
          '-map 1:a:0', // Use audio from second input
          '-shortest'   // End at shortest stream (narration might be shorter/longer)
        ])
        .save(outputPath)
        .on('end', () => {
          const finalBuffer = fs.readFileSync(outputPath);
          
          // Cleanup
          fs.unlinkSync(videoPath);
          fs.unlinkSync(audioPath);
          fs.unlinkSync(outputPath);

          resolve(new NextResponse(finalBuffer, {
            headers: {
              'Content-Type': 'video/mp4',
              'Content-Disposition': 'attachment; filename="movie_recap_final.mp4"',
            },
          }));
        })
        .on('error', (err) => {
          console.error('FFmpeg Error:', err);
          // Cleanup if error
          if (fs.existsSync(videoPath)) fs.unlinkSync(videoPath);
          if (fs.existsSync(audioPath)) fs.unlinkSync(audioPath);
          resolve(NextResponse.json({ error: 'FFmpeg failed to process video' }, { status: 500 }));
        });
    });

  } catch (err: any) {
    console.error('API Error:', err);
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
