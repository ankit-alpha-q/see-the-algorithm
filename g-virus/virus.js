const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const box = { x: W * 0.05, y: H * 0.2, w: W * 0.9, h: H * 0.52 };
const N = 220;
const dots = Array.from({ length: N }, (_, i) => {
  const a = Math.random() * 6.28;
  return { x: box.x + Math.random() * box.w, y: box.y + Math.random() * box.h, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, s: i === 0 ? 1 : 0, t: 0 };
});
let frame = 0, hist = [];
const col = ['#7aa2f7', '#ff4d6d', '#3b4261'];
function step() {
  frame++;
  for (const d of dots) {
    d.x += d.vx; d.y += d.vy;
    if (d.x < box.x || d.x > box.x + box.w) d.vx *= -1;
    if (d.y < box.y || d.y > box.y + box.h) d.vy *= -1;
    if (d.s === 1 && ++d.t > 180) { d.s = 2; }
  }
  for (const a of dots) if (a.s === 1) for (const b of dots) if (b.s === 0 && Math.hypot(a.x - b.x, a.y - b.y) < 26 && Math.random() < 0.035) { b.s = 1; __sfx('note'); }
  const c = [0, 0, 0]; dots.forEach((d) => c[d.s]++);
  if (frame % 6 === 0) hist.push(c);
  return c;
}
function draw(c) {
  ctx.fillStyle = '#05060d';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#3b4261'; ctx.lineWidth = 4; ctx.strokeRect(box.x - 14, box.y - 14, box.w + 28, box.h + 28);
  for (const d of dots) {
    ctx.fillStyle = col[d.s];
    if (d.s === 1) { ctx.shadowColor = col[1]; ctx.shadowBlur = 24; }
    ctx.beginPath(); ctx.arc(d.x, d.y, 11, 0, 7); ctx.fill();
    ctx.shadowBlur = 0;
  }
  const gx = W * 0.05, gy = H * 0.93, gw = W * 0.9, gh = H * 0.14;
  hist.forEach((h, i) => {
    const x = gx + (i / 160) * gw, w = gw / 160 + 1;
    let y = gy;
    [1, 0, 2].forEach((k) => { const hh = (h[k] / N) * gh; ctx.fillStyle = col[k]; ctx.fillRect(x, y - hh, w, hh); y -= hh; });
  });
  __sub(c[1] === 0 && frame > 60 ? `It's over · ${c[0]} never caught it` : `🔴 Sick ${c[1]} · 🔵 Healthy ${c[0]} · Recovered ${c[2]}`);
}
function loop() { draw(step()); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
