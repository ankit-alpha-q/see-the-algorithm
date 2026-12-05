const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const cx = W / 2, cy = H * 0.57, S = Math.min(W, H), N = 1400, GOLD = 137.50776;
let frame = 0, theta = 128, held = 0;
function step() {
  frame++;
  if (theta < GOLD) { theta = Math.min(GOLD, theta + (GOLD - 128) / (24 * 30)); if (frame % 12 === 0) __sfx('note'); }
  else if (!held) { held = 1; __sfx('ding'); __sfx('boom'); }
  __sub(held ? `${GOLD.toFixed(3)}° — the golden angle 🌻 no gaps` : `Angle: ${theta.toFixed(3)}°`);
}
function draw() {
  ctx.fillStyle = '#05060d'; ctx.fillRect(0, 0, W, H);
  const a = (theta * Math.PI) / 180, c = (S * 0.42) / Math.sqrt(N);
  for (let i = 1; i < N; i++) {
    const r = c * Math.sqrt(i), t = i * a;
    ctx.fillStyle = held ? `hsl(${40 + (i / N) * 30}, 95%, ${55 + (i % 3) * 6}%)` : `hsl(${(i / N) * 300}, 85%, 60%)`;
    ctx.beginPath(); ctx.arc(cx + Math.cos(t) * r, cy + Math.sin(t) * r, 3 + (i / N) * 7, 0, 7); ctx.fill();
  }
}
function loop() { step(); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
