'use client';

import type { KeyboardEvent, PointerEvent } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { css } from '@linaria/core';

import breakpoints from '@/theme/constants';
import fonts from '@/theme/fonts';
import { colors } from '@/theme/theme';
import { useDemo } from './state';

// The pixels of the image in the phones as points in the RGB cube, each drawn
// in its own colour. The same sample of pixels is used for every view, so
// switching views moves each point from where it was to where it goes.

const N = 6000;

type View = 'original' | 'inverted' | 'dimsum';

const VIEWS: { id: View; name: string }[] = [
  { id: 'original', name: 'Original' },
  { id: 'inverted', name: 'Inverted' },
  { id: 'dimsum', name: 'Midnight Dimsum' },
];

function sample(img: ImageData, idx: Uint32Array, invert: boolean) {
  const out = new Float32Array(idx.length * 3);
  for (let k = 0; k < idx.length; k++) {
    const i = (idx[k] ?? 0) * 4;
    for (let c = 0; c < 3; c++) {
      const v = img.data[i + c] ?? 0;
      out[k * 3 + c] = invert ? 255 - v : v;
    }
  }
  return out;
}

const hex = (h: string) => [1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16)) as [number, number, number];

const EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 4],
  [1, 3],
  [1, 5],
  [2, 3],
  [2, 6],
  [3, 7],
  [4, 5],
  [4, 6],
  [5, 7],
  [6, 7],
];
const CORNERS = Array.from({ length: 8 }, (_, i) => [i & 1 ? 255 : 0, i & 2 ? 255 : 0, i & 4 ? 255 : 0] as const);

const figureClass = css`
  margin: 0 0 32px;
  padding: 16px 16px 14px;
  border-radius: 16px;
  border: 1px solid ${colors.borderStrong};
  background:
    radial-gradient(90% 70% at 50% 40%, rgb(255 255 255 / 0.035), transparent 70%),
    ${colors.backgroundSecondary};

  canvas {
    display: block;
    width: 100%;
    aspect-ratio: 4 / 3;
    cursor: grab;
    touch-action: pan-y;
    border-radius: 10px;
  }

  canvas:active {
    cursor: grabbing;
  }

  canvas:focus-visible {
    outline: 2px solid ${colors.textAccent};
    outline-offset: 2px;
  }

  @media (max-width: ${breakpoints.mobile.width}px) {
    padding: 10px 8px;
  }
`;

const viewsClass = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  margin: 0 0 8px;
  border: 0;
  padding: 0;
  min-width: 0;

  button {
    font: inherit;
    font-size: ${fonts.fontSizeN2};
    padding: 6px 14px;
    border-radius: 99px;
    border: 1px solid ${colors.borderStrong};
    background: transparent;
    color: ${colors.textSecondary};
    cursor: pointer;
  }

  button[aria-pressed='true'] {
    background: ${colors.textAccent};
    border-color: ${colors.textAccent};
    color: ${colors.backgroundPrimary};
  }

  button:focus-visible {
    outline: 2px solid ${colors.textAccent};
    outline-offset: 2px;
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

const captionClass = css`
  margin: 12px 4px 0;
  font-size: ${fonts.fontSizeN2};
  line-height: 1.6;
  color: ${colors.textSecondary};

  b {
    color: ${colors.textAccent};
  }
`;

export function RgbCubeFigure() {
  const { source, result, app } = useDemo();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [view, setView] = useState<View>('dimsum');
  const camera = useRef({ yaw: -0.75, pitch: 0.42, drag: null as null | { x: number; y: number }, idle: 0 });
  const morph = useRef({ from: null as Float32Array | null, to: null as Float32Array | null, start: 0 });

  const clouds = useMemo(() => {
    if (!source) return null;
    const img = source.image;
    const n = img.width * img.height;
    // One point per colour (quantised to 4 levels per channel), at the first
    // pixel of that colour; its size counts how many pixels share it.
    const first = new Map<number, number>();
    const count = new Map<number, number>();
    const step = Math.max(1, Math.floor(n / 400_000));
    for (let p = 0; p < n; p += step) {
      const i = p * 4;
      const key = ((img.data[i] ?? 0) >> 2) * 4096 + ((img.data[i + 1] ?? 0) >> 2) * 64 + ((img.data[i + 2] ?? 0) >> 2);
      if (!first.has(key)) first.set(key, p);
      count.set(key, (count.get(key) ?? 0) + 1);
    }
    const keys = [...count.keys()].sort((a, b) => (count.get(b) ?? 0) - (count.get(a) ?? 0)).slice(0, N);
    const idx = Uint32Array.from(keys, (k) => first.get(k) ?? 0);
    const total = n / step;
    const weight = Float32Array.from(keys, (k) => (count.get(k) ?? 0) / total);
    const original = sample(img, idx, false);
    const dims = result && result.image.width === img.width && result.image.height === img.height;
    return {
      weight,
      points: keys.length,
      original,
      inverted: sample(img, idx, true),
      dimsum: dims ? sample(result.image, idx, false) : original,
    };
  }, [source, result]);

  const weightRef = useRef<Float32Array | null>(null);
  weightRef.current = clouds?.weight ?? null;

  // Start a morph from wherever the points are now to the selected view.
  useEffect(() => {
    if (!clouds) return;
    const m = morph.current;
    const target = clouds[view];
    const weightsChanged = m.to !== null && m.to.length !== target.length;
    if (m.to && m.from && !weightsChanged) {
      const t = Math.min(1, (performance.now() - m.start) / 900);
      const e = 1 - (1 - t) ** 3;
      const now = new Float32Array(target.length);
      for (let i = 0; i < now.length; i++) now[i] = (m.from[i] ?? 0) + ((m.to[i] ?? 0) - (m.from[i] ?? 0)) * e;
      m.from = now;
    } else {
      m.from = target;
    }
    m.to = target;
    m.start = performance.now();
  }, [clouds, view]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const g = canvas.getContext('2d');
    if (!g) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
    });
    io.observe(canvas);

    const bg = hex(app.bg);
    const text = hex(app.text);

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (!visible) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const cam = camera.current;
      if (!cam.drag && !reduced && now - cam.idle > 1500) cam.yaw += 0.0025;
      const [cy, sy, cp, sp] = [Math.cos(cam.yaw), Math.sin(cam.yaw), Math.cos(cam.pitch), Math.sin(cam.pitch)];
      const scale = Math.min(w, h) * 0.95;
      const project = (r: number, gg: number, b: number) => {
        // R to x, G up, B towards the viewer; centred on the cube.
        const x = r / 255 - 0.5;
        const y = gg / 255 - 0.5;
        const z = b / 255 - 0.5;
        const x1 = x * cy + z * sy;
        const z1 = -x * sy + z * cy;
        const y2 = y * cp - z1 * sp;
        const z2 = y * sp + z1 * cp;
        const k = 2.6 / (2.6 - z2);
        return [w / 2 + x1 * k * scale * 0.5, h / 2 - y2 * k * scale * 0.5, z2, k] as const;
      };

      g.clearRect(0, 0, w, h);
      g.lineWidth = dpr;

      // Cube edges, then the grey axis from black to white.
      g.strokeStyle = 'rgba(255,255,255,0.14)';
      for (const [a, b] of EDGES) {
        const p = project(...(CORNERS[a] as [number, number, number]));
        const q = project(...(CORNERS[b] as [number, number, number]));
        g.beginPath();
        g.moveTo(p[0], p[1]);
        g.lineTo(q[0], q[1]);
        g.stroke();
      }
      g.setLineDash([3 * dpr, 4 * dpr]);
      g.strokeStyle = 'rgba(255,255,255,0.3)';
      const k0 = project(0, 0, 0);
      const k1 = project(255, 255, 255);
      g.beginPath();
      g.moveTo(k0[0], k0[1]);
      g.lineTo(k1[0], k1[1]);
      g.stroke();
      g.setLineDash([]);

      const font = `italic ${13 * dpr}px 'STIX Two Math', 'Cambria Math', 'Times New Roman', serif`;
      g.font = font;
      for (const [label, c, at] of [
        ['R', '#ff6b6b', [255, 0, 0]],
        ['G', '#5ee07a', [0, 255, 0]],
        ['B', '#6ca8ff', [0, 0, 255]],
      ] as const) {
        const p = project(at[0], at[1], at[2]);
        g.strokeStyle = c;
        g.lineWidth = 2 * dpr;
        g.beginPath();
        g.moveTo(k0[0], k0[1]);
        g.lineTo(p[0], p[1]);
        g.stroke();
        g.fillStyle = c;
        g.fillText(label, p[0] + 6 * dpr, p[1] - 6 * dpr);
      }
      g.lineWidth = dpr;
      g.fillStyle = 'rgba(255,255,255,0.6)';
      g.fillText('black', k0[0] + 6 * dpr, k0[1] + 16 * dpr);
      g.fillText('white', k1[0] + 6 * dpr, k1[1] - 6 * dpr);

      // Points, back to front.
      const m = morph.current;
      if (m.from && m.to) {
        const t = reduced ? 1 : Math.min(1, (now - m.start) / 900);
        const e = 1 - (1 - t) ** 3;
        const count = m.to.length / 3;
        const wts = weightRef.current;
        const pts: [number, number, number, number, number, number, number, number][] = new Array(count);
        for (let i = 0; i < count; i++) {
          const r = (m.from[i * 3] ?? 0) + ((m.to[i * 3] ?? 0) - (m.from[i * 3] ?? 0)) * e;
          const gg = (m.from[i * 3 + 1] ?? 0) + ((m.to[i * 3 + 1] ?? 0) - (m.from[i * 3 + 1] ?? 0)) * e;
          const b = (m.from[i * 3 + 2] ?? 0) + ((m.to[i * 3 + 2] ?? 0) - (m.from[i * 3 + 2] ?? 0)) * e;
          const p = project(r, gg, b);
          pts[i] = [p[0], p[1], p[2], p[3], r, gg, b, wts?.[i] ?? 0];
        }
        pts.sort((a, b) => a[2] - b[2]);
        for (const [x, y, , k, r, gg, b, wt] of pts) {
          // Radius grows with the log of the share of pixels: 1 px of the
          // image is a speck, a white background is a disc.
          const rad = Math.min(16, 1.2 + 1.5 * Math.log2(1 + wt * 20000)) * dpr * k;
          g.fillStyle = `rgba(${r | 0},${gg | 0},${b | 0},0.92)`;
          g.beginPath();
          g.arc(x, y, rad, 0, Math.PI * 2);
          g.fill();
          if (r + gg + b < 120) {
            g.strokeStyle = 'rgba(255,255,255,0.22)';
            g.lineWidth = dpr;
            g.stroke();
          }
        }
      }

      // The page's two colours.
      for (const [label, c] of [
        ['page', bg],
        ['text', text],
      ] as const) {
        const p = project(...c);
        g.strokeStyle = 'rgba(255,255,255,0.9)';
        g.lineWidth = 1.5 * dpr;
        g.beginPath();
        g.arc(p[0], p[1], 6 * dpr, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.85)';
        g.font = `${11 * dpr}px ui-monospace, monospace`;
        g.fillText(label, p[0] + 9 * dpr, p[1] + 4 * dpr);
        g.font = font;
      }
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, [app.bg, app.text]);

  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    camera.current.drag = { x: e.clientX, y: e.clientY };
  };
  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const cam = camera.current;
    if (!cam.drag) return;
    cam.yaw += (e.clientX - cam.drag.x) * 0.008;
    cam.pitch = Math.max(-1.4, Math.min(1.4, cam.pitch + (e.clientY - cam.drag.y) * 0.008));
    cam.drag = { x: e.clientX, y: e.clientY };
  };
  const onUp = () => {
    camera.current.drag = null;
    camera.current.idle = performance.now();
  };
  const onKey = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const cam = camera.current;
    const step = 0.12;
    if (e.key === 'ArrowLeft') cam.yaw -= step;
    else if (e.key === 'ArrowRight') cam.yaw += step;
    else if (e.key === 'ArrowUp') cam.pitch = Math.max(-1.4, cam.pitch - step);
    else if (e.key === 'ArrowDown') cam.pitch = Math.min(1.4, cam.pitch + step);
    else return;
    e.preventDefault();
    cam.idle = performance.now();
  };

  return (
    <figure className={figureClass}>
      <fieldset className={viewsClass}>
        <legend className={hiddenClass}>Pixels to show</legend>
        {VIEWS.map((v) => (
          <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => setView(v.id)}>
            {v.name}
          </button>
        ))}
      </fieldset>
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="img"
        aria-label="The image's pixels as points in the RGB cube. Drag or use the arrow keys to rotate."
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
      />
      <figcaption className={captionClass}>
        <b>Figure 2.</b> The same image in the RGB cube: one dot per colour, drawn in that colour and sized by how many
        pixels have it; the dashed line is the grey axis from black to white, and the rings mark {app.name}’s page and
        text colours. Drag or use the arrow keys to rotate. Switch views to watch every pixel move: inverting sends the
        white to black, but also the dark ink to full white, and turns red into cyan; Midnight Dimsum moves the white to
        the page background, stops the ink at grey and keeps every hue.
      </figcaption>
    </figure>
  );
}
