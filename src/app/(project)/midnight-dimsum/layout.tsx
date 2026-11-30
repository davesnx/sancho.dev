import { css } from '@linaria/core';
import Link from 'next/link';

import breakpoints from '@/theme/constants';
import fonts from '@/theme/fonts';
import { colors } from '@/theme/theme';
import { paperMono } from './fonts';

// Body text and code on these pages use Paper Mono: the subtree points both
// site font variables at it.
const rootClass = css`
  --font-sans: var(--font-paper-mono);
  --font-mono: var(--font-paper-mono);
  font-family: var(--font-paper-mono);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: ${colors.backgroundPrimary};
  color: ${colors.textPrimary};
`;

const columnClass = css`
  width: 100%;
  max-width: 1040px;
  margin: 0 auto;
  padding: 0 32px;

  @media (max-width: ${breakpoints.mobile.width}px) {
    padding: 0 20px;
  }
`;

const mainClass = css`
  flex: 1;
`;

const footerClass = css`
  display: flex;
  justify-content: space-between;
  padding-top: 48px;
  padding-bottom: 32px;
  font-size: ${fonts.fontSizeN2};
  color: ${colors.textSecondary};

  a {
    color: inherit;
  }
`;

export default function MidnightDimsumLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${paperMono.variable} ${rootClass}`}>
      <main className={`${columnClass} ${mainClass}`} id="main-content">
        {children}
      </main>
      <footer className={`${columnClass} ${footerClass}`}>
        <span>David Sancho, 2026</span>
        <Link href="/">sancho.dev</Link>
      </footer>
    </div>
  );
}
