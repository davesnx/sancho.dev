'use client';

import type { ReactNode } from 'react';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

import type { App } from './apps';
import { APPS } from './apps';
import type { Dimmer, Info } from './engine';
import { createDimmer, decode } from './engine';
import { SAMPLES } from './sample';

export type Display = { red: boolean; whitePoint: boolean; nightShift: boolean };

export type Source = { id: string; image: ImageData };

export type Result = { image: ImageData; info: Info; ms: number; key: string };

type State = {
  app: App;
  setApp: (app: App) => void;
  display: Display;
  toggle: (key: keyof Display) => void;
  source: Source | null;
  pick: (id: string) => void;
  load: (blob: Blob | null | undefined) => Promise<void>;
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

/** Holds the image, the feed and the display settings shared by the phones and the figures. */
export function DemoProvider({ children }: { children: ReactNode }) {
  const dimmer = useRef<Dimmer | null>(null);
  const [app, setApp] = useState<App>(APPS[0] as App);
  const [display, setDisplay] = useState<Display>({ red: false, whitePoint: false, nightShift: false });
  const [source, setSource] = useState<Source | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dimmer.current = createDimmer();
    const first = SAMPLES[0];
    first?.load().then((image) => setSource((cur) => cur ?? { id: first.id, image }));
    return () => dimmer.current?.close();
  }, []);

  const key = source ? `${source.id}|${app.bg}|${app.text}|${display.red}` : '';

  useEffect(() => {
    if (!source || !dimmer.current) return;
    let current = true;
    dimmer.current.dim(source.image, app, display.red).then(
      (r) => {
        if (!current) return;
        setResult({ ...r, key });
        setError(null);
      },
      (e: Error) => current && setError(`Midnight Dimsum failed on this image: ${e.message}`),
    );
    return () => {
      current = false;
    };
  }, [source, app, display.red, key]);

  const pick = useCallback((id: string) => {
    const s = SAMPLES.find((x) => x.id === id);
    s?.load().then(
      (image) => setSource({ id: s.id, image }),
      (e: Error) => setError(`Could not load the sample: ${e.message}`),
    );
  }, []);

  const load = useCallback(async (blob: Blob | null | undefined) => {
    if (!blob?.type.startsWith('image/')) {
      setError('That file is not an image. Try a PNG, JPEG or WebP.');
      return;
    }
    try {
      setSource({ id: `upload-${Date.now()}`, image: await decode(blob) });
    } catch (e) {
      setError(`Could not read the image: ${(e as Error).message}`);
    }
  }, []);

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = [...(e.clipboardData?.items ?? [])].find((i) => i.type.startsWith('image/'));
      if (item) load(item.getAsFile());
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [load]);

  const toggle = useCallback((k: keyof Display) => setDisplay((d) => ({ ...d, [k]: !d[k] })), []);

  return (
    <Context.Provider
      value={{
        app,
        setApp,
        display,
        toggle,
        source,
        pick,
        load,
        result,
        pending: !result || result.key !== key,
        error,
      }}
    >
      {children}
    </Context.Provider>
  );
}
