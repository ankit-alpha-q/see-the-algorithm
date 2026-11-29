const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const S = Math.min(W, H), G = H * 0.66, X = W * 0.22, N = 120;
let gen = 1, frame = 0, obs = [], speed, next, seed, best = 0, score = 0;
const lcg = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const brain = () => Array.from({ length: 4 * 4 + 5 }, () => Math.random() * 2 - 1);
const think = (w, a, b, c) => {
  let o = w[20];
  for (let j = 0; j < 4; j++) o += w[16 + j] * Math.tanh(w[j * 4] * a + w[j * 4 + 1] * b + w[j * 4 + 2] * c + w[j * 4 + 3]);
  return o > 0;
};
let pop = Array.from({ length: N }, () => ({ w: brain() }));
const reset = () => {
  seed = 7; speed = 14; next = 30; obs = []; score = 0;
  pop.forEach((r) => Object.assign(r, { y: G, vy: 0, dead: 0, t: 0 }));
};
reset();
function evolve() {
  pop.sort((a, b) => b.t - a.t);
  const top = pop.slice(0, 12).map((r) => r.w);
  pop = pop.map((_, i) => ({ w: i < 12 ? top[i] : top[i % 12].map((x) => x + (Math.random() < 0.15 ? (Math.random() * 2 - 1) * 0.6 : 0)) }));
  gen++; reset();
}
function tick() {
  frame++; score++;

  if (--next <= 0) { obs.push({ x: W + 40, w: 46, h: 50 + lcg() * 110, passed: 0 }); next = 25 + lcg() * 45; }
  obs.forEach((o) => (o.x -= speed));
  obs = obs.filter((o) => o.x > -60);
  const o = obs.find((q) => q.x + q.w > X - 20);
  let alive = 0;
  for (const r of pop) {
    if (r.dead) continue;
    alive++; r.t++;
    if (r.y >= G && o && think(r.w, (o.x - X) / W, o.h / 160, speed / 20)) r.vy = -22;
    r.vy += 1.3; r.y = Math.min(G, r.y + r.vy);
    if (o && o.x < X + 20 && o.x + o.w > X - 20 && r.y > G - o.h) r.dead = 1;
  }
  for (const q of obs) if (!q.passed && q.x + q.w < X - 20) { q.passed = 1; if (alive) __sfx('note'); }
  best = Math.max(best, score);
  if (!alive) { __sfx('pop', 0.2); evolve(); }
  return alive;
}
function draw(alive) {
  ctx.fillStyle = '#05060d';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#232850';
  ctx.fillRect(0, G + 30, W, 8);
  ctx.fillStyle = '#ff5c8a';
  for (const o of obs) ctx.fillRect(o.x, G + 30 - o.h, o.w, o.h);
  for (const r of pop) {
    if (r.dead) continue;
    ctx.fillStyle = 'rgba(255, 209, 102, 0.35)';
    ctx.fillRect(X - 20, r.y - 10, 40, 40);
  }
  __sub(alive === 1 && score > 400 ? `Gen ${gen}: 1 AI figured it out 😳 Score ${score}` : `Generation ${gen} · Alive ${alive}/${N} · Score ${score}`);
}
function loop() { let a = 0; for (let k = 0; k < 5; k++) a = tick(); draw(a); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
