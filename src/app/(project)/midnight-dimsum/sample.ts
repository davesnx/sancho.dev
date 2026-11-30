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
