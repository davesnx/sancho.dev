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

/** Grain like a photo's, from a seeded generator so every run is identical. */
function grain(img: ImageData, amount: number, seed0: number) {
  let seed = seed0;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const n = ((seed >>> 16) % (2 * amount + 1)) - amount;
    for (let c = 0; c < 3; c++) img.data[i + c] = Math.max(0, Math.min(255, (img.data[i + c] ?? 0) + n));
  }
  return img;
}

/**
 * A four-panel rage-style comic with an original character: thick black line
 * art on white panels, lettering, and one big red face in the last panel.
 */
export function drawRage(): ImageData {
  const [w, h] = [640, 640];
  const c = ctx2d(w, h);
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, w, h);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const panels: [number, number][] = [
    [12, 12],
    [328, 12],
    [12, 328],
    [328, 328],
  ];
  const size = 300;
  const lines = ['Me: 1 am,', 'dark mode on', 'Scrolling...', 'so calm', 'Someone posts', 'a white page', '', ''];
  panels.forEach(([x, y], k) => {
    c.strokeStyle = '#111111';
    c.lineWidth = 4;
    c.strokeRect(x, y, size, size);
    c.fillStyle = '#111111';
    c.font = sansFont(22, 700);
    if (lines[k * 2]) c.fillText(lines[k * 2] ?? '', x + 16, y + 34);
    if (lines[k * 2 + 1]) c.fillText(lines[k * 2 + 1] ?? '', x + 16, y + 62);
    const cx = x + size / 2;
    const cy = y + 190;
    if (k < 3) {
      // Calm round head, dot eyes, a line mouth; a phone in panels 2 and 3.
      c.lineWidth = 5;
      c.beginPath();
      c.arc(cx, cy, 70, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = '#111111';
      for (const dx of [-24, 24]) {
        c.beginPath();
        c.arc(cx + dx, cy - 12, 6, 0, Math.PI * 2);
        c.fill();
      }
      c.beginPath();
      if (k === 2) c.arc(cx, cy + 34, 12, 0, Math.PI * 2);
      else c.arc(cx, cy + 18, 26, 0.15 * Math.PI, 0.85 * Math.PI);
      c.stroke();
      if (k > 0) {
        c.fillStyle = k === 2 ? '#ffffff' : '#222222';
        c.lineWidth = 4;
        c.beginPath();
        c.roundRect(cx + 62, cy + 10, 44, 76, 8);
        c.fill();
        c.stroke();
      }
    } else {
      // The last panel: a huge red face, shaking, eyes shut, mouth open.
      c.fillStyle = '#e8322b';
      c.strokeStyle = '#111111';
      c.lineWidth = 6;
      c.beginPath();
      c.ellipse(cx, y + 135, 118, 102, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.lineWidth = 7;
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(cx + s * 66, y + 95);
        c.lineTo(cx + s * 28, y + 113);
        c.moveTo(cx + s * 66, y + 130);
        c.lineTo(cx + s * 28, y + 113);
        c.stroke();
      }
      c.fillStyle = '#5a0d0a';
      c.beginPath();
      c.ellipse(cx, y + 180, 48, 30, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.lineWidth = 4;
      for (const dx of [-150, -140, 140, 150]) {
        c.beginPath();
        c.moveTo(cx + dx, y + 110);
        c.lineTo(cx + dx * 1.04, y + 190);
        c.stroke();
      }
      c.fillStyle = '#111111';
      c.font = sansFont(38, 900);
      c.textAlign = 'center';
      c.fillText('MY EYES!!!', cx, y + 284);
      c.textAlign = 'left';
    }
  });
  return c.getImageData(0, 0, w, h);
}

/** An ordinary photo: lake, mountains and a sunset sky, mid-tones with grain. */
export function drawLandscape(): ImageData {
  const [w, h] = [720, 480];
  const c = ctx2d(w, h);
  const sky = c.createLinearGradient(0, 0, 0, 280);
  sky.addColorStop(0, '#3b5a8c');
  sky.addColorStop(0.55, '#c9798a');
  sky.addColorStop(1, '#f3b27a');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, 290);
  const sun = c.createRadialGradient(470, 250, 6, 470, 250, 120);
  sun.addColorStop(0, 'rgba(255,226,170,0.95)');
  sun.addColorStop(1, 'rgba(255,226,170,0)');
  c.fillStyle = sun;
  c.fillRect(0, 0, w, 290);
  const ridge = (colour: string, base: number, amp: number, freq: number, phase: number) => {
    c.fillStyle = colour;
    c.beginPath();
    c.moveTo(0, 290);
    for (let x = 0; x <= w; x += 8) {
      const y = base - amp * (0.6 * Math.sin(x * freq + phase) + 0.4 * Math.sin(x * freq * 2.7 + phase * 1.3));
      c.lineTo(x, y);
    }
    c.lineTo(w, 290);
    c.fill();
  };
  ridge('#6b5f86', 200, 60, 0.011, 0.4);
  ridge('#46506e', 235, 45, 0.017, 2.1);
  ridge('#24344a', 265, 30, 0.025, 4.0);
  const lake = c.createLinearGradient(0, 290, 0, h);
  lake.addColorStop(0, '#d58f7e');
  lake.addColorStop(0.4, '#5d6f93');
  lake.addColorStop(1, '#243250');
  c.fillStyle = lake;
  c.fillRect(0, 290, w, h - 290);
  c.fillStyle = 'rgba(255,214,160,0.55)';
  for (let k = 0; k < 18; k++) c.fillRect(430 + ((k * 37) % 80), 300 + k * 9, 30 + ((k * 13) % 40), 2);
  c.fillStyle = '#1a2a1e';
  c.beginPath();
  c.moveTo(0, 480);
  c.lineTo(0, 360);
  c.quadraticCurveTo(120, 330, 230, 380);
  c.quadraticCurveTo(300, 420, 300, 480);
  c.fill();
  for (const [x, s] of [
    [40, 1.2],
    [90, 0.9],
    [150, 1.1],
  ] as const) {
    c.beginPath();
    c.moveTo(x, 360 - 120 * s);
    c.lineTo(x - 26 * s, 380);
    c.lineTo(x + 26 * s, 380);
    c.fill();
  }
  return grain(c.getImageData(0, 0, w, h), 7, 21);
}

export const SAMPLES = [
  { id: 'chart', name: 'Chart', draw: drawChart },
  { id: 'article', name: 'Article', draw: drawArticle },
  { id: 'code', name: 'Code', draw: drawCode },
  { id: 'map', name: 'Map', draw: drawMap },
  { id: 'chat', name: 'Chat', draw: drawChat },
  { id: 'diagram', name: 'Diagram', draw: drawDiagram },
  { id: 'snow', name: 'Snowy photo', draw: drawSnow },
  { id: 'rage', name: 'Rage comic', draw: drawRage },
  { id: 'landscape', name: 'Landscape', draw: drawLandscape },
] as const;
