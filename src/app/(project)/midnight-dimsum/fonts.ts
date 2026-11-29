import localFont from 'next/font/local';

// Paper Mono 1.0 (SIL OFL 1.1, https://paper.design/mono), variable weight
// 100-800, github.com/paper-design/paper-mono at 74fc553. Declared here,
// not in src/app/fonts.ts, so only /midnight-dimsum preloads and downloads it.
export const paperMono = localFont({
  variable: '--font-paper-mono',
  display: 'swap',
  src: [
    {
      path: '../../../../public/fonts/PaperMono-wght.woff2',
      style: 'normal',
      weight: '100 800',
    },
  ],
  fallback: ['JetBrains Mono', 'ui-monospace', 'monospace'],
});
