import { decode } from './engine';

// White screenshots drawn on a canvas: a post card with text, a link, a
// bar chart and a photo-like gradient, and an article page. Drawn here so
// the page ships no third-party images.

export function drawChart(): ImageData {
  const width = 720;
  const height = 560;
  const canvas = new OffscreenCanvas(width, height);
  const c = canvas.getContext('2d');
  if (!c) throw new Error('no 2D canvas');
  const font = (size: number, weight = 400) => `${weight} ${size}px system-ui, -apple-system, sans-serif`;

  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, width, height);

  c.fillStyle = '#1d9bf0';
  c.beginPath();
  c.arc(56, 56, 24, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#0f1419';
  c.font = font(20, 700);
  c.fillText('Night owl', 92, 50);
  c.fillStyle = '#536471';
  c.font = font(17);
  c.fillText('@nightowl · 2h', 92, 74);

  c.fillStyle = '#0f1419';
  c.font = font(22);
  c.fillText('Weekly screen time, by hour. Guess when', 32, 128);
  c.fillText('I stopped scrolling.', 32, 158);
  c.fillStyle = '#1d9bf0';
  c.fillText('example.com/screen-time', 248, 158);

  const bars = [12, 8, 5, 3, 2, 2, 4, 9, 14, 16, 15, 13, 12, 14, 17, 18, 16, 15, 17, 20, 24, 27, 25, 19];
  const x0 = 48;
  const y0 = 400;
  bars.forEach((v, i) => {
    c.fillStyle = i >= 20 ? '#f4212e' : '#1d9bf0';
    c.fillRect(x0 + i * 26 + 4, y0 - v * 7, 18, v * 7);
  });
  c.fillStyle = '#536471';
  c.font = font(14);
  ['0h', '6h', '12h', '18h'].forEach((t, k) => {
    c.fillText(t, x0 + k * 6 * 26 + 4, y0 + 22);
  });

  const g = c.createLinearGradient(0, 440, 0, 540);
  g.addColorStop(0, '#fbe3b8');
  g.addColorStop(1, '#f08a5d');
  c.fillStyle = g;
  c.fillRect(32, 440, 300, 100);
  c.fillStyle = '#fff7e0';
  c.beginPath();
  c.arc(250, 470, 18, 0, Math.PI * 2);
  c.fill();

  c.fillStyle = '#536471';
  c.font = font(16);
  c.fillText('12 replies  ·  48 reposts  ·  1.2K likes', 360, 500);

  return c.getImageData(0, 0, width, height);
}

function wrap(c: OffscreenCanvasRenderingContext2D, text: string, x: number, y: number, width: number, lh: number) {
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (c.measureText(next).width > width && line) {
      c.fillText(line, x, y);
      line = word;
      y += lh;
    } else {
      line = next;
    }
  }
  c.fillText(line, x, y);
  return y + lh;
}

/** A white article page: masthead, headline, body text, a link and a photo. */
export function drawArticle(): ImageData {
  const width = 720;
  const height = 820;
  const canvas = new OffscreenCanvas(width, height);
  const c = canvas.getContext('2d');
  if (!c) throw new Error('no 2D canvas');
  const serif = (size: number, weight = 400) => `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  const sans = (size: number, weight = 400) => `${weight} ${size}px system-ui, -apple-system, sans-serif`;

  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, width, height);

  c.fillStyle = '#111111';
  c.font = serif(30, 700);
  c.fillText('The Evening Ledger', 40, 62);
  c.fillRect(40, 84, width - 80, 2);

  c.font = serif(40, 700);
  let y = wrap(c, 'Why your phone is still the brightest thing in the room', 40, 150, width - 80, 48);
  c.fillStyle = '#6b6b6b';
  c.font = sans(18);
  c.fillText('By Mara Ruiz · 6 min read', 40, y + 6);

  const top = y + 36;
  const g = c.createLinearGradient(0, top, 0, top + 220);
  g.addColorStop(0, '#9cc9f0');
  g.addColorStop(0.6, '#e8eef4');
  g.addColorStop(1, '#c7b79a');
  c.fillStyle = g;
  c.fillRect(40, top, width - 80, 220);
  c.fillStyle = '#5d6b4a';
  c.beginPath();
  c.moveTo(40, top + 220);
  c.quadraticCurveTo(220, top + 120, 380, top + 190);
  c.quadraticCurveTo(540, top + 110, width - 40, top + 170);
  c.lineTo(width - 40, top + 220);
  c.fill();

  c.fillStyle = '#222222';
  c.font = serif(21);
  y = wrap(
    c,
    'Dark mode darkens the page, the menus and the text. It stops at the pictures. A screenshot of a white page arrives at full brightness, at one in the morning, in a room lit by nothing else.',
    40,
    top + 266,
    width - 80,
    32,
  );
  c.fillStyle = '#0a58ca';
  c.fillText('Read the study on night-time glare', 40, y + 8);
  c.fillRect(40, y + 13, c.measureText('Read the study on night-time glare').width, 2);

  return c.getImageData(0, 0, width, height);
}

function ctx2d(width: number, height: number) {
  const c = new OffscreenCanvas(width, height).getContext('2d');
  if (!c) throw new Error('no 2D canvas');
  return c;
}

const sansFont = (size: number, weight = 400) => `${weight} ${size}px system-ui, -apple-system, sans-serif`;
const monoFont = (size: number) => `${size}px ui-monospace, Menlo, Consolas, monospace`;

/** A light-theme code editor: tabs, line numbers, syntax colours. */
export function drawCode(): ImageData {
  const [w, h] = [720, 520];
  const c = ctx2d(w, h);
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#f3f3f3';
  c.fillRect(0, 0, w, 44);
  c.fillStyle = '#ffffff';
  c.fillRect(16, 8, 150, 36);
  c.fillStyle = '#333333';
  c.font = sansFont(15);
  c.fillText('dim.rs', 40, 32);
  c.fillStyle = '#888888';
  c.fillText('mask.rs', 196, 32);
  type Tok = [string, string];
  const K = '#af00db';
  const T = '#267f99';
  const S = '#a31515';
  const C = '#008000';
  const D = '#1f1f1f';
  const F = '#795e26';
  const N = '#098658';
  const lines: Tok[][] = [
    [['// Dim a photo so its highlights land at the white level.', C]],
    [
      ['pub fn ', K],
      ['gain', F],
      ['(p99: ', D],
      ['f64', T],
      [', light: ', D],
      ['f64', T],
      [') -> ', D],
      ['f64', T],
      [' {', D],
    ],
    [
      ['    let ', K],
      ['t = ((light - ', D],
      ['0.3', N],
      [') / ', D],
      ['0.6', N],
      [').clamp(', D],
      ['0.0', N],
      [', ', D],
      ['1.0', N],
      [');', D],
    ],
    [
      ['    let ', K],
      ['white = ', D],
      ['0.6', N],
      [' + (', D],
      ['0.4', N],
      [' - ', D],
      ['0.6', N],
      [') * t;', D],
    ],
    [
      ['    ', D],
      ['linear', F],
      ['(white) / p99', D],
    ],
    [['}', D]],
    [],
    [['#[test]', F]],
    [
      ['fn ', K],
      ['pale_photos_are_dimmed_hard', F],
      ['() {', D],
    ],
    [
      ['    assert!', F],
      ['(gain(', D],
      ['0.9', N],
      [', ', D],
      ['0.9', N],
      [') < gain(', D],
      ['0.9', N],
      [', ', D],
      ['0.3', N],
      ['), ', D],
      ['"pale"', S],
      [');', D],
    ],
    [['}', D]],
  ];
  c.font = monoFont(17);
  lines.forEach((toks, i) => {
    const y = 84 + i * 30;
    c.fillStyle = '#9a9a9a';
    c.fillText(String(i + 1).padStart(2, ' '), 18, y);
    let x = 64;
    for (const [text, colour] of toks) {
      c.fillStyle = colour;
      c.fillText(text, x, y);
      x += c.measureText(text).width;
    }
  });
  c.fillStyle = '#007acc';
  c.fillRect(0, h - 26, w, 26);
  c.fillStyle = '#ffffff';
  c.font = sansFont(13);
  c.fillText('main   Rust   Ln 4, Col 18', 14, h - 9);
  return c.getImageData(0, 0, w, h);
}

/** A light street map: land, a river, a park, streets, labels and a pin. */
export function drawMap(): ImageData {
  const [w, h] = [720, 540];
  const c = ctx2d(w, h);
  c.fillStyle = '#f2efe9';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#c8facc';
  c.fillRect(420, 60, 220, 150);
  c.fillStyle = '#aad3df';
  c.beginPath();
  c.moveTo(0, 360);
  c.bezierCurveTo(200, 300, 330, 450, 520, 380);
  c.bezierCurveTo(610, 350, 680, 400, 720, 380);
  c.lineTo(720, 440);
  c.bezierCurveTo(640, 460, 600, 420, 520, 440);
  c.bezierCurveTo(320, 510, 200, 360, 0, 420);
  c.fill();
  const road = (pts: [number, number][], width: number, fill = '#ffffff') => {
    for (const [lw, col] of [
      [width + 3, '#cfc8bd'],
      [width, fill],
    ] as const) {
      c.strokeStyle = col;
      c.lineWidth = lw;
      c.lineCap = 'round';
      c.beginPath();
      pts.forEach(([x, y], i) => {
        if (i) c.lineTo(x, y);
        else c.moveTo(x, y);
      });
      c.stroke();
    }
  };
  road(
    [
      [0, 120],
      [720, 160],
    ],
    14,
    '#fcd6a4',
  );
  road(
    [
      [160, 0],
      [210, 540],
    ],
    10,
  );
  road(
    [
      [380, 0],
      [350, 300],
      [380, 540],
    ],
    10,
  );
  road(
    [
      [0, 250],
      [720, 270],
    ],
    8,
  );
  road(
    [
      [560, 0],
      [600, 300],
    ],
    6,
  );
  c.fillStyle = '#444444';
  c.font = sansFont(16, 600);
  c.fillText('Night Owl Park', 466, 140);
  c.font = sansFont(14);
  c.fillStyle = '#555555';
  c.fillText('Lamplight Ave', 30, 110);
  c.fillStyle = '#4a7fa0';
  c.font = `italic ${sansFont(15)}`;
  c.fillText('River Dim', 250, 418);
  c.fillStyle = '#ea4335';
  c.beginPath();
  c.arc(300, 210, 18, Math.PI, 0);
  c.lineTo(300, 250);
  c.closePath();
  c.fill();
  c.fillStyle = '#a50e0e';
  c.beginPath();
  c.arc(300, 210, 7, 0, Math.PI * 2);
  c.fill();
  return c.getImageData(0, 0, w, h);
}

/** A light chat thread: grey and blue bubbles. */
export function drawChat(): ImageData {
  const [w, h] = [600, 640];
  const c = ctx2d(w, h);
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#f6f6f6';
  c.fillRect(0, 0, w, 70);
  c.fillStyle = '#111111';
  c.font = sansFont(19, 600);
  c.textAlign = 'center';
  c.fillText('Mum', w / 2, 44);
  c.fillStyle = '#8e8e93';
  c.font = sansFont(13);
  c.fillText('Today 00:58', w / 2, 104);
  c.textAlign = 'left';
  const bubble = (text: string[], mine: boolean, y: number) => {
    c.font = sansFont(18);
    const tw = Math.max(...text.map((t) => c.measureText(t).width));
    const bw = tw + 32;
    const bh = text.length * 26 + 18;
    const x = mine ? w - 24 - bw : 24;
    c.fillStyle = mine ? '#0b84ff' : '#e9e9eb';
    c.beginPath();
    c.roundRect(x, y, bw, bh, 20);
    c.fill();
    c.fillStyle = mine ? '#ffffff' : '#111111';
    text.forEach((t, i) => {
      c.fillText(t, x + 16, y + 32 + i * 26);
    });
    return y + bh + 12;
  };
  let y = 126;
  y = bubble(['Are you still up?'], false, y);
  y = bubble(['Yes, reading in bed', 'with the lights off'], true, y);
  y = bubble(['Your screen lights up', 'the whole hallway'], false, y);
  y = bubble(['It was a white screenshot.', 'Fixing that now'], true, y);
  bubble(['Go to sleep'], false, y);
  return c.getImageData(0, 0, w, h);
}

/** A ring diagram: flat coloured segments around white, with labels. */
export function drawDiagram(): ImageData {
  const [w, h] = [720, 480];
  const c = ctx2d(w, h);
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, w, h);
  const parts = [
    ['Feed', 0.46, '#4c6ef5'],
    ['Video', 0.24, '#f59f00'],
    ['Chat', 0.18, '#12b886'],
    ['Other', 0.12, '#adb5bd'],
  ] as const;
  const [cx, cy, r] = [230, 240, 170];
  let a = -Math.PI / 2;
  for (const [, share, colour] of parts) {
    c.fillStyle = colour;
    c.beginPath();
    c.arc(cx, cy, r, a, a + share * Math.PI * 2);
    c.arc(cx, cy, r - 60, a + share * Math.PI * 2, a, true);
    c.fill();
    a += share * Math.PI * 2;
  }
  c.fillStyle = '#212529';
  c.textAlign = 'center';
  c.font = sansFont(44, 700);
  c.fillText('3h 12m', cx, cy + 8);
  c.font = sansFont(16);
  c.fillStyle = '#6c757d';
  c.fillText('after midnight', cx, cy + 36);
  c.textAlign = 'left';
  parts.forEach(([name, share, colour], i) => {
    const y = 150 + i * 52;
    c.fillStyle = colour;
    c.beginPath();
    c.roundRect(470, y - 18, 22, 22, 5);
    c.fill();
    c.fillStyle = '#212529';
    c.font = sansFont(20, 600);
    c.fillText(name, 506, y);
    c.fillStyle = '#6c757d';
    c.font = sansFont(18);
    c.fillText(`${Math.round(share * 100)} %`, 610, y);
  });
  return c.getImageData(0, 0, w, h);
}

/** A bright snowy landscape, textured like a photo: no page, all photo. */
export function drawSnow(): ImageData {
  const [w, h] = [720, 480];
  const c = ctx2d(w, h);
  const sky = c.createLinearGradient(0, 0, 0, 260);
  sky.addColorStop(0, '#b9d7f0');
  sky.addColorStop(1, '#f4f8fb');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  const sun = c.createRadialGradient(560, 80, 10, 560, 80, 140);
  sun.addColorStop(0, 'rgba(255,255,250,1)');
  sun.addColorStop(1, 'rgba(255,255,250,0)');
  c.fillStyle = sun;
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#d9e2ea';
  c.beginPath();
  c.moveTo(0, 280);
  c.lineTo(140, 150);
  c.lineTo(250, 240);
  c.lineTo(390, 110);
  c.lineTo(560, 260);
  c.lineTo(720, 190);
  c.lineTo(720, 300);
  c.lineTo(0, 300);
  c.fill();
  c.fillStyle = '#f7f9fb';
  c.fillRect(0, 290, w, h - 290);
  for (const [x, s] of [
    [70, 1],
    [120, 0.7],
    [470, 1.2],
    [530, 0.8],
    [640, 1],
  ] as const) {
    c.fillStyle = '#23402f';
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      c.moveTo(x, 300 - 110 * s + k * 30 * s);
      c.lineTo(x - (30 + k * 12) * s, 330 - 60 * s + k * 30 * s);
      c.lineTo(x + (30 + k * 12) * s, 330 - 60 * s + k * 30 * s);
      c.fill();
    }
  }
  const img = c.getImageData(0, 0, w, h);
  let seed = 7;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const n = ((seed >>> 16) % 13) - 6;
    img.data[i] = Math.max(0, Math.min(255, (img.data[i] ?? 0) + n));
    img.data[i + 1] = Math.max(0, Math.min(255, (img.data[i + 1] ?? 0) + n));
    img.data[i + 2] = Math.max(0, Math.min(255, (img.data[i + 2] ?? 0) + n));
  }
  return img;
}

/**
 * A four-panel rage-style comic with an original character: walking to bed in
 * the dark, hitting the edge of the table, and the scream. Thick black line
 * art on white panels, lettering, a yellow impact burst and one big red face.
 */
export function drawRage(): ImageData {
  const [w, h] = [640, 640];
  const c = ctx2d(w, h);
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, w, h);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const size = 300;
  const ink = '#111111';

  const caption = (x: number, y: number, a: string, b = '') => {
    c.fillStyle = ink;
    c.font = sansFont(21, 700);
    c.fillText(a, x + 14, y + 32);
    if (b) c.fillText(b, x + 14, y + 58);
  };

  /** Round-headed figure; `eyes` is 'dot' or 'wide'. Feet at (fx, fy). */
  const figure = (fx: number, fy: number, eyes: 'dot' | 'wide', stride: number) => {
    c.strokeStyle = ink;
    c.lineWidth = 5;
    const hy = fy - 150;
    c.beginPath();
    c.arc(fx, hy, 30, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = ink;
    for (const dx of [-10, 10]) {
      c.beginPath();
      if (eyes === 'dot') c.arc(fx + dx, hy - 4, 3.5, 0, Math.PI * 2);
      else c.arc(fx + dx, hy - 4, 7, 0, Math.PI * 2);
      if (eyes === 'dot') c.fill();
      else c.stroke();
    }
    c.beginPath();
    c.moveTo(fx, hy + 30);
    c.lineTo(fx, fy - 60);
    c.moveTo(fx, fy - 60);
    c.lineTo(fx - stride, fy);
    c.moveTo(fx, fy - 60);
    c.lineTo(fx + stride, fy);
    c.moveTo(fx, hy + 50);
    c.lineTo(fx - 26, hy + 85);
    c.moveTo(fx, hy + 50);
    c.lineTo(fx + 26, hy + 85);
    c.stroke();
  };

  /** A table seen from the side, its near corner at (tx, ty). */
  const table = (tx: number, ty: number) => {
    c.fillStyle = '#8a5a35';
    c.strokeStyle = ink;
    c.lineWidth = 4;
    c.beginPath();
    c.rect(tx, ty, 150, 16);
    c.fill();
    c.stroke();
    c.beginPath();
    c.rect(tx + 8, ty + 16, 12, 70);
    c.rect(tx + 130, ty + 16, 12, 70);
    c.fill();
    c.stroke();
  };

  const panel = (x: number, y: number) => {
    c.strokeStyle = ink;
    c.lineWidth = 4;
    c.strokeRect(x, y, size, size);
  };

  // 1. Walking to bed.
  panel(12, 12);
  caption(12, 12, 'Me, 1 am,', 'lights off');
  figure(110, 290, 'dot', 22);
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(60, 230);
  c.lineTo(40, 230);
  c.moveTo(64, 250);
  c.lineTo(36, 250);
  c.stroke();

  // 2. The table, in the way.
  panel(328, 12);
  caption(328, 12, 'Shortcut', 'through the room');
  table(470, 200);
  figure(410, 290, 'dot', 22);

  // 3. The edge of the table.
  panel(12, 328);
  table(132, 520);
  figure(110, 606, 'wide', 12);
  c.fillStyle = '#ffd43b';
  c.strokeStyle = ink;
  c.lineWidth = 3;
  c.beginPath();
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    const r = k % 2 ? 26 : 56;
    const px = 136 + Math.cos(a) * r;
    const py = 524 + Math.sin(a) * r;
    if (k) c.lineTo(px, py);
    else c.moveTo(px, py);
  }
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = ink;
  c.font = sansFont(30, 900);
  c.fillText('*BONK*', 170, 400);

  // 4. The scream: a huge red face, eyes squeezed shut, mouth wide open.
  panel(328, 328);
  const cx = 328 + size / 2;
  const top = 328;
  c.fillStyle = '#e8322b';
  c.strokeStyle = ink;
  c.lineWidth = 6;
  c.beginPath();
  c.ellipse(cx, top + 120, 112, 96, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.lineWidth = 7;
  for (const sgn of [-1, 1]) {
    c.beginPath();
    c.moveTo(cx + sgn * 64, top + 82);
    c.lineTo(cx + sgn * 26, top + 100);
    c.lineTo(cx + sgn * 64, top + 116);
    c.stroke();
  }
  c.fillStyle = '#5a0d0a';
  c.beginPath();
  c.ellipse(cx, top + 165, 46, 32, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.lineWidth = 4;
  for (const dx of [-138, -128, 128, 138]) {
    c.beginPath();
    c.moveTo(cx + dx, top + 90);
    c.lineTo(cx + dx * 1.04, top + 170);
    c.stroke();
  }
  c.fillStyle = ink;
  c.textAlign = 'center';
  let fs = 44;
  c.font = sansFont(fs, 900);
  while (c.measureText('FFFUUUUUUU!!!').width > size - 24 && fs > 20) {
    fs -= 2;
    c.font = sansFont(fs, 900);
  }
  c.fillText('FFFUUUUUUU!!!', cx, top + 272);
  c.textAlign = 'left';

  return c.getImageData(0, 0, w, h);
}

/** A real photo served with the page (CC0, see public/midnight-dimsum/samples/LICENSES.md). */
async function photo(path: string): Promise<ImageData> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return decode(await res.blob());
}

const now = (draw: () => ImageData) => () => Promise.resolve(draw());

export type Sample = { id: string; name: string; load: () => Promise<ImageData> };

export const SAMPLES: readonly Sample[] = [
  { id: 'chart', name: 'Chart', load: now(drawChart) },
  { id: 'article', name: 'Article', load: now(drawArticle) },
  { id: 'code', name: 'Code', load: now(drawCode) },
  { id: 'map', name: 'Map', load: now(drawMap) },
  { id: 'chat', name: 'Chat', load: now(drawChat) },
  { id: 'diagram', name: 'Diagram', load: now(drawDiagram) },
  { id: 'snow', name: 'Snowy photo', load: now(drawSnow) },
  { id: 'rage', name: 'FUUU comic', load: now(drawRage) },
  { id: 'landscape', name: 'Landscape', load: () => photo('/midnight-dimsum/samples/moraine-lake.jpg') },
];
