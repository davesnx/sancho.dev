'use client';

import { useMemo } from 'react';

import { css } from '@linaria/core';

import breakpoints from '@/theme/constants';
import fonts from '@/theme/fonts';
import { colors } from '@/theme/theme';
import { useDemo } from './state';

// Lightness spectrum of the image in the phones: how many pixels sit at each
// CIE L* (0 black, 100 white), for the original, a plain inversion
// (255 - c per channel, what a naive invert filter does) and Midnight Dimsum.

const BINS = 101;
const MAX_SAMPLES = 250_000;

const LIN = Float64Array.from({ length: 256 }, (_, i) => {
  const c = i / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});

const lstar = (y: number) => 116 * (y > 216 / 24389 ? Math.cbrt(y) : ((24389 / 27) * y + 16) / 116) - 16;

const luminance = (r: number, g: number, b: number) =>
  0.2126 * (LIN[r] ?? 0) + 0.7152 * (LIN[g] ?? 0) + 0.0722 * (LIN[b] ?? 0);

type Spectrum = { density: number[]; meanY: number; p99: number };

function spectrum(img: ImageData, invert: boolean): Spectrum {
  const counts = new Float64Array(BINS);
  const d = img.data;
  const n = img.width * img.height;
  const step = Math.max(1, Math.floor(n / MAX_SAMPLES));
  let sumY = 0;
  let total = 0;
  for (let p = 0; p < n; p += step) {
    const i = p * 4;
    let r = d[i] ?? 0;
    let g = d[i + 1] ?? 0;
    let b = d[i + 2] ?? 0;
    if (invert) {
      r = 255 - r;
      g = 255 - g;
      b = 255 - b;
    }
    const y = luminance(r, g, b);
    sumY += y;
    total++;
    const bin = Math.max(0, Math.min(BINS - 1, Math.round(lstar(y))));
    counts[bin] = (counts[bin] ?? 0) + 1;
  }
  let acc = 0;
  let p99 = 100;
  for (let k = 0; k < BINS; k++) {
    acc += counts[k] ?? 0;
    if (acc >= 0.99 * total) {
      p99 = k;
      break;
    }
  }
  // Gaussian smoothing (sigma 1.2 L*) and a square-root scale, so small
  // populations such as text stay visible next to a large background.
  const kernel = [-3, -2, -1, 0, 1, 2, 3].map((x) => [x, Math.exp(-(x * x) / (2 * 1.2 * 1.2))] as const);
  const norm = kernel.reduce((s, [, w]) => s + w, 0);
  const density = Array.from({ length: BINS }, (_, k) => {
    let v = 0;
    for (const [x, w] of kernel) v += (counts[Math.max(0, Math.min(BINS - 1, k + x))] ?? 0) * w;
    return Math.sqrt(v / norm / total);
  });
  return { density, meanY: sumY / total, p99 };
}

const hex = (h: string) => [1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16)) as [number, number, number];

/** OKLab lightness with Ottosson's toe, as the algorithm uses for inversion. */
function toeL(h: string) {
  const [r, g, b] = hex(h).map((c) => LIN[c] ?? 0) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const [k1, k2] = [0.206, 0.03];
  const k3 = (1 + k1) / (1 + k2);
  return (k3 * L - k1 + Math.sqrt((k3 * L - k1) ** 2 + 4 * k2 * k3 * L)) / 2;
}

const W = 760;
const H = 360;
const M = { l: 64, r: 24, t: 28, b: 60 };
const X = (L: number) => M.l + (L / 100) * (W - M.l - M.r);

const SERIES = [
  { key: 'original', label: 'original', colour: '#a3a3a3', dash: '' },
  { key: 'inverted', label: 'inverted, 1 − c', colour: '#f2a65a', dash: '' },
  { key: 'dimsum', label: 'Midnight Dimsum', colour: '#6cc6ff', dash: '' },
] as const;

const figureClass = css`
  margin: 8px 0 32px;
  padding: 20px 20px 16px;
  border-radius: 16px;
  border: 1px solid ${colors.borderStrong};
  background:
    radial-gradient(120% 80% at 80% 0%, rgb(108 198 255 / 0.06), transparent 60%),
    ${colors.backgroundSecondary};

  svg {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }

  path[data-curve] {
    transition: d 700ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  @media (prefers-reduced-motion: reduce) {
    path[data-curve] {
      transition: none;
    }
  }

  @media (max-width: ${breakpoints.mobile.width}px) {
    padding: 12px 8px 12px;
  }
`;

const mathFont = `'STIX Two Math', 'Cambria Math', 'Latin Modern Math', 'Times New Roman', Georgia, serif`;

const legendClass = css`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px 16px;
  margin: 12px 8px 0;
  font-size: ${fonts.fontSizeN2};
  color: ${colors.textSecondary};
  font-variant-numeric: tabular-nums;

  i {
    display: inline-block;
    width: 22px;
    height: 0;
    margin-right: 8px;
    vertical-align: middle;
    border-top: 2px solid;
  }

  b {
    color: ${colors.textAccent};
    font-weight: 500;
  }

  var {
    font-family: ${mathFont};
    font-style: italic;
    font-size: 1.15em;
  }

  @media (max-width: ${breakpoints.mobile.width}px) {
    grid-template-columns: 1fr;
  }
`;

const captionClass = css`
  margin: 14px 8px 0;
  font-size: ${fonts.fontSizeN2};
  line-height: 1.6;
  color: ${colors.textSecondary};

  b {
    color: ${colors.textAccent};
  }
`;

const equationsClass = css`
  margin: 0 0 28px;
  padding: 0;
  list-style: none;
  counter-reset: eq;

  li {
    counter-increment: eq;
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: baseline;
    gap: 16px;
    padding: 14px 0;
    border-bottom: 1px solid ${colors.borderStrong};
  }

  li::after {
    content: '(' counter(eq) ')';
    color: ${colors.textSecondary};
    font-size: ${fonts.fontSizeN2};
  }

  .eq {
    font-family: ${mathFont};
    font-size: 1.2rem;
    color: ${colors.textAccent};
    overflow-x: auto;
  }

  .eq var {
    font-style: italic;
  }

  .eq sub {
    font-size: 0.7em;
  }

  small {
    display: block;
    margin-top: 6px;
    font-family: ${fonts.mono};
    font-size: ${fonts.fontSizeN2};
    color: ${colors.textSecondary};
  }

  small b {
    color: ${colors.textPrimary};
    font-weight: 500;
  }
`;

const f = (v: number, d = 2) => v.toFixed(d);

export function SpectrumFigure() {
  const { source, result, app } = useDemo();

  const data = useMemo(() => {
    if (!source) return null;
    return {
      original: spectrum(source.image, false),
      inverted: spectrum(source.image, true),
      dimsum: result ? spectrum(result.image, false) : spectrum(source.image, false),
    };
  }, [source, result]);

  const bgL = lstar(luminance(...hex(app.bg)));
  const textY = luminance(...hex(app.text));
  const textL = lstar(textY);
  const level = result?.info.level;
  const whiteL = level !== undefined ? lstar(LIN[Math.round(level * 255)] ?? 0) : null;

  const yMax = data ? Math.max(...SERIES.flatMap((s) => data[s.key].density.slice(1))) * 1.08 || 1 : 1;
  const Y = (v: number) => H - M.b - (Math.min(v, yMax) / yMax) * (H - M.t - M.b);
  const curve = (dens: number[]) => dens.map((v, k) => `${k ? 'L' : 'M'}${f(X(k), 1)} ${f(Y(v), 1)}`).join(' ');
  const area = (dens: number[]) => `${curve(dens)} L${X(100)} ${Y(0)} L${X(0)} ${Y(0)} Z`;

  const marker = (L: number, label: string, sub: string, row: number) => (
    <g key={sub}>
      <line
        x1={X(L)}
        x2={X(L)}
        y1={M.t}
        y2={H - M.b}
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeDasharray="2 4"
      />
      <text x={X(L) + 5} y={M.t + 14 + row * 18} fill="currentColor" fontSize="13" fontFamily={mathFont}>
        <tspan fontStyle="italic">{label}</tspan>
        <tspan fontSize="9" dy="3">
          {sub}
        </tspan>
      </text>
    </g>
  );

  return (
    <>
      <figure className={figureClass}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-labelledby="md-spectrum-caption"
          style={{ color: colors.textSecondary }}
        >
          <defs>
            <linearGradient id="md-inverted-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f2a65a" stopOpacity="0.28" />
              <stop offset="1" stopColor="#f2a65a" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="md-dimsum-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6cc6ff" stopOpacity="0.35" />
              <stop offset="1" stopColor="#6cc6ff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((L) => (
            <g key={L}>
              <line x1={X(L)} x2={X(L)} y1={M.t} y2={H - M.b} stroke="currentColor" strokeOpacity="0.08" />
              <text x={X(L)} y={H - M.b + 20} textAnchor="middle" fill="currentColor" fontSize="12">
                {L}
              </text>
            </g>
          ))}
          {[0.25, 0.5, 0.75, 1].map((t) => (
            <line
              key={t}
              x1={M.l}
              x2={W - M.r}
              y1={Y(t * yMax)}
              y2={Y(t * yMax)}
              stroke="currentColor"
              strokeOpacity="0.08"
            />
          ))}
          <line x1={M.l} x2={W - M.r} y1={H - M.b} y2={H - M.b} stroke="currentColor" strokeOpacity="0.5" />
          <line x1={M.l} x2={M.l} y1={M.t} y2={H - M.b} stroke="currentColor" strokeOpacity="0.5" />
          <text
            x={(M.l + W - M.r) / 2}
            y={H - 14}
            textAnchor="middle"
            fill="currentColor"
            fontSize="15"
            fontFamily={mathFont}
          >
            <tspan fontStyle="italic">L</tspan>* (CIE lightness)
          </text>
          <text
            transform={`translate(22 ${(M.t + H - M.b) / 2}) rotate(-90)`}
            textAnchor="middle"
            fill="currentColor"
            fontSize="15"
            fontFamily={mathFont}
          >
            √<tspan fontStyle="italic">p</tspan>(<tspan fontStyle="italic">L</tspan>*)
          </text>
          {data && (
            <>
              <path data-curve d={area(data.inverted.density)} fill="url(#md-inverted-area)" />
              <path data-curve d={area(data.dimsum.density)} fill="url(#md-dimsum-area)" />
              {SERIES.map((s) => (
                <path
                  key={s.key}
                  data-curve
                  d={curve(data[s.key].density)}
                  fill="none"
                  stroke={s.colour}
                  strokeWidth={s.key === 'original' ? 1.6 : 2.5}
                  strokeDasharray={s.dash || undefined}
                  strokeLinejoin="round"
                />
              ))}
            </>
          )}
          {marker(bgL, 'L', 'bg', 0)}
          {marker(textL, 'L', 'text', 1)}
          {whiteL !== null && marker(whiteL, 'L', 'w', 2)}
        </svg>
        <div className={legendClass}>
          {SERIES.map((s) => (
            <div key={s.key}>
              <i style={{ borderColor: s.colour, borderTopStyle: s.dash ? 'dashed' : 'solid' }} />
              {s.label}
              {data && (
                <div>
                  <var>Ȳ</var> = <b>{f(data[s.key].meanY / textY)}</b> <var>Y</var>
                  <sub>text</sub> · <var>L</var>*<sub>99</sub> = <b>{data[s.key].p99}</b>
                </div>
              )}
            </div>
          ))}
        </div>
        <figcaption id="md-spectrum-caption" className={captionClass}>
          <b>Figure 1.</b> Lightness spectrum of the chart screenshot at the top of the feed above, on {app.name}’s dark
          page: the share of pixels at each CIE <i>L</i>*, before (grey), after a plain inversion of every colour
          (amber) and after Midnight Dimsum (blue). Dotted lines mark the page background, the page text and the white
          level <i>w</i> the image was dimmed to. <i>Ȳ</i> is the mean luminance, as a multiple of the text’s. The
          curves follow the feed as it scrolls.
        </figcaption>
      </figure>

      <ol className={equationsClass}>
        <li>
          <div className="eq">
            <var>Y</var> = 0.2126 <var>R</var> + 0.7152 <var>G</var> + 0.0722 <var>B</var>
            <small>
              Luminance from linear-light sRGB. Every target is relative to the page: the image’s 99th-percentile{' '}
              <i>Y</i> at most the text’s, its mean at most 3× the page’s.
            </small>
          </div>
        </li>
        <li>
          <div className="eq">
            <var>L</var>′ = <var>L</var>
            <sub>bg</sub> + (1 − <var>L</var>)(<var>L</var>
            <sub>text</sub> − <var>L</var>
            <sub>bg</sub>)
            <small>
              Text zones, in OKLab lightness with Ottosson’s toe. Paper goes to the background, ink to the text. On{' '}
              {app.name}: <b>L_bg = {f(toeL(app.bg), 3)}</b>, <b>L_text = {f(toeL(app.text), 3)}</b>, text capped at{' '}
              <b>#999</b>.
            </small>
          </div>
        </li>
        <li>
          <div className="eq">
            <var>g</var> = <var>Y</var>(<var>w</var>) / <var>Y</var>
            <sub>99</sub>, <var>w</var>(<var>s</var>) = 0.6 − 0.2 · clamp((<var>s</var> − 0.3) / 0.6, 0, 1)
            <small>
              Photos: one gain per image, so its highlights land at the white level <i>w</i>, which falls as the share{' '}
              <i>s</i> of light pixels grows.
              {result?.info.lightShare !== undefined && result.info.level !== undefined && (
                <>
                  {' '}
                  Here <b>s = {f(result.info.lightShare)}</b>, <b>w = {f(result.info.level)}</b>
                  {result.info.gain !== undefined && (
                    <>
                      , <b>g = {f(result.info.gain)}</b>
                    </>
                  )}
                  .
                </>
              )}
            </small>
          </div>
        </li>
      </ol>
    </>
  );
}
