import localFont from 'next/font/local';

// Obel Mono (SIL OFL 1.1, https://typographic.systems/obel-mono), v1.004.
// Declared here, not in src/app/fonts.ts, so only /midnight-dimsum
// preloads and downloads it.
export const obelMono = localFont({
  variable: '--font-obel-mono',
  display: 'swap',
  src: [
    {
      path: '../../../../public/fonts/ObelMono-VF.woff2',
      style: 'normal',
      weight: '100 900',
    },
    {
      path: '../../../../public/fonts/ObelMono-Italic-VF.woff2',
      style: 'italic',
      weight: '100 900',
    },
  ],
  fallback: ['JetBrains Mono', 'ui-monospace', 'monospace'],
});
