'use client';

import { useEffect, useRef } from 'react';

import { css } from '@linaria/core';

import breakpoints from '@/theme/constants';
import fonts from '@/theme/fonts';
import { colors } from '@/theme/theme';
import type { Page } from './engine';

const gridClass = css`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;

  @media (max-width: ${breakpoints.mobile.width}px) {
    grid-template-columns: 1fr;
  }
`;

const figureClass = css`
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const frameClass = css`
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 4 / 3;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid ${colors.borderStrong};
`;

const canvasClass = css`
  display: block;
  max-width: 100%;
  max-height: 100%;
  border-radius: 4px;
`;

const captionClass = css`
  font-size: ${fonts.fontSizeN2};
  color: ${colors.textSecondary};
`;

function Canvas({ image, label }: { image: ImageData | null; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !image) return;
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext('2d')?.putImageData(image, 0, 0);
  }, [image]);
  return <canvas ref={ref} className={canvasClass} role="img" aria-label={label} hidden={!image} />;
}

export function Comparison({
  original,
  dimmed,
  page,
  captions,
}: {
  original: ImageData | null;
  dimmed: ImageData | null;
  page: Page;
  captions: [string, string];
}) {
  return (
    <div className={gridClass}>
      {([original, dimmed] as const).map((image, k) => (
        <figure key={captions[k]} className={figureClass}>
          <div className={frameClass} style={{ background: page.bg }}>
            <Canvas image={image} label={captions[k] ?? ''} />
          </div>
          <figcaption className={captionClass}>{captions[k]}</figcaption>
        </figure>
      ))}
    </div>
  );
}
