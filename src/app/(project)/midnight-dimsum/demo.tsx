'use client';

import type { DragEvent } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { css } from '@linaria/core';

import breakpoints from '@/theme/constants';
import fonts from '@/theme/fonts';
import { colors } from '@/theme/theme';
import type { App } from './apps';
import { APPS } from './apps';
import type { Dimmer, Info } from './engine';
import { createDimmer, decode } from './engine';
import { Phone } from './phone';
import { drawArticle, drawChart } from './sample';

type Display = { red: boolean; whitePoint: boolean; nightShift: boolean };

const SETTINGS: { key: keyof Display; label: string; detail: string }[] = [
  {
    key: 'red',
    label: 'Color Filters: red',
    detail: 'Color Tint, full intensity. Glare is then measured on red.',
  },
  { key: 'whitePoint', label: 'Reduce White Point', detail: 'Bright colours at 75 %.' },
  { key: 'nightShift', label: 'Night Shift', detail: 'Warmer colours after sunset.' },
];

const SAMPLES = [
  { id: 'chart', name: 'Chart screenshot', draw: drawChart },
  { id: 'article', name: 'Article screenshot', draw: drawArticle },
] as const;

/** What a phone screen looks like with the display settings on. */
function screenFilter(d: Display) {
  return (
    [d.nightShift && 'url(#md-night-shift)', d.whitePoint && 'brightness(0.75)', d.red && 'url(#md-red-tint)']
      .filter(Boolean)
      .join(' ') || 'none'
  );
}

const pct = (v: number) => `${Math.round(v * 100)} %`;

function describe(info: Info, ms: number) {
  return [
    info.textZone !== undefined ? `${pct(info.textZone)} text zone, inverted` : 'no text zone, dimmed as a photo',
    info.level !== undefined ? `white at brightness(${info.level.toFixed(2)})` : null,
    `${Math.round(ms)} ms`,
  ]
    .filter(Boolean)
    .join(' · ');
}

const controlsClass = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 24px;
  align-items: start;
  margin-bottom: 40px;

  @media (max-width: ${breakpoints.desktop.width}px) {
    grid-template-columns: 1fr;
  }
`;

const groupLabelClass = css`
  display: block;
  margin: 0 0 10px 4px;
  font-size: ${fonts.fontSizeN2};
  color: ${colors.textSecondary};
  letter-spacing: 0.02em;
`;

const segmentedClass = css`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
  padding: 4px;
  border-radius: 14px;
  background: ${colors.backgroundSecondary};
  border: 1px solid ${colors.borderStrong};

  button {
    font: inherit;
    font-size: ${fonts.fontSize1};
    font-weight: 600;
    padding: 14px 8px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: ${colors.textSecondary};
    cursor: pointer;
    transition:
      background 200ms ease-out,
      color 200ms ease-out;
  }

  button:hover {
    color: ${colors.textAccent};
  }

  button[aria-pressed='true'] {
    background: ${colors.textAccent};
    color: ${colors.backgroundPrimary};
  }

  button:focus-visible {
    outline: 2px solid ${colors.textAccent};
    outline-offset: 2px;
  }

  @media (max-width: ${breakpoints.mobile.width}px) {
    button {
      font-size: ${fonts.fontSizeN1};
      padding: 12px 4px;
    }
  }
`;

const settingsClass = css`
  margin: 0;
  padding: 0;
  list-style: none;
  border-radius: 14px;
  overflow: hidden;
  background: ${colors.backgroundSecondary};
  border: 1px solid ${colors.borderStrong};

  li {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 9px 16px;
  }

  li + li {
    border-top: 1px solid ${colors.borderStrong};
  }

  li > div {
    flex: 1;
    min-width: 0;
  }

  b {
    display: block;
    font-weight: 500;
    color: ${colors.textAccent};
    font-size: ${fonts.fontSizeN1};
  }

  small {
    display: block;
    margin-top: 2px;
    font-size: 0.72rem;
    line-height: 1.45;
    color: ${colors.textSecondary};
  }
`;

const switchClass = css`
  position: relative;
  flex: none;
  width: 51px;
  height: 31px;
  padding: 0;
  border: 0;
  border-radius: 99px;
  background: ${colors.borderStrong};
  cursor: pointer;
  transition: background 250ms ease-out;

  &::after {
    content: '';
    position: absolute;
    top: 2px;
    left: 2px;
    width: 27px;
    height: 27px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 3px 8px rgb(0 0 0 / 0.25);
    transition: transform 300ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  &[aria-checked='true'] {
    background: #34c759;
  }

  &[aria-checked='true']::after {
    transform: translateX(20px);
  }

  &:focus-visible {
    outline: 2px solid ${colors.textAccent};
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    &,
    &::after {
      transition: none;
    }
  }
`;

const phonesClass = css`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 340px));
  justify-content: center;
  gap: clamp(16px, 6vw, 72px);
`;

const phoneCaptionClass = css`
  margin: 0 0 16px;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: ${fonts.fontSizeN1};

  @media (max-width: ${breakpoints.mobile.width}px) {
    font-size: 0.72rem;
  }
  color: ${colors.textSecondary};

  strong {
    color: ${colors.textAccent};
    font-weight: 600;
  }
`;

const statsClass = css`
  min-height: 1.6em;
  margin: 14px 0 0;
  text-align: center;
  font-size: 0.72rem;
  line-height: 1.5;
  color: ${colors.textSecondary};
  font-variant-numeric: tabular-nums;
`;

const tryClass = css`
  margin-top: 72px;
  padding: 32px;
  border-radius: 20px;
  border: 1px dashed ${colors.borderSubtle};
  text-align: center;
  transition:
    border-color 200ms ease-out,
    background 200ms ease-out;

  &[data-over='true'] {
    border-color: ${colors.textAccent};
    background: ${colors.backgroundHover};
  }

  h2 {
    margin: 0 0 8px;
    font-size: ${fonts.fontSize3};
    color: ${colors.textAccent};
  }

  p {
    margin: 0 auto 20px;
    max-width: 56ch;
    color: ${colors.textProse};
    line-height: 1.6;
  }

  @media (max-width: ${breakpoints.mobile.width}px) {
    padding: 24px 16px;
  }
`;

const buttonsClass = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;

  button {
    font: inherit;
    font-size: ${fonts.fontSizeN1};
    padding: 10px 18px;
    border-radius: 99px;
    border: 1px solid ${colors.borderStrong};
    background: ${colors.backgroundSecondary};
    color: ${colors.textAccent};
    cursor: pointer;
  }

  button:hover {
    background: ${colors.backgroundHover};
  }

  button[data-primary] {
    background: ${colors.textAccent};
    border-color: ${colors.textAccent};
    color: ${colors.backgroundPrimary};
  }

  button[aria-pressed='true'] {
    border-color: ${colors.textAccent};
  }

  button:focus-visible {
    outline: 2px solid ${colors.textAccent};
    outline-offset: 2px;
  }
`;

const errorClass = css`
  margin: 16px 0 0;
  color: #ff6b6b;
`;

export function Demo() {
  const dimmer = useRef<Dimmer | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [app, setApp] = useState<App>(APPS[0] as App);
  const [display, setDisplay] = useState<Display>({ red: false, whitePoint: false, nightShift: false });
  const [source, setSource] = useState<{ id: string; image: ImageData } | null>(null);
  const [dimmed, setDimmed] = useState<{ image: ImageData; key: string } | null>(null);
  const [stats, setStats] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);

  useEffect(() => {
    dimmer.current = createDimmer();
    setSource({ id: 'chart', image: drawChart() });
    return () => dimmer.current?.close();
  }, []);

  const key = source ? `${source.id}|${app.bg}|${app.text}|${display.red}` : '';

  useEffect(() => {
    if (!source || !dimmer.current) return;
    let current = true;
    dimmer.current.dim(source.image, app, display.red).then(
      (r) => {
        if (!current) return;
        setDimmed({ image: r.image, key });
        setStats(describe(r.info, r.ms));
        setError(null);
      },
      (e: Error) => current && setError(`Midnight Dimsum failed on this image: ${e.message}`),
    );
    return () => {
      current = false;
    };
  }, [source, app, display.red, key]);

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

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    load(e.dataTransfer.files[0]);
  };

  const filter = screenFilter(display);
  const pending = !dimmed || dimmed.key !== key;

  return (
    <div>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
        <defs>
          <filter id="md-red-tint" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" />
          </filter>
          <filter id="md-night-shift" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 0.82 0 0 0  0 0 0.55 0 0  0 0 0 1 0" />
          </filter>
        </defs>
      </svg>

      <div className={controlsClass}>
        <div>
          <span className={groupLabelClass} id="md-app-label">
            Feed
          </span>
          <div className={segmentedClass} role="group" aria-labelledby="md-app-label">
            {APPS.map((a) => (
              <button key={a.id} type="button" aria-pressed={a.id === app.id} onClick={() => setApp(a)}>
                {a.name}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className={groupLabelClass}>Display, as on an iPhone at night</span>
          <ul className={settingsClass}>
            {SETTINGS.map((s) => (
              <li key={s.key}>
                <div>
                  <b id={`md-${s.key}`}>{s.label}</b>
                  <small>{s.detail}</small>
                </div>
                <button
                  type="button"
                  role="switch"
                  className={switchClass}
                  aria-checked={display[s.key]}
                  aria-labelledby={`md-${s.key}`}
                  onClick={() => setDisplay((d) => ({ ...d, [s.key]: !d[s.key] }))}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={phonesClass}>
        <figure style={{ margin: 0 }}>
          <figcaption className={phoneCaptionClass}>{app.name}, dark mode</figcaption>
          <Phone
            app={app}
            image={source?.image ?? null}
            filter={filter}
            label={`${app.name} in dark mode with a white image, as it is today`}
          />
        </figure>
        <figure style={{ margin: 0 }}>
          <figcaption className={phoneCaptionClass}>
            <strong>+ Midnight Dimsum</strong>
          </figcaption>
          <Phone
            app={app}
            image={dimmed?.image ?? source?.image ?? null}
            pending={pending}
            filter={filter}
            label={`${app.name} in dark mode with the same image after Midnight Dimsum`}
          />
          <p className={statsClass} aria-live="polite">
            {pending ? 'Dimming…' : stats}
          </p>
        </figure>
      </div>

      <section
        id="try"
        className={tryClass}
        data-over={over}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        aria-labelledby="md-try"
      >
        <h2 id="md-try">Try your own image</h2>
        <p>
          Drop, paste or choose a bright image: a screenshot, a chart, a meme. Both phones show it. Midnight Dimsum runs
          as WebAssembly in your browser, so the image never leaves your device.
        </p>
        <div className={buttonsClass}>
          <button type="button" data-primary onClick={() => fileInput.current?.click()}>
            Choose an image
          </button>
          {SAMPLES.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={source?.id === s.id}
              onClick={() => setSource({ id: s.id, image: s.draw() })}
            >
              {s.name}
            </button>
          ))}
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            load(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        {error && (
          <p className={errorClass} role="alert">
            {error}
          </p>
        )}
      </section>
    </div>
  );
}
