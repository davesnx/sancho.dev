'use client';

import type { DragEvent } from 'react';
import { useEffect, useRef, useState } from 'react';

import { css } from '@linaria/core';

import breakpoints from '@/theme/constants';
import fonts from '@/theme/fonts';
import { colors } from '@/theme/theme';
import { AppIcon } from './app-icons';
import { APPS } from './apps';
import type { Info } from './engine';
import { Phone } from './phone';
import { SAMPLES } from './sample';
import type { Display } from './state';
import { useDemo } from './state';

const SETTINGS: { key: keyof Display; label: string; detail: string }[] = [
  {
    key: 'red',
    label: 'Color Filters: red',
    detail: 'Color Tint, full intensity. Glare is then measured on red.',
  },
  { key: 'whitePoint', label: 'Reduce White Point', detail: 'Bright colours at 75 %.' },
  { key: 'nightShift', label: 'Night Shift', detail: 'Warmer colours after sunset.' },
];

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

const stageClass = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 40px;
  align-items: start;

  @media (max-width: ${breakpoints.desktop.width + 100}px) {
    grid-template-columns: 1fr;
  }
`;

const controlsClass = css`
  position: sticky;
  top: 24px;
  margin-top: 38px;

  @media (max-width: ${breakpoints.desktop.width + 100}px) {
    position: static;
    width: 100%;
    max-width: 560px;
    margin: 8px auto 0;
  }
`;

const groupLabelClass = css`
  display: block;
  margin: 0 0 10px 4px;
  font-size: ${fonts.fontSizeN2};
  color: ${colors.textSecondary};
  letter-spacing: 0.02em;
`;

const dockWrapClass = css`
  position: relative;
  padding-bottom: 44px;
`;

// A macOS-style dock floating over the bottom of both phones.
const feedClass = css`
  position: absolute;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  z-index: 3;
  display: flex;
  gap: 10px;
  margin: 0;
  padding: 10px 12px 14px;
  min-width: 0;
  border: 1px solid rgb(255 255 255 / 0.14);
  border-radius: 26px;
  background: rgb(40 40 44 / 0.55);
  backdrop-filter: blur(22px) saturate(1.6);
  -webkit-backdrop-filter: blur(22px) saturate(1.6);
  box-shadow:
    0 20px 40px -16px rgb(0 0 0 / 0.7),
    inset 0 1px 0 rgb(255 255 255 / 0.08);

  button {
    position: relative;
    display: block;
    width: 58px;
    height: 58px;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
    transform-origin: 50% 100%;
    transition: transform 260ms cubic-bezier(0.16, 1, 0.3, 1);
    filter: drop-shadow(0 6px 10px rgb(0 0 0 / 0.45));
  }

  button:hover {
    transform: translateY(-6px) scale(1.12);
  }

  button::after {
    content: '';
    position: absolute;
    left: 50%;
    bottom: -9px;
    width: 4px;
    height: 4px;
    margin-left: -2px;
    border-radius: 50%;
    background: rgb(255 255 255 / 0.85);
    opacity: 0;
    transition: opacity 200ms ease-out;
  }

  button[aria-pressed='true']::after {
    opacity: 1;
  }

  button:focus-visible {
    outline: 2px solid ${colors.textAccent};
    outline-offset: 4px;
    border-radius: 14px;
  }

  @media (max-width: ${breakpoints.mobile.width}px) {
    gap: 6px;
    padding: 8px 9px 12px;
    border-radius: 20px;

    button {
      width: 42px;
      height: 42px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    button {
      transition: none;
    }

    button:hover {
      transform: none;
    }
  }
`;

const samplesClass = css`
  border: 0;
  padding: 0;
  min-width: 0;
  display: grid;
  grid-template-columns: repeat(9, minmax(0, 1fr));
  gap: 12px;
  margin: 0 0 24px;

  @media (max-width: ${breakpoints.desktop.width}px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  button {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 6px;
    border-radius: 12px;
    border: 1px solid transparent;
    background: transparent;
    color: ${colors.textSecondary};
    font: inherit;
    font-size: ${fonts.fontSizeN2};
    line-height: 1.3;
    cursor: pointer;
  }

  button:hover {
    color: ${colors.textAccent};
  }

  button[aria-pressed='true'] {
    border-color: ${colors.borderSubtle};
    background: ${colors.backgroundSecondary};
    color: ${colors.textAccent};
  }

  button:focus-visible {
    outline: 2px solid ${colors.textAccent};
    outline-offset: 2px;
  }

  canvas {
    display: block;
    width: 100%;
    aspect-ratio: 4 / 3;
    object-fit: cover;
    border-radius: 8px;
    background: #fff;
  }
`;

const hiddenClass = css`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
`;

const sectionTitleClass = css`
  margin: 88px 0 20px;
  text-align: center;
  font-size: ${fonts.fontSize3};
  color: ${colors.textAccent};
`;

const settingsClass = css`
  margin: 0;
  padding: 0;
  list-style: none;
  border-radius: 14px;
  overflow: hidden;
  background: ${colors.backgroundSecondary};
  border: 1px solid ${colors.borderStrong};

  /* ul&& outranks the blog post's list rules (padding, margins, the dash marker). */
  ul&& {
    margin: 0;
    padding: 0;
  }

  ul&& > li {
    position: relative;
    display: flex;
    align-items: center;
    gap: 16px;
    margin: 0;
    padding: 9px 16px;
    line-height: normal;
  }

  ul&& > li::before {
    content: none;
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
  grid-template-columns: repeat(2, minmax(0, 300px));
  justify-content: center;
  gap: clamp(16px, 4vw, 40px);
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
  min-height: 3em;
  transition: opacity 300ms ease-out;

  &[data-pending='true'] {
    opacity: 0.45;
  }

  margin: 14px 0 0;
  text-align: center;
  font-size: 0.72rem;
  line-height: 1.5;
  color: ${colors.textSecondary};
  font-variant-numeric: tabular-nums;
`;

const tryClass = css`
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

  h3 {
    margin: 0 0 8px;
    font-size: ${fonts.fontSize2};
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

function Thumb({ load }: { load: () => Promise<ImageData> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    load().then(
      (image) => {
        const canvas = ref.current;
        if (!canvas || !live) return;
        const full = new OffscreenCanvas(image.width, image.height);
        full.getContext('2d')?.putImageData(image, 0, 0);
        const scale = 240 / image.width;
        canvas.width = 240;
        canvas.height = Math.round(image.height * scale);
        canvas.getContext('2d')?.drawImage(full, 0, 0, canvas.width, canvas.height);
      },
      () => {},
    );
    return () => {
      live = false;
    };
  }, [load]);
  return <canvas ref={ref} aria-hidden />;
}

export function Demo() {
  const { app, setApp, display, toggle, source, pick, load, result, pending, error } = useDemo();
  const fileInput = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    load(e.dataTransfer.files[0]);
  };

  const filter = screenFilter(display);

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

      <div className={stageClass}>
        <div>
          <div className={dockWrapClass}>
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
                  image={result?.image ?? source?.image ?? null}
                  pending={pending}
                  filter={filter}
                  label={`${app.name} in dark mode with the same image after Midnight Dimsum`}
                />
              </figure>
            </div>
            <fieldset className={feedClass}>
              <legend className={hiddenClass}>Feed</legend>
              {APPS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  aria-pressed={a.id === app.id}
                  aria-label={a.name}
                  title={a.name}
                  onClick={() => setApp(a)}
                >
                  <AppIcon id={a.id} />
                </button>
              ))}
            </fieldset>
          </div>
          <p className={statsClass} aria-live="polite" data-pending={pending ? 'true' : 'false'}>
            {result ? describe(result.info, result.ms) : 'Dimming…'}
          </p>
        </div>
        <div className={controlsClass}>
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
                  onClick={() => toggle(s.key)}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <h2 id="md-try" className={sectionTitleClass}>
        Try another image
      </h2>
      <fieldset className={samplesClass} aria-labelledby="md-try">
        {SAMPLES.map((s) => (
          <button key={s.id} type="button" aria-pressed={source?.id === s.id} onClick={() => pick(s.id)}>
            <Thumb load={s.load} />
            {s.name}
          </button>
        ))}
      </fieldset>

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
        aria-label="Upload your own image"
      >
        <h3>Upload your own</h3>
        <p>
          Drop, paste or choose a bright image. Both phones show it. Midnight Dimsum runs as WebAssembly in your
          browser, so the image never leaves your device.
        </p>
        <div className={buttonsClass}>
          <button type="button" data-primary onClick={() => fileInput.current?.click()}>
            Choose an image
          </button>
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
