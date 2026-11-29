'use client';

import { useEffect, useState } from 'react';

import { Comparison } from './comparison';
import { createDimmer, PAGES } from './engine';
import { drawSample } from './sample';

const page = PAGES[0];

export function Teaser() {
  const [original, setOriginal] = useState<ImageData | null>(null);
  const [dimmed, setDimmed] = useState<ImageData | null>(null);

  useEffect(() => {
    const dimmer = createDimmer();
    const sample = drawSample();
    setOriginal(sample);
    dimmer.dim(sample, page, false).then((r) => setDimmed(r.image), console.error);
    return () => dimmer.close();
  }, []);

  return (
    <Comparison
      original={original}
      dimmed={dimmed}
      page={page}
      captions={['A white screenshot on X’s lights-out page', 'The same image after Midnight Dimsum']}
    />
  );
}
