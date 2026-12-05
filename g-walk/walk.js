const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const cx = W / 2, cy = H * 0.57, STEP = Math.min(W, H) * 0.028, SPF = 264 / (26 * 30);
let x = 0, y = 0, steps = 0, far = 0, home = 0, frame = 0, hue = 0, acc = 0;
const path = document.createElement('canvas'); path.width = W; path.height = H;
const pc = path.getContext('2d');
function step() {
  frame++;
  if (home) return;
  acc += SPF;
  while (acc >= 1) {
    acc--;
    const d = (Math.random() * 4) | 0, ox = x, oy = y;
    if (d === 0) x++; else if (d === 1) x--; else if (d === 2) y++; else y--;
    steps++; hue = (hue + 2) % 360; __sfx('note');
    pc.strokeStyle = `hsla(${hue}, 85%, 60%, 0.8)`; pc.lineWidth = 8;
    pc.beginPath(); pc.moveTo(cx + ox * STEP, cy + oy * STEP); pc.lineTo(cx + x * STEP, cy + y * STEP); pc.stroke();
    far = Math.max(far, Math.abs(x) + Math.abs(y));
    if (!x && !y && far >= 12) { home = steps; __sfx('ding'); __sfx('boom'); break; }
  }
  __sub(home ? `IT CAME HOME after ${home.toLocaleString('en-US')} steps! 🏠` : `Steps: ${steps.toLocaleString('en-US')} · Farthest: ${far}`);
}
function draw() {
  ctx.fillStyle = '#05060d'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(path, 0, 0);
  ctx.fillStyle = '#ff5c8a'; ctx.beginPath(); ctx.arc(cx, cy, 16, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + x * STEP, cy + y * STEP, 12, 0, 7); ctx.fill();
}
function loop() { step(); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
