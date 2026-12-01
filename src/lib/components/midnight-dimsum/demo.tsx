'use client';

import type React from 'react';
import { useEffect, useRef, useState } from 'react';

import { css } from '@linaria/core';

import breakpoints from '@/theme/constants';
import fonts from '@/theme/fonts';
import { colors } from '@/theme/theme';
import type { Info } from './engine';
import { POSTS } from './feed';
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

const errorClass = css`
  margin: 16px 0 0;
  color: #ff6b6b;
`;

const pauseClass = css`
  display: block;
  margin: 6px auto 0;
  padding: 4px 12px;
  border-radius: 99px;
  border: 1px solid ${colors.borderStrong};
  background: transparent;
  color: ${colors.textSecondary};
  font: inherit;
  font-size: ${fonts.fontSizeN2};
  line-height: 1.4;
  cursor: pointer;

  &:hover {
    color: ${colors.textAccent};
  }

  &:focus-visible {
    outline: 2px solid ${colors.textAccent};
    outline-offset: 2px;
  }
`;

/** One screen height every this many seconds. */
const SECONDS_PER_SCREEN = 9;
/** After the reader scrolls a phone by hand, the feed waits this long before moving again. */
const IDLE_MS = 2500;

/**
 * Scrolls both feeds together. One position drives both `scrollTop`s; it
 * wraps at half the scroll height, where the second copy of the posts starts.
 * A hand scroll on either phone moves the other and pauses the motion.
 */
function useSyncedScroll(playing: boolean) {
  const left = useRef<HTMLDivElement>(null);
  const right = useRef<HTMLDivElement>(null);
  const pos = useRef(0);
  const touched = useRef(0);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      const a = left.current;
      const b = right.current;
      if (a && b && now - touched.current > IDLE_MS) {
        const half = a.scrollHeight / 2;
        if (half > a.clientHeight) {
          pos.current = (pos.current + (a.clientHeight / SECONDS_PER_SCREEN) * (dt / 1000)) % half;
          a.scrollTop = pos.current;
          b.scrollTop = pos.current;
        }
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const follow = (from: React.RefObject<HTMLDivElement | null>, to: React.RefObject<HTMLDivElement | null>) => () => {
    const a = from.current;
    const b = to.current;
    if (!a || !b) return;
    // Our own writes land within a pixel of `pos`; anything else is the reader.
    if (Math.abs(a.scrollTop - pos.current) <= 2) return;
    touched.current = performance.now();
    const half = a.scrollHeight / 2;
    if (a.scrollTop >= half) a.scrollTop -= half;
    pos.current = a.scrollTop;
    b.scrollTop = a.scrollTop;
  };

  return { left, right, onLeft: follow(left, right), onRight: follow(right, left) };
}

/** Reports the image post at the vertical centre of `feed`. */
function useCentredSample(
  feed: React.RefObject<HTMLDivElement | null>,
  onSample: (id: string) => void,
  ready: boolean,
) {
  useEffect(() => {
    const root = feed.current;
    if (!root || !ready) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = (e.target as HTMLElement).dataset.sample;
          if (e.isIntersecting && id) onSample(id);
        }
      },
      { root, rootMargin: '-50% 0px -50% 0px' },
    );
    for (const el of root.querySelectorAll('[data-sample]')) io.observe(el);
    return () => io.disconnect();
  }, [feed, onSample, ready]);
}

export function Demo() {
  const { app, display, toggle, sources, results, keyOf, active, setActive, result, pending, error } = useDemo();
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const q = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(q.matches);
    const on = () => setReduced(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);

  const playing = !paused && !reduced;
  const { left, right, onLeft, onRight } = useSyncedScroll(playing);
  useCentredSample(left, setActive, Object.keys(sources).length > 0);

  const original = POSTS.map((p) => ({ ...p, image: p.sample ? (sources[p.sample] ?? null) : null }));
  const dimmed = POSTS.map((p) => {
    const r = p.sample ? results[p.sample] : undefined;
    return {
      ...p,
      image: p.sample ? (r?.image ?? sources[p.sample] ?? null) : null,
      pending: !!p.sample && r?.key !== keyOf(p.sample),
    };
  });
  const name = SAMPLES.find((x) => x.id === active)?.name;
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
          <div className={phonesClass}>
            <figure style={{ margin: 0 }}>
              <figcaption className={phoneCaptionClass}>{app.name}, dark mode</figcaption>
              <Phone
                app={app}
                items={original}
                filter={filter}
                feedRef={left}
                onScroll={onLeft}
                label={`${app.name} in dark mode, a feed of white screenshots and photos as they are today`}
              />
            </figure>
            <figure style={{ margin: 0 }}>
              <figcaption className={phoneCaptionClass}>
                <strong>+ Midnight Dimsum</strong>
              </figcaption>
              <Phone
                app={app}
                items={dimmed}
                filter={filter}
                feedRef={right}
                onScroll={onRight}
                label={`${app.name} in dark mode, the same feed after Midnight Dimsum`}
              />
            </figure>
          </div>
          <p className={statsClass} aria-live="polite" data-pending={pending ? 'true' : 'false'}>
            {result && name ? `${name}: ${describe(result.info, result.ms)}` : 'Dimming…'}
          </p>
          {!reduced && (
            <button type="button" className={pauseClass} aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
              {paused ? 'Play the feed' : 'Pause the feed'}
            </button>
          )}
          {error && (
            <p className={errorClass} role="alert">
              {error}
            </p>
          )}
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
    </div>
  );
}
