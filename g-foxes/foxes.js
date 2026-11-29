const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const area = { x: W * 0.06, y: H * 0.22, w: W * 0.88, h: H * 0.5 };
let R = 40, F = 6, frame = 0, hist = [];
const rabbits = [], foxes = [];
const spawn = (arr, near) => arr.push({ x: near ? near.x + (Math.random() - 0.5) * 60 : area.x + Math.random() * area.w, y: near ? near.y + (Math.random() - 0.5) * 60 : area.y + Math.random() * area.h, a: Math.random() * 6.28 });
for (let i = 0; i < R; i++) spawn(rabbits);
for (let i = 0; i < F; i++) spawn(foxes);
const clamp = (p) => { p.x = Math.max(area.x, Math.min(area.x + area.w, p.x)); p.y = Math.max(area.y, Math.min(area.y + area.h, p.y)); };

function step() {
  frame++;
  // Lotka–Volterra decides how many there are; the animals act it out
  const dt = 1 / 30;
  R += (0.9 * R - 0.035 * R * F) * dt;
  F += (0.012 * R * F - 0.7 * F) * dt;
  while (rabbits.length < Math.round(R)) spawn(rabbits, rabbits[(Math.random() * rabbits.length) | 0]);
  while (rabbits.length > Math.max(1, Math.round(R))) {
    const f = foxes[(Math.random() * foxes.length) | 0] || rabbits[0];
    let bi = 0, bd = 1e9;
    rabbits.forEach((r, i) => { const d = Math.hypot(r.x - f.x, r.y - f.y); if (d < bd) { bd = d; bi = i; } });
    rabbits.splice(bi, 1); __sfx('note');
  }
  while (foxes.length < Math.round(F)) spawn(foxes, foxes[(Math.random() * foxes.length) | 0]);
  while (foxes.length > Math.max(1, Math.round(F))) { foxes.splice((Math.random() * foxes.length) | 0, 1); __sfx('pop', 0.15); }
  for (const r of rabbits) { r.a += (Math.random() - 0.5) * 0.6; r.x += Math.cos(r.a) * 3; r.y += Math.sin(r.a) * 3; clamp(r); }
  for (const f of foxes) {
    let t = null, bd = 1e9;
    for (const r of rabbits) { const d = Math.hypot(r.x - f.x, r.y - f.y); if (d < bd) { bd = d; t = r; } }
    if (t) { const a = Math.atan2(t.y - f.y, t.x - f.x); f.x += Math.cos(a) * 4.5; f.y += Math.sin(a) * 4.5; }
    clamp(f);
  }
  if (frame % 6 === 0) hist.push([R, F]);
}
function draw() {
  ctx.fillStyle = '#05060d';
  ctx.fillRect(0, 0, W, H);
  ctx.font = '44px "Apple Color Emoji", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const r of rabbits) ctx.fillText('🐇', r.x, r.y);
  ctx.font = '56px "Apple Color Emoji", sans-serif';
  for (const f of foxes) ctx.fillText('🦊', f.x, f.y);
  const gx = W * 0.06, gy = H * 0.92, gw = W * 0.88, gh = H * 0.15;
  ctx.strokeStyle = '#3b4261'; ctx.lineWidth = 2; ctx.strokeRect(gx, gy - gh, gw, gh);
  [['#e8ecff', 0, 140], ['#ff9a3c', 1, 60]].forEach(([c, k, max]) => {
    ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.beginPath();
    hist.forEach((h, i) => ctx.lineTo(gx + (i / 170) * gw, gy - Math.min(1, h[k] / max) * gh));
    ctx.stroke();
  });
}
function loop() { step(); draw(); __sub(`🐇 ${Math.round(R)} rabbits · 🦊 ${Math.round(F)} foxes`); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
