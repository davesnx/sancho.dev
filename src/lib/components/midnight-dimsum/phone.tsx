'use client';

import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useRef } from 'react';

import { css } from '@linaria/core';

import type { App } from './apps';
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
  overflow: hidden;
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

const plainClass = css`
  padding: 3.2cqw 4cqw;
  border-bottom: 1px solid var(--line);
`;

const pillClass = css`
  display: inline-flex;
  align-items: center;
  gap: 1.4cqw;
  padding: 1.2cqw 2.6cqw;
  border-radius: 99px;
  background: var(--line);
  color: var(--fg);
  font-size: 3.3cqw;

  svg {
    width: 4.2cqw;
    height: 4.2cqw;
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

function XFeed({ media, name }: { media: ReactNode; name: string }) {
  return (
    <>
      <div className={topBarClass}>
        <I.User />
        <span>{name === 'Bluesky' ? 'Following' : 'For you'}</span>
        <I.More />
      </div>
      <article className={postClass}>
        <Avatar hue={210} />
        <div>
          <div className={nameClass}>
            <b>Night owl</b>
            <span>{name === 'Bluesky' ? '@nightowl.bsky.social' : '@nightowl'} · 2h</span>
          </div>
          <div>Weekly screen time, by hour. Guess when I stopped scrolling.</div>
          <div className={roundedClass}>{media}</div>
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
            {name === 'X' ? (
              <span>
                <I.Views /> 31K
              </span>
            ) : (
              <span>
                <I.More />
              </span>
            )}
          </div>
        </div>
      </article>
      <article className={postClass}>
        <Avatar hue={330} />
        <div>
          <div className={nameClass}>
            <b>Ana</b>
            <span>@ana_codes · 3h</span>
          </div>
          <div>It is 1 am and the brightest thing in my room is someone’s screenshot of a white web page.</div>
        </div>
      </article>
    </>
  );
}

function RedditFeed({ media }: { media: ReactNode }) {
  return (
    <>
      <div className={topBarClass}>
        <span style={{ color: 'var(--accent)' }}>reddit</span>
        <I.Search />
      </div>
      <article className={plainClass}>
        <div className={nameClass}>
          <b>r/dataisbeautiful</b>
          <span>· 5h</span>
        </div>
        <div style={{ fontWeight: 700, fontSize: '4.4cqw', margin: '1.6cqw 0 0' }}>
          [OC] My screen time by hour, one week
        </div>
        <div className={roundedClass}>{media}</div>
        <div className={actionsClass} style={{ justifyContent: 'flex-start', gap: '2.4cqw' }}>
          <span className={pillClass}>
            <I.Up /> 4.2k <I.Down />
          </span>
          <span className={pillClass}>
            <I.Reply /> 312
          </span>
          <span className={pillClass}>
            <I.Share /> Share
          </span>
        </div>
      </article>
      <article className={plainClass}>
        <div className={nameClass}>
          <b>r/nightowls</b>
          <span>· 7h</span>
        </div>
        <div style={{ fontWeight: 700, fontSize: '4.4cqw', marginTop: '1.6cqw' }}>
          Does anyone else scroll with the brightness at zero?
        </div>
      </article>
    </>
  );
}

function InstagramFeed({ media }: { media: ReactNode }) {
  return (
    <>
      <div className={topBarClass}>
        <span style={{ fontStyle: 'italic', fontFamily: 'Georgia, serif', fontWeight: 600, fontSize: '5.6cqw' }}>
          Instagram
        </span>
        <span style={{ display: 'flex', gap: '3.6cqw' }}>
          <I.Heart />
          <I.Send />
        </span>
      </div>
      <article>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '2.4cqw',
            padding: '2.6cqw 3.4cqw',
          }}
        >
          <Avatar hue={20} size="8cqw" />
          <b style={{ flex: 1 }}>nightowl</b>
          <I.More style={{ width: '5cqw', height: '5cqw' }} />
        </div>
        {media}
        <div className={actionsClass} style={{ color: 'var(--fg)', padding: '0 3.4cqw' }}>
          <span style={{ gap: '3.4cqw' }}>
            <I.Heart />
            <I.Reply />
            <I.Send />
          </span>
          <I.Bookmark />
        </div>
        <div style={{ padding: '2cqw 3.4cqw 0' }}>
          <b>1,204 likes</b>
          <div>
            <b>nightowl</b> guess when I stopped scrolling
          </div>
          <div style={{ color: 'var(--sub)' }}>View all 48 comments</div>
        </div>
      </article>
    </>
  );
}

const tabs: Record<App['id'], ReactNode> = {
  x: (
    <>
      <I.Home />
      <I.Search />
      <I.Bell />
      <I.Mail />
    </>
  ),
  bluesky: (
    <>
      <I.Home />
      <I.Search />
      <I.Reply />
      <I.Bell />
      <I.User />
    </>
  ),
  reddit: (
    <>
      <I.Home />
      <I.Search />
      <I.Plus />
      <I.Reply />
      <I.Bell />
    </>
  ),
  instagram: (
    <>
      <I.Home />
      <I.Search />
      <I.Plus />
      <I.Heart />
      <I.User />
    </>
  ),
};

export function Phone({
  app,
  image,
  pending,
  filter,
  label,
}: {
  app: App;
  image: ImageData | null;
  pending?: boolean;
  filter: string;
  label: string;
}) {
  const vars = {
    '--bg': app.bg,
    '--fg': app.text,
    '--sub': app.secondary,
    '--line': app.border,
    '--accent': app.accent,
    filter,
  } as CSSProperties;
  const media = <Media image={image} pending={pending} />;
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
          <div className={feedClass}>
            {app.id === 'reddit' ? (
              <RedditFeed media={media} />
            ) : app.id === 'instagram' ? (
              <InstagramFeed media={media} />
            ) : (
              <XFeed media={media} name={app.name} />
            )}
          </div>
          <nav className={tabsClass} style={{ color: 'var(--fg)' }}>
            {tabs[app.id]}
          </nav>
        </div>
      </div>
    </div>
  );
}
