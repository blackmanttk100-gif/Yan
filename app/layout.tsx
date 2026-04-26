import { Inter, Noto_Sans_Myanmar, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Metadata } from 'next';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const notoMyanmar = Noto_Sans_Myanmar({
  weight: ['400', '700'],
  subsets: ['myanmar'],
  variable: '--font-myanmar',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'NEXTGEN TTS | Burmese Text-to-Speech',
  description: 'High-performance Burmese Text-to-Speech web app using Google AI Studio (Gemini) for natural, human-like voice output.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${notoMyanmar.variable} ${jetbrainsMono.variable} dark`} suppressHydrationWarning>
      <body className="bg-zinc-950 text-zinc-100 antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
