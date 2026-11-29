'use client';

import type { ChangeEvent, DragEvent } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { css } from '@linaria/core';

import fonts from '@/theme/fonts';
import { colors } from '@/theme/theme';
import { Comparison } from '../comparison';
import type { Dimmer, Info, Page } from '../engine';
import { createDimmer, decode, PAGES } from '../engine';
import { drawSample } from '../sample';

const dropClass = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
  padding: 20px;
  border: 1px dashed ${colors.borderSubtle};
  border-radius: 8px;
  font-size: ${fonts.fontSizeN1};

  &[data-over='true'] {
    border-color: ${colors.textAccent};
    background: ${colors.backgroundHover};
  }
`;

const buttonClass = css`
  font: inherit;
  font-size: ${fonts.fontSizeN1};
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid ${colors.borderStrong};
  background: ${colors.backgroundSecondary};
  color: ${colors.textAccent};
  cursor: pointer;

  &:hover {
    background: ${colors.backgroundHover};
  }
`;

const hintClass = css`
  color: ${colors.textSecondary};
`;

const controlsClass = css`
  display: flex;
  flex-wrap: wrap;
  gap: 12px 24px;
  margin: 16px 0;
  font-size: ${fonts.fontSizeN1};

  label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  select {
    font: inherit;
    padding: 4px 8px;
    border-radius: 6px;
    border: 1px solid ${colors.borderStrong};
    background: ${colors.backgroundSecondary};
    color: ${colors.textAccent};
  }
`;

const statsClass = css`
  margin-top: 12px;
  font-size: ${fonts.fontSizeN2};
  color: ${colors.textSecondary};
`;

const errorClass = css`
  margin-top: 12px;
  color: #f4212e;
`;

const pct = (v: number) => `${Math.round(v * 100)} %`;

function describe(info: Info, ms: number, size: { width: number; height: number }) {
  const parts = [
    info.textZone !== undefined ? `text zone ${pct(info.textZone)}` : 'no text zone (dimmed as a photo)',
    info.lightShare !== undefined ? `light pixels ${pct(info.lightShare)}` : null,
    info.level !== undefined ? `white level brightness(${info.level.toFixed(2)})` : null,
    info.gain !== undefined ? `photo gain ${info.gain.toFixed(2)}` : null,
    `${size.width}×${size.height} px in ${Math.round(ms)} ms`,
  ];
  return parts.filter(Boolean).join(' · ');
}

export function Playground() {
  const dimmer = useRef<Dimmer | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [original, setOriginal] = useState<ImageData | null>(null);
  const [dimmed, setDimmed] = useState<ImageData | null>(null);
  const [stats, setStats] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<Page>(PAGES[0]);
  const [redFilter, setRedFilter] = useState(false);
  const [over, setOver] = useState(false);

  useEffect(() => {
    dimmer.current = createDimmer();
    setOriginal(drawSample());
    return () => dimmer.current?.close();
  }, []);

  useEffect(() => {
    if (!original || !dimmer.current) return;
    let current = true;
    setError(null);
    dimmer.current.dim(original, page, redFilter).then(
      (r) => {
        if (!current) return;
        setDimmed(r.image);
        setStats(describe(r.info, r.ms, original));
      },
      (e: Error) => current && setError(e.message),
    );
    return () => {
      current = false;
    };
  }, [original, page, redFilter]);

  const load = useCallback(async (blob: Blob | null | undefined) => {
    if (!blob?.type.startsWith('image/')) {
      setError('That is not an image.');
      return;
    }
    try {
      setDimmed(null);
      setStats(null);
      setOriginal(await decode(blob));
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

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    load(e.dataTransfer.files[0]);
  };

  return (
    <div>
      <section
        className={dropClass}
        data-over={over}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        aria-label="Image input"
      >
        <button type="button" className={buttonClass} onClick={() => fileInput.current?.click()}>
          Choose an image
        </button>
        <button type="button" className={buttonClass} onClick={() => setOriginal(drawSample())}>
          Use the sample
        </button>
        <span className={hintClass}>or drop or paste one here. It never leaves your browser.</span>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          hidden
          onChange={(e: ChangeEvent<HTMLInputElement>) => load(e.target.files?.[0])}
        />
      </section>

      <div className={controlsClass}>
        <label>
          Page
          <select value={page.id} onChange={(e) => setPage(PAGES.find((p) => p.id === e.target.value) ?? PAGES[0])}>
            {PAGES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <input type="checkbox" checked={redFilter} onChange={(e) => setRedFilter(e.target.checked)} />I use a red
          screen filter at night
        </label>
      </div>

      <Comparison original={original} dimmed={dimmed} page={page} captions={['Original', 'Midnight Dimsum']} />
      {stats && <p className={statsClass}>{stats}</p>}
      {error && (
        <p className={errorClass} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
