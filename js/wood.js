// Еменнің суреті (сахна мен фотозонаға ортақ)
export function woodCanvas(w = 1024) {
  const h = w / 2, k = w / 1024, cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), c = cv.getContext('2d'); c.scale(k, k);
  const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#9a7a58'); g.addColorStop(0.5, '#a38462'); g.addColorStop(1, '#957553'); c.fillStyle = g; c.fillRect(0, 0, 1024, 512); let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let b = 0; b < 4; b++) { const y0 = b * 128, off = rnd() * 9; c.fillStyle = `rgba(${b % 2 ? '70,40,16' : '255,220,170'},${0.05 + rnd() * 0.05})`; c.fillRect(0, y0, 1024, 128);
    for (let i = 0; i < 46; i++) { c.beginPath(); const y = y0 + rnd() * 128, a = 1 + rnd() * 4; c.strokeStyle = `rgba(${rnd() > 0.3 ? '74,50,30' : '206,176,138'},${0.08 + rnd() * 0.2})`; c.lineWidth = 0.5 + rnd() * 1.4; for (let x = 0; x <= 1024; x += 64) c.lineTo(x, y + Math.sin((x / 1024) * 6.283 * (1 + (i % 2)) + off + i) * a); c.stroke(); }
    c.fillStyle = 'rgba(50,28,10,.5)'; c.fillRect(0, y0, 1024, 1.6); }
  return cv;
}
