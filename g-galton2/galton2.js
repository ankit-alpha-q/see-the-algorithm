const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const ROWS = 16, top = H * 0.24, gapY = H * 0.022, gapX = W * 0.052, BOT = H * 0.92;
const bins = new Array(ROWS + 1).fill(0);
let balls = [], dropped = 0, frame = 0, shown = 0;
const px = (r, k) => W / 2 + (k - r / 2) * gapX;
function step() {
  frame++;
  const rate = Math.min(35, Math.ceil(frame / 24));
  for (let n = 0; n < rate && dropped < 10000; n++, dropped++) balls.push({ r: 0, k: 0, t: Math.random() });
  for (const b of balls) { b.t += 0.5; while (b.t >= 1 && b.r < ROWS) { b.t -= 1; b.r++; if (Math.random() < 0.5) b.k++; } }
  for (const b of balls) if (b.r >= ROWS) { bins[b.k]++; }
  const before = balls.length; balls = balls.filter((b) => b.r < ROWS);
  if (before !== balls.length && frame % 4 === 0) __sfx('note');
  if (dropped >= 10000 && !balls.length && !shown) { shown = frame; __sfx('ding'); }
  __sub(shown ? '10,000 random bounces = a perfect bell curve' : `Balls: ${dropped.toLocaleString('en-US')}`);
}
function draw() {
  ctx.fillStyle = '#05060d'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#3b4261';
  for (let r = 0; r < ROWS; r++) for (let k = 0; k <= r; k++) { ctx.beginPath(); ctx.arc(px(r, k), top + r * gapY, 4, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#ffd166';
  for (const b of balls) ctx.fillRect(px(b.r, b.k) + (Math.random() - 0.5) * 6 - 3, top + (b.r + b.t) * gapY - 3, 6, 6);
  const max = Math.max(...bins, 1), base = BOT, hmax = H * 0.42;
  bins.forEach((c, k) => {
    const h = (c / 2400) * hmax;
    ctx.fillStyle = `hsl(${200 - Math.abs(k - ROWS / 2) * 14}, 80%, 60%)`;
    ctx.fillRect(px(ROWS, k) - gapX / 2 + 3, base - h, gapX - 6, h);
  });
  if (shown) {
    ctx.strokeStyle = `rgba(255,255,255,${Math.min(1, (frame - shown) / 30)})`; ctx.lineWidth = 6; ctx.beginPath();
    for (let x = -ROWS / 2 - 0.5; x <= ROWS / 2 + 0.5; x += 0.1) {
      const y = 10000 / Math.sqrt(2 * Math.PI * 4) * Math.exp(-(x * x) / 8);
      ctx.lineTo(W / 2 + x * gapX, base - (y / 2400) * hmax);
    }
    ctx.stroke();
  }
}
function loop() { step(); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
