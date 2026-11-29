import { css } from '@linaria/core';

import { obelMono } from './fonts';

// Body text and code on this page use Obel Mono:
// the page's subtree points both site font variables at it.
const obelClass = css`
  --font-sans: var(--font-obel-mono);
  --font-mono: var(--font-obel-mono);
  font-family: var(--font-obel-mono);
`;

export default function MidnightDimsumLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${obelMono.variable} ${obelClass}`}>{children}</div>;
}
