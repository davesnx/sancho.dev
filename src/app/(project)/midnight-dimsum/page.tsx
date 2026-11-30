import { css } from '@linaria/core';

import { buildMetadata } from '@/site';
import breakpoints from '@/theme/constants';
import fonts from '@/theme/fonts';
import { colors } from '@/theme/theme';
import { CopyButton } from './copy-button';
import { Demo } from './demo';
import { RgbCubeFigure } from './rgb-cube';
import { SpectrumFigure } from './spectrum';
import { DemoProvider } from './state';

export const metadata = buildMetadata({
  title: 'Midnight Dimsum: dimming bright images on dark pages',
  description:
    'Midnight Dimsum inverts the text zones of a bright image into the page’s colours and dims the rest, so a white screenshot stops lighting up a dark feed.',
  path: '/midnight-dimsum',
});

const titleBlockClass = css`
  text-align: center;
  padding: 40px 0 0;
`;

const titleClass = css`
  font-size: ${fonts.fontSize4};
  line-height: 1.15;
  font-weight: 700;
  margin: 0 0 14px;
  color: ${colors.textAccent};
  text-wrap: balance;
`;

const bylineClass = css`
  margin: 0;
  color: ${colors.textProse};
  font-size: ${fonts.fontSizeN1};
  line-height: 1.7;
`;

const authorClass = css`
  color: ${colors.textAccent};
`;

const linksClass = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin: 20px 0 36px;
`;

const pillClass = css`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 16px;
  border-radius: 999px;
  font-size: ${fonts.fontSizeN1};
  text-decoration: none;
  background: ${colors.textAccent};
  color: ${colors.backgroundPrimary};
  border: 1px solid ${colors.textAccent};

  &:hover {
    opacity: 0.85;
  }

  @media (max-width: ${breakpoints.mobile.width}px) {
    padding: 5px 12px;
    font-size: ${fonts.fontSizeN2};
  }

  &[aria-disabled='true'] {
    background: transparent;
    color: ${colors.textSecondary};
    border-color: ${colors.borderStrong};
    pointer-events: none;
  }
`;

const sectionClass = css`
  margin-top: 56px;

  h2 {
    font-size: ${fonts.fontSize3};
    color: ${colors.textAccent};
    margin: 0 0 16px;
  }

  h3 {
    font-size: ${fonts.fontSize1};
    color: ${colors.textAccent};
    margin: 28px 0 8px;
  }

  p,
  li {
    color: ${colors.textProse};
    line-height: 1.7;
  }

  p {
    margin: 0 0 14px;
  }

  ul,
  ol {
    padding-left: 1.25em;
    margin: 0 0 14px;
  }

  li + li {
    margin-top: 8px;
  }

  a {
    color: ${colors.textAccent};
  }

  strong {
    color: ${colors.textAccent};
  }
`;

const abstractClass = css`
  text-align: justify;
  hyphens: auto;

  @media (max-width: ${breakpoints.mobile.width}px) {
    text-align: left;
  }
`;

const proseClass = css`
  max-width: 720px;
  margin: 0 auto;
`;

const benchClass = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px 32px;
  margin: 24px auto 0;
  max-width: 720px;
  padding: 24px 28px;
  border-radius: 20px;
  background: ${colors.backgroundSecondary};
  border: 1px solid ${colors.borderStrong};

  h2 {
    margin: 0 0 6px;
    font-size: ${fonts.fontSize2};
    color: ${colors.textAccent};
  }

  p {
    margin: 0;
    max-width: 48ch;
    color: ${colors.textProse};
    line-height: 1.6;
    font-size: ${fonts.fontSizeN1};
  }
`;

const bibClass = css`
  position: relative;

  pre {
    margin: 0;
    padding: 16px;
    border-radius: 8px;
    border: 1px solid ${colors.borderStrong};
    background: ${colors.backgroundSecondary};
    color: ${colors.textPrimary};
    font-size: ${fonts.fontSizeN2};
    line-height: 1.6;
    overflow-x: auto;
  }
`;

const copyClass = css`
  position: absolute;
  top: 10px;
  right: 10px;
  font: inherit;
  font-size: ${fonts.fontSizeN2};
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid ${colors.borderStrong};
  background: ${colors.backgroundPrimary};
  color: ${colors.textAccent};
  cursor: pointer;
`;

const bibtex = `@misc{sancho2026midnightdimsum,
  title        = {Midnight Dimsum: Dimming Bright Images on Dark Pages},
  author       = {Sancho, David},
  year         = {2026},
  note         = {Version 0.1.0},
  howpublished = {\\url{https://sancho.dev/midnight-dimsum}}
}`;

export default function MidnightDimsumPage() {
  return (
    <DemoProvider>
      <article>
        <header className={titleBlockClass}>
          <h1 className={titleClass}>Midnight Dimsum: dimming bright images on dark pages</h1>
          <p className={bylineClass}>
            <span className={authorClass}>David Sancho</span> · sancho.dev · November 2026 · version 0.1.0
          </p>
          <nav className={linksClass} aria-label="Project links">
            <a href="#try" className={pillClass}>
              Try your image
            </a>
            <a href="#bench" className={pillClass}>
              Bench
            </a>
            <span className={pillClass} aria-disabled="true">
              Code (soon)
            </span>
            <span className={pillClass} aria-disabled="true">
              Blog post (soon)
            </span>
            <a href="#citation" className={pillClass}>
              BibTeX
            </a>
          </nav>
        </header>

        <Demo />

        <section id="bench" className={benchClass} aria-labelledby="bench-title">
          <div>
            <h2 id="bench-title">The bench</h2>
            <p>
              Where Midnight Dimsum is tuned: 204 real feed images, every transform side by side, a night-mode feed and
              the metrics behind each version. It opens with the code.
            </p>
          </div>
          <span className={pillClass} aria-disabled="true">
            Open the bench (soon)
          </span>
        </section>

        <div className={proseClass}>
          <section className={sectionClass} aria-labelledby="abstract">
            <h2 id="abstract">Abstract</h2>
            <p className={abstractClass}>
              Dark themes stop at the images. A screenshot of a white web page, a chart or a meme is often the brightest
              thing in a dark feed: on a corpus of 192 images from Reddit and Hacker News, shown on X’s lights-out page,
              the median image has 3.8 times the mean brightness of the page around it, and one in ten 11 times or more.
              Dimming every image by the same amount leaves white screenshots as grey slabs, and inverting them turns
              photos into negatives. Midnight Dimsum treats the two kinds of content in an image separately. It finds
              the text zones, a flat light page touching the image border and the ink on it, and inverts them into the
              page’s own background and text colours. Everything else is dimmed by one gain per image, so that its
              highlights land at the page’s white level. On the same corpus the median image ends up at 0.4 times the
              page’s mean brightness, and nine in ten at 1.4 times or less. It runs in a browser worker, as a 122 KB
              WebAssembly module with no dependencies.
            </p>
          </section>

          <section className={sectionClass} aria-labelledby="method">
            <h2 id="method">Solution</h2>
            <p>
              Every step is relative to the page the image sits on, because the eye is adapted to that page. The page is
              two colours: its background and its text.
            </p>
            <SpectrumFigure />
            <RgbCubeFigure />
            <h3>1. Find the text zones</h3>
            <p>
              A text zone is the flat, light, near-neutral region connected to the image border, plus the ink it
              carries. It counts only when most of it sits at one lightness and it holds dark ink, so snow, clouds and
              blown-out sky, which are light and touch the border too, stay photos. White enclosed by a flat graphic,
              like the inside of a ring diagram, is page as well, as long as it is one area covering at least 1 % of the
              image; white letters on a cartoon stay with the cartoon. Flat one-colour marks on the page, such as chart
              bars, badges and avatar discs, count as ink whatever their size, so bars of one colour come out in one
              colour.
            </p>
            <h3>2. Invert them into the page’s range</h3>
            <p>
              The light background becomes the page’s background, and neutral ink becomes light grey, capped at #999
              (white under CSS <code>brightness(.6)</code>) rather than full white. The inversion works on OKLab
              lightness with Ottosson’s toe, so mid-tones keep their place, and it keeps hue. Coloured pixels such as
              links, highlights and red marks keep their own lightness instead of turning darker and muddier, and none
              of their channels may exceed the text’s level. That last rule comes from the iOS red filter: only the red
              channel reaches the eye, and a vivid red dot was 3.4 times as bright as the text through it.
            </p>
            <h3>3. Dim everything else</h3>
            <p>
              Photos inside the page, and whole images without one, get one gain per image in linear light. The gain
              maps the image’s 99th-percentile luminance to a white level that falls from <code>brightness(.6)</code> to{' '}
              <code>brightness(.4)</code> as the share of light pixels goes from 30 % to 90 %, so a pale photo with no
              pure white is dimmed hard too. A soft shoulder then caps the brightest channel at the same level, which
              changes 2.4 % of the pixels in the median photo.
            </p>
            <h3>4. Join the two</h3>
            <p>
              Within 2 px of a boundary between page and photo, each pixel takes whichever treatment is darker, so no
              light seam shows where an inverted page meets a dimmed photo.
            </p>
          </section>

          <section className={sectionClass} aria-labelledby="prior-work">
            <h2 id="prior-work">Prior work</h2>
            <ul>
              <li>
                <a href="https://source.chromium.org/chromium/chromium/src/+/main:third_party/blink/renderer/platform/graphics/dark_mode_image_classifier.cc">
                  Chromium Auto Dark Mode
                </a>{' '}
                classifies images up to 64×64 CSS px with a decision tree and a small network, and inverts HSL lightness
                in linear light. Larger images are never touched.
              </li>
              <li>
                <a href="https://cs.android.com/android/platform/superproject/main/+/main:frameworks/base/libs/hwui/CanvasTransform.cpp">
                  Android Force Dark
                </a>{' '}
                inverts a bitmap only when its palette is light and nearly monochrome. Photos are never processed.
              </li>
              <li>
                <a href="https://github.com/darkreader/darkreader/blob/main/src/inject/dynamic-theme/image.ts">
                  Dark Reader
                </a>{' '}
                looks at CSS background images only, and inverts or hides the light ones. Its dynamic mode leaves{' '}
                <code>&lt;img&gt;</code> elements alone.
              </li>
              <li>
                <a href="https://developer.apple.com/documentation/uikit/uiview/accessibilityignoresinvertcolors">
                  Apple Smart Invert
                </a>{' '}
                skips images and video by element type, without looking at their content.
              </li>
            </ul>
          </section>

          <section className={sectionClass} aria-labelledby="citation">
            <h2 id="citation">Citation</h2>
            <div className={bibClass}>
              <pre>
                <code>{bibtex}</code>
              </pre>
              <CopyButton text={bibtex} className={copyClass} />
            </div>
          </section>
        </div>
      </article>
    </DemoProvider>
  );
}
