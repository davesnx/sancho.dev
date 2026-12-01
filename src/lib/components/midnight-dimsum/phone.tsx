'use client';

import type { CSSProperties, Ref } from 'react';
import { useEffect, useRef } from 'react';

import { css } from '@linaria/core';

import type { App } from './apps';
import type { Post } from './feed';
import * as I from './icons';

// Everything inside the phone is sized in cqw (1 % of the phone's width), so
// the same mock reads the same at 320 px on a desktop and 170 px on a phone.

const shellClass = css`
  container-type: inline-size;
  width: 100%;
`;

const frameClass = css`
  position: relative;
  padding: 2.4cqw;
  border-radius: 14cqw;
  background: linear-gradient(160deg, #2a2a2e, #141416 40%, #1d1d20);
  box-shadow:
    0 0 0 1px rgb(255 255 255 / 0.07) inset,
    0 40px 80px -30px rgb(0 0 0 / 0.75),
    0 12px 24px -12px rgb(0 0 0 / 0.5);
`;

const screenClass = css`
  position: relative;
  aspect-ratio: 9 / 19.5;
  overflow: hidden;
  border-radius: 11.8cqw;
  background: var(--bg);
  color: var(--fg);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
  font-size: 3.9cqw;
  line-height: 1.35;
  transition: filter 400ms cubic-bezier(0.16, 1, 0.3, 1);
  display: flex;
  flex-direction: column;
`;

const islandClass = css`
  position: absolute;
  z-index: 2;
  top: 2.6cqw;
  left: 50%;
  width: 31cqw;
  height: 9cqw;
  transform: translateX(-50%);
  border-radius: 99px;
  background: #000;
`;

const statusClass = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4.4cqw 7cqw 2cqw 9cqw;
  font-size: 4.1cqw;
  font-weight: 600;

  span:last-child {
    display: flex;
    align-items: center;
    gap: 1.4cqw;
  }
`;

const feedClass = css`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const topBarClass = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5cqw 4.5cqw 2.5cqw;
  border-bottom: 1px solid var(--line);
  font-weight: 700;
  font-size: 4.8cqw;

  svg {
    width: 6cqw;
    height: 6cqw;
  }
`;

const postClass = css`
  display: grid;
  grid-template-columns: 10cqw 1fr;
  gap: 2.6cqw;
  padding: 3.2cqw 4cqw;
  border-bottom: 1px solid var(--line);
`;

const avatarClass = css`
  width: 10cqw;
  height: 10cqw;
  border-radius: 50%;
`;

const nameClass = css`
  display: flex;
  gap: 1.2cqw;
  align-items: baseline;
  white-space: nowrap;
  overflow: hidden;

  b {
    font-weight: 700;
  }

  span {
    color: var(--sub);
  }
`;

const mediaClass = css`
  display: block;
  width: 100%;
  height: auto;
  max-height: 120cqw;
  object-fit: contain;
  background: var(--bg);
  transition: opacity 500ms cubic-bezier(0.16, 1, 0.3, 1);

  &[data-pending='true'] {
    opacity: 0.35;
  }
`;

const roundedClass = css`
  margin-top: 2.4cqw;
  border-radius: 3.2cqw;
  overflow: hidden;
  border: 1px solid var(--line);
`;

const actionsClass = css`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 2.4cqw;
  color: var(--sub);
  font-size: 3.4cqw;

  span {
    display: inline-flex;
    align-items: center;
    gap: 1cqw;
  }

  svg {
    width: 4.6cqw;
    height: 4.6cqw;
  }
`;

const tabsClass = css`
  display: flex;
  justify-content: space-around;
  padding: 3cqw 4cqw 7cqw;
  border-top: 1px solid var(--line);
  background: var(--bg);

  svg {
    width: 6.4cqw;
    height: 6.4cqw;
  }
`;

function Media({ image, pending, className }: { image: ImageData | null; pending?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !image) return;
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext('2d')?.putImageData(image, 0, 0);
  }, [image]);
  return (
    <canvas
      ref={ref}
      className={`${mediaClass} ${className ?? ''}`}
      data-pending={pending ? 'true' : 'false'}
      aria-hidden
    />
  );
}

const Avatar = ({ hue, size }: { hue: number; size?: string }) => (
  <div
    className={avatarClass}
    style={{
      ...(size ? { width: size, height: size } : {}),
      background: `linear-gradient(135deg, hsl(${hue} 70% 55%), hsl(${hue + 50} 70% 40%))`,
    }}
  />
);

export type FeedItem = Post & { image: ImageData | null; pending?: boolean };

function PostView({ item }: { item: FeedItem }) {
  return (
    <article className={postClass} data-sample={item.sample}>
      <Avatar hue={item.hue} />
      <div>
        <div className={nameClass}>
          <b>{item.author}</b>
          <span>
            @{item.handle} · {item.time}
          </span>
        </div>
        <div>{item.text}</div>
        {item.sample && (
          <div className={roundedClass}>
            <Media image={item.image} pending={item.pending} />
          </div>
        )}
        <div className={actionsClass}>
          <span>
            <I.Reply /> 12
          </span>
          <span>
            <I.Repost /> 48
          </span>
          <span>
            <I.Heart /> 1.2K
          </span>
          <span>
            <I.Views /> 31K
          </span>
        </div>
      </div>
    </article>
  );
}

/**
 * An X feed in dark mode. The posts are rendered twice, so a scroller can loop:
 * at `scrollHeight / 2` the second copy sits exactly where the first began.
 */
export function Phone({
  app,
  items,
  filter,
  label,
  feedRef,
  onScroll,
}: {
  app: App;
  items: readonly FeedItem[];
  filter: string;
  label: string;
  feedRef?: Ref<HTMLDivElement>;
  onScroll?: () => void;
}) {
  const vars = {
    '--bg': app.bg,
    '--fg': app.text,
    '--sub': app.secondary,
    '--line': app.border,
    '--accent': app.accent,
    filter,
  } as CSSProperties;
  return (
    <div className={shellClass} role="img" aria-label={label}>
      <div className={frameClass}>
        <div className={screenClass} style={vars}>
          <div className={islandClass} />
          <div className={statusClass}>
            <span>23:47</span>
            <span>
              <I.Signal style={{ width: '4.4cqw' }} />
              <I.Battery style={{ width: '6.6cqw' }} />
            </span>
          </div>
          <div className={topBarClass}>
            <I.User />
            <span>For you</span>
            <I.More />
          </div>
          <div ref={feedRef} className={feedClass} onScroll={onScroll} aria-hidden>
            {[0, 1].map((copy) => (
              <div key={copy}>
                {items.map((item) => (
                  <PostView key={`${copy}-${item.handle}`} item={item} />
                ))}
              </div>
            ))}
          </div>
          <nav className={tabsClass} style={{ color: 'var(--fg)' }}>
            <I.Home />
            <I.Search />
            <I.Bell />
            <I.Mail />
          </nav>
        </div>
      </div>
    </div>
  );
}
