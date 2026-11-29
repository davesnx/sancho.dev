// A white screenshot drawn on a canvas: a post card with text, a link, a
// bar chart and a photo-like gradient. Drawn here so the page ships no
// third-party images.

export function drawSample(): ImageData {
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
