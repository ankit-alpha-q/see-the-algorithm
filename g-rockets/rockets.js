const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const S = Math.min(W, H);
const moon = { x: W / 2, y: H * 0.32, r: S * 0.065 };
const bar = { x: W * 0.22, y: H * 0.58, w: W * 0.56, h: 26 };
const N = 120, LIFE = 260;
let gen = 1, t = 0, reached = 0, record = 0;
const gene = () => { const a = Math.random() * 2 * Math.PI; return [Math.cos(a) * 0.7, Math.sin(a) * 0.7]; };
const make = (g) => ({ x: W / 2, y: H * 0.88, vx: 0, vy: 0, g: g || Array.from({ length: LIFE }, gene), done: 0, crash: 0 });
let pop = Array.from({ length: N }, () => make());

function fitness(r) {
  const d = Math.hypot(r.x - moon.x, r.y - moon.y) / S;
  let f = 1 / (d * d + 0.01);
  if (r.done) f *= 10 * (1 + (LIFE - r.done) / LIFE);
  if (r.crash) f /= 10;
  return f;
}
function evolve() {
  const fs = pop.map(fitness), max = Math.max(...fs);
  const pick = () => { for (;;) { const i = (Math.random() * N) | 0; if (Math.random() * max < fs[i]) return pop[i]; } };
  pop = pop.map(() => {
    const a = pick(), b = pick(), mid = (Math.random() * LIFE) | 0;
    return make(a.g.map((x, i) => (Math.random() < 0.01 ? gene() : i < mid ? x : b.g[i])));
  });
  record = Math.max(record, reached);
  gen++; t = 0; reached = 0;
}

function tick() {
  for (const r of pop) {
    if (r.done || r.crash) continue;
    r.vx += r.g[t][0]; r.vy += r.g[t][1];
    const sp = Math.hypot(r.vx, r.vy);
    if (sp > 9) { r.vx *= 9 / sp; r.vy *= 9 / sp; }
    r.x += r.vx; r.y += r.vy;
    if (Math.hypot(r.x - moon.x, r.y - moon.y) < moon.r) { r.done = t + 1; reached++; __sfx('note'); }
    else if ((r.x > bar.x && r.x < bar.x + bar.w && r.y > bar.y && r.y < bar.y + bar.h) || r.x < 0 || r.x > W || r.y < 0 || r.y > H) r.crash = 1;
  }
  if (++t >= LIFE) evolve();
}

function draw() {
  ctx.fillStyle = '#05060d';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#e8ecff';
  ctx.shadowColor = '#c9d4ff'; ctx.shadowBlur = 60;
  ctx.beginPath(); ctx.arc(moon.x, moon.y, moon.r, 0, 7); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ff5c8a';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  for (const r of pop) {
    ctx.save();
    ctx.translate(r.x, r.y);
    ctx.rotate(Math.atan2(r.vy, r.vx) + Math.PI / 2);
    ctx.fillStyle = r.done ? '#9ece6a' : r.crash ? 'rgba(255,255,255,0.25)' : '#ffd166';
    ctx.fillRect(-5, -16, 10, 32);
    ctx.restore();
  }
}
function loop() {
  for (let k = 0; k < 6; k++) tick();
  __sub(`Generation ${gen} · Record: ${Math.max(record, reached)}/${N} reached the moon`);
  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
