export const W = 1400,
  H = 788;
const images = new Map();
export function loadSlide(url) {
  if (!images.has(url)) {
    const image = new Image();
    const ready = new Promise((resolve, reject) => {
      image.onload = () => resolve(image);
      image.onerror = () => {
        images.delete(url);
        reject(Error('Slide image unavailable'));
      };
    });
    image.src = url;
    images.set(url, ready);
    if (images.size > 16) images.delete(images.keys().next().value);
  }
  return images.get(url);
}
function label(c, text, x, y, size = 30) {
  c.fillStyle = '#1c403d';
  c.font = size + 'px Georgia';
  c.fillText(text, x, y);
}
export function background(c, mode, r, img) {
  c.fillStyle = '#fffef8';
  c.fillRect(0, 0, W, H);
  if (mode === 'Notes' && img) c.drawImage(img, 0, 0, W, H);
  if (mode === 'Graph') {
    const {
        a,
        h,
        k
      } = r.graph,
      ox = W / 2,
      oy = H / 2,
      u = 52;
    c.save();
    for (let i = -14; i <= 14; i++) {
      c.strokeStyle = i === 0 ? '#748982' : '#dde4da';
      c.lineWidth = i === 0 ? 3 : 1;
      c.beginPath();
      c.moveTo(ox + i * u, 0);
      c.lineTo(ox + i * u, H);
      c.moveTo(0, oy + i * u);
      c.lineTo(W, oy + i * u);
      c.stroke();
      if (i && i % 2 === 0) {
        label(c, String(i), ox + i * u + 3, oy + 24, 18);
        label(c, String(i), ox + 5, oy - i * u - 4, 18);
      }
    }
    c.strokeStyle = '#0d756b';
    c.lineWidth = 5;
    c.beginPath();
    for (let px = 0; px <= W; px += 2) {
      const x = (px - ox) / u,
        y = oy - (a * (x - h) ** 2 + k) * u;
      if (px) c.lineTo(px, y);else c.moveTo(px, y);
    }
    c.stroke();
    c.fillStyle = '#c95334';
    c.beginPath();
    c.arc(ox + h * u, oy - k * u, 9, 0, 2 * Math.PI);
    c.fill();
    label(c, 'Vertex (' + h + ', ' + k + ')', ox + h * u + 14, oy - k * u - 12, 24);
    label(c, 'y = ' + a + '(x ' + (h < 0 ? '+' : '−') + ' ' + Math.abs(h) + ')² ' + (k < 0 ? '−' : '+') + ' ' + Math.abs(k), 30, 50);
    c.restore();
  }
  if (mode === 'Area model') {
    const step = r.step,
      x = 280,
      y = 155,
      s = 340,
      b = 110;
    label(c, 'Completing the square', 65, 75, 46);
    function tile(x, y, w, h, color, t) {
      c.fillStyle = color;
      c.fillRect(x, y, w - 3, h - 3);
      label(c, t, x + w / 2 - 18, y + h / 2 + 8);
    }
    tile(x, y, s, s, '#b0dacf', 'x²');
    if (step >= 1) {
      tile(x + s, y, b, s, '#ead299', '3x');
      tile(x, y + s, s, b, '#ead299', '3x');
    }
    if (step >= 2) tile(x + s, y + s, b, b, '#e99d88', '9');
    label(c, ['Start with an x by x square.', 'Split 6x into two 3x strips.', 'Fill the missing 3 by 3 corner.', 'The new side length is x + 3.'][step], 65, 690, 34);
    label(c, ['x²', 'x² + 6x', 'x² + 6x + 9', '(x + 3)²'][step], 790, 370, 48);
  }
}
export function stroke(c, s) {
  c.save();
  c.globalAlpha = s.tool === 'Highlighter' ? .32 : s.tool === 'Pencil' ? .72 : 1;
  c.strokeStyle = c.fillStyle = s.color;
  c.lineWidth = s.width ?? (s.tool === 'Highlighter' ? 23 : s.tool === 'Pencil' ? 2 : 4);
  c.lineJoin = c.lineCap = 'round';
  const p = s.points;
  c.beginPath();
  c.moveTo(p[0][0] * W, p[0][1] * H);
  for (const [x, y] of p.slice(1)) c.lineTo(x * W, y * H);
  if (p.length === 1) {
    c.arc(p[0][0] * W, p[0][1] * H, c.lineWidth / 2, 0, Math.PI * 2);
    c.fill();
  } else c.stroke();
  c.restore();
}
