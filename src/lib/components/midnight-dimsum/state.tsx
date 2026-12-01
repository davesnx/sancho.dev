'use client';

import type { ReactNode } from 'react';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

import type { App } from './apps';
import { X } from './apps';
import type { Dimmer, Info } from './engine';
import { createDimmer } from './engine';
import { SAMPLES } from './sample';

export type Display = { red: boolean; whitePoint: boolean; nightShift: boolean };

export type Source = { id: string; image: ImageData };

export type Result = { image: ImageData; info: Info; ms: number; key: string };

type State = {
  app: App;
  display: Display;
  toggle: (key: keyof Display) => void;
  /** Every sample image, by sample id, once loaded. */
  sources: Record<string, ImageData>;
  /** Its dimmed version, once the worker has returned it. */
  results: Record<string, Result>;
  /** The key a result must have to match the current settings. */
  keyOf: (id: string) => string;
  /** The sample in view in the phones, which the figures describe. */
  active: string;
  setActive: (id: string) => void;
  source: Source | null;
  result: Result | null;
  pending: boolean;
  error: string | null;
};

const Context = createContext<State | null>(null);

export function useDemo(): State {
  const s = useContext(Context);
  if (!s) throw new Error('useDemo outside DemoProvider');
  return s;
}

/** Holds the feed's images, their dimmed versions and the display settings shared by the phones and the figures. */
export function DemoProvider({ children }: { children: ReactNode }) {
  const dimmer = useRef<Dimmer | null>(null);
  const [display, setDisplay] = useState<Display>({ red: false, whitePoint: false, nightShift: false });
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

  const keyOf = useCallback((id: string) => `${id}|${display.red}`, [display.red]);

  // Dim every loaded image once per setting. Requests are remembered by key,
  // so an image that loads later does not re-send the others; a result for an
  // older setting stays until the new one replaces it (`pending` tells them apart).
  const requested = useRef(new Set<string>());
  useEffect(() => {
    const d = dimmer.current;
    if (!d) return;
    for (const [id, image] of Object.entries(sources)) {
      const key = keyOf(id);
      if (requested.current.has(key)) continue;
      requested.current.add(key);
      d.dim(image, X, display.red).then(
        (r) => setResults((cur) => ({ ...cur, [id]: { ...r, key } })),
        (e: Error) => setError(`Midnight Dimsum failed on the ${id} sample: ${e.message}`),
      );
    }
  }, [sources, keyOf, display.red]);

  const toggle = useCallback((k: keyof Display) => setDisplay((d) => ({ ...d, [k]: !d[k] })), []);

  const image = sources[active];
  const result = results[active] ?? null;

  return (
    <Context.Provider
      value={{
        app: X,
        display,
        toggle,
        sources,
        results,
        keyOf,
        active,
        setActive,
        source: image ? { id: active, image } : null,
        result,
        pending: !result || result.key !== keyOf(active),
        error,
      }}
    >
      {children}
    </Context.Provider>
  );
}
