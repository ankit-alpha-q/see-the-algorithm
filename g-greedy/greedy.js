const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const S = Math.min(W, H), SPOTS = 36, DAY = 31;
const area = { x: W * 0.08, y: H * 0.24, w: W * 0.84, h: H * 0.44 };
const spots = Array.from({ length: SPOTS }, (_, i) => ({ x: area.x + ((i % 6) + 0.5) * area.w / 6, y: area.y + (((i / 6) | 0) + 0.5) * area.h / 6 }));
let blobs = Array.from({ length: 21 }, (_, i) => ({ greedy: i === 0, hx: area.x + Math.random() * area.w, hy: area.y + area.h + 60 + Math.random() * 120 }));
let day = 1, f = 0, hist = [];
const count = () => [blobs.filter((b) => !b.greedy).length, blobs.filter((b) => b.greedy).length];

function plan() {
  const order = blobs.map((b, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const at = spots.map(() => []);
  order.forEach((i, k) => { const s = k % SPOTS; if (at[s].length < 2) { at[s].push(blobs[i]); blobs[i].spot = s; blobs[i].slot = at[s].length - 1; } else blobs[i].spot = -1; });
  return at;
}
let groups = plan();

function resolve() {
  const next = [];
  for (const g of groups) {
    const meal = (b, o) => (!o ? 2 : !b.greedy && !o.greedy ? 1 : b.greedy && o.greedy ? 0 : b.greedy ? 1.5 : 0.5);
    g.forEach((b, k) => {
      const m = meal(b, g[1 - k]);
      const live = m >= 1 || Math.random() < m;
      const kid = m > 1 && Math.random() < m - 1;
      if (live) next.push(b);
      if (kid) next.push({ greedy: b.greedy, hx: b.hx + (Math.random() - 0.5) * 80, hy: b.hy + (Math.random() - 0.5) * 40 });
    });
  }
  const before = blobs.length;
  blobs = next.slice(0, 72);
  if (blobs.length !== before) __sfx('note');
  hist.push(count());
  day++;
  groups = plan();
}

function draw() {
  ctx.fillStyle = '#05060d';
  ctx.fillRect(0, 0, W, H);
  const p = f / DAY, go = Math.min(1, p * 2.2);
  ctx.fillStyle = '#ffd166';
  spots.forEach((s) => { ctx.beginPath(); ctx.arc(s.x - 14, s.y + 26, 9, 0, 7); ctx.arc(s.x + 14, s.y + 26, 9, 0, 7); ctx.fill(); });
  for (const b of blobs) {
    const s = spots[b.spot];
    const tx = s ? s.x + (b.slot ? 24 : -24) : b.hx, ty = s ? s.y : b.hy;
    const x = b.hx + (tx - b.hx) * go, y = b.hy + (ty - b.hy) * go;
    ctx.fillStyle = b.greedy ? '#ff5c6c' : '#5cff9d';
    ctx.beginPath(); ctx.arc(x, y, 20, Math.PI, 0); ctx.lineTo(x + 20, y + 16); ctx.lineTo(x - 20, y + 16); ctx.fill();
    ctx.fillStyle = '#05060d';
    ctx.beginPath(); ctx.arc(x - 7, y - 4, 3.5, 0, 7); ctx.arc(x + 7, y - 4, 3.5, 0, 7); ctx.fill();
  }
  const gx = W * 0.08, gy = H * 0.9, gw = W * 0.84, gh = H * 0.13;
  ctx.strokeStyle = '#3b4261'; ctx.lineWidth = 2; ctx.strokeRect(gx, gy - gh, gw, gh);
  [['#5cff9d', 0], ['#ff5c6c', 1]].forEach(([c, k]) => {
    ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.beginPath();
    hist.forEach((h, i) => ctx.lineTo(gx + (i / 30) * gw, gy - (h[k] / 72) * gh));
    ctx.stroke();
  });
}
function loop() {
  if (++f >= DAY) { f = 0; resolve(); }
  const [k, g] = count();
  __sub(day > 30 ? `Day 30 · 🟢 ${k} · 🔴 ${g}: neither side wins` : `Day ${day} · 🟢 Kind ${k} · 🔴 Greedy ${g}`);
  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
