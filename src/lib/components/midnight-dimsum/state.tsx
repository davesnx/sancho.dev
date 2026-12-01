'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useRef, useState } from 'react';

import type { App } from './apps';
import { X } from './apps';
import type { Dimmer, Info } from './engine';
import { createDimmer } from './engine';
import { SAMPLES } from './sample';

export type Source = { id: string; image: ImageData };

export type Result = { image: ImageData; info: Info; ms: number };

type State = {
  app: App;
  /** Every sample image, by sample id, once loaded. */
  sources: Record<string, ImageData>;
  /** Its dimmed version, once the worker has returned it. */
  results: Record<string, Result>;
  /** The sample in the middle of the phones as the feed scrolls. */
  active: string;
  setActive: (id: string) => void;
  /** The sample the figures describe: always the first post, so they hold still while the feed scrolls. */
  source: Source | null;
  result: Result | null;
  error: string | null;
};

const Context = createContext<State | null>(null);

export function useDemo(): State {
  const s = useContext(Context);
  if (!s) throw new Error('useDemo outside DemoProvider');
  return s;
}

/** Holds the feed's images and their dimmed versions, shared by the phones and the figures. */
export function DemoProvider({ children }: { children: ReactNode }) {
  const dimmer = useRef<Dimmer | null>(null);
  const [sources, setSources] = useState<Record<string, ImageData>>({});
  const [results, setResults] = useState<Record<string, Result>>({});
  const [active, setActive] = useState<string>(SAMPLES[0]?.id ?? '');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dimmer.current = createDimmer();
    let current = true;
    for (const s of SAMPLES) {
      s.load().then(
        (image) => current && setSources((cur) => ({ ...cur, [s.id]: image })),
        (e: Error) => current && setError(`Could not load the ${s.name} sample: ${e.message}`),
      );
    }
    return () => {
      current = false;
      dimmer.current?.close();
    };
  }, []);

  // Dim every loaded image once. Requests are remembered, so an image that
  // loads later does not re-send the others.
  const requested = useRef(new Set<string>());
  useEffect(() => {
    const d = dimmer.current;
    if (!d) return;
    for (const [id, image] of Object.entries(sources)) {
      if (requested.current.has(id)) continue;
      requested.current.add(id);
      d.dim(image, X, false).then(
        (r) => setResults((cur) => ({ ...cur, [id]: r })),
        (e: Error) => setError(`Midnight Dimsum failed on the ${id} sample: ${e.message}`),
      );
    }
  }, [sources]);

  const figure = SAMPLES[0]?.id ?? '';
  const image = sources[figure];
  const result = results[figure] ?? null;

  return (
    <Context.Provider
      value={{
        app: X,
        sources,
        results,
        active,
        setActive,
        source: image ? { id: figure, image } : null,
        result,
        error,
      }}
    >
      {children}
    </Context.Provider>
  );
}
