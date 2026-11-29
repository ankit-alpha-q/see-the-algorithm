const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const S = Math.min(W, H);
const walls = [
  { x: 0, y: H * 0.66, w: W * 0.7, h: 28 },
  { x: W * 0.3, y: H * 0.46, w: W * 0.7, h: 28 },
];
const way = [{ x: W * 0.85, y: H * 0.66 }, { x: W * 0.15, y: H * 0.46 }, { x: W * 0.5, y: H * 0.3 }];
const goal = way[2];
const N = 300, LIFE = 450;
let gen = 1, t = 0, champ = null, bestPct = 0;
const gene = () => { const a = Math.random() * 2 * Math.PI; return [Math.cos(a) * 0.9, Math.sin(a) * 0.9]; };
const make = (g) => ({ x: W / 2, y: H * 0.9, vx: 0, vy: 0, g: g || Array.from({ length: LIFE }, gene), dead: 0, won: 0 });
let pop = Array.from({ length: N }, () => make());
const stage = (d) => walls.filter((w) => d.y < w.y).length;
const progress = (d) => { const s = stage(d); return s + 1 / (1 + Math.hypot(d.x - way[s].x, d.y - way[s].y) / S * 6); };

function evolve() {
  const fs = pop.map((d) => (d.won ? 100 + (LIFE - d.won) : progress(d) ** 4 * (d.dead ? 0.6 : 1)));
  const max = Math.max(...fs), bi = fs.indexOf(max);
  bestPct = Math.round(Math.min(100, (progress(pop[bi]) / 3) * 100));
  champ = pop[bi].g;
  const pick = () => { for (;;) { const i = (Math.random() * N) | 0; if (Math.random() * max < fs[i]) return pop[i]; } };
  pop = pop.map((_, k) => (k === 0 ? make(champ) : make(pick().g.map((x) => (Math.random() < 0.04 ? gene() : x)))));
  gen++; t = 0;
}
function tick() {
  for (const d of pop) {
    if (d.dead || d.won) continue;
    d.vx += d.g[t][0]; d.vy += d.g[t][1];
    const sp = Math.hypot(d.vx, d.vy);
    if (sp > 10) { d.vx *= 10 / sp; d.vy *= 10 / sp; }
    d.x += d.vx; d.y += d.vy;
    if (Math.hypot(d.x - goal.x, d.y - goal.y) < 50) { d.won = t + 1; __sfx('note'); }
    else if (d.x < 0 || d.x > W || d.y < 0 || d.y > H || walls.some((w) => d.x > w.x && d.x < w.x + w.w && d.y > w.y && d.y < w.y + w.h)) d.dead = 1;
  }
  if (++t >= LIFE) evolve();
}
function draw() {
  ctx.fillStyle = '#05060d';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#3b4261';
  for (const w of walls) ctx.fillRect(w.x, w.y, w.w, w.h);
  ctx.fillStyle = '#ff5c8a';
  ctx.shadowColor = '#ff5c8a'; ctx.shadowBlur = 40;
  ctx.beginPath(); ctx.arc(goal.x, goal.y, 34, 0, 7); ctx.fill();
  ctx.shadowBlur = 0;
  pop.forEach((d, k) => {
    ctx.fillStyle = k === 0 && gen > 1 ? '#9ece6a' : d.won ? '#9ece6a' : d.dead ? 'rgba(255,255,255,0.2)' : 'rgba(255,209,102,0.85)';
    ctx.beginPath(); ctx.arc(d.x, d.y, k === 0 && gen > 1 ? 14 : 7, 0, 7); ctx.fill();
  });
}
function loop() {
  for (let k = 0; k < 7; k++) tick();
  const won = pop.filter((d) => d.won).length;
  __sub(won ? `Generation ${gen} · ${won} found the exit!` : `Generation ${gen} · best got ${bestPct}% of the way`);
  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
