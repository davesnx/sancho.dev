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
import { useDemo } from './state';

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
  const { app, sources, results, active, setActive, error } = useDemo();
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const q = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(q.matches);
    const on = () => setReduced(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);

  const playing = !reduced;
  const { left, right, onLeft, onRight } = useSyncedScroll(playing);
  useCentredSample(left, setActive, Object.keys(sources).length > 0);

  const original = POSTS.map((p) => ({ ...p, image: p.sample ? (sources[p.sample] ?? null) : null }));
  const dimmed = POSTS.map((p) => {
    const r = p.sample ? results[p.sample] : undefined;
    return {
      ...p,
      image: p.sample ? (r?.image ?? sources[p.sample] ?? null) : null,
      pending: !!p.sample && !r,
    };
  });
  const name = SAMPLES.find((x) => x.id === active)?.name;
  const current = results[active];

  return (
    <div>
      <div className={phonesClass}>
        <figure style={{ margin: 0 }}>
          <figcaption className={phoneCaptionClass}>{app.name}, dark mode</figcaption>
          <Phone
            app={app}
            items={original}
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
            feedRef={right}
            onScroll={onRight}
            label={`${app.name} in dark mode, the same feed after Midnight Dimsum`}
          />
        </figure>
      </div>
      <p className={statsClass} aria-live="polite" data-pending={current ? 'false' : 'true'}>
        {current && name ? `${name}: ${describe(current.info, current.ms)}` : 'Dimming…'}
      </p>
      {error && (
        <p className={errorClass} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
