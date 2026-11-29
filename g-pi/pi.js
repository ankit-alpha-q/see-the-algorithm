const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const S = Math.min(W, H) * 0.84, x0 = (W - S) / 2, y0 = H * 0.55 - S / 2;
let inside = 0, total = 0, frame = 0;
ctx.fillStyle = '#05060d';
ctx.fillRect(0, 0, W, H);
function loop() {
  frame++;
  const n = Math.min(400, Math.ceil(Math.pow(1.13, frame / 6)));
  for (let k = 0; k < n; k++) {
    const x = Math.random(), y = Math.random();
    const hit = (x - 0.5) ** 2 + (y - 0.5) ** 2 < 0.25;
    inside += hit; total++;
    ctx.fillStyle = hit ? 'rgba(92, 255, 157, 0.9)' : 'rgba(255, 92, 138, 0.9)';
    ctx.fillRect(x0 + x * S - 3, y0 + y * S - 3, 6, 6);
    if (total < 60) __sfx('note');
  }
  ctx.strokeStyle = '#e8ecff'; ctx.lineWidth = 4;
  ctx.strokeRect(x0, y0, S, S);
  ctx.beginPath(); ctx.arc(x0 + S / 2, y0 + S / 2, S / 2, 0, 7); ctx.stroke();
  const pi = (4 * inside) / total;
  if (frame % 15 === 0 && total > 60) __sfx('pop', Math.min(1, total / 50000));
  __sub(`${total.toLocaleString('en-US')} dots · π ≈ ${pi.toFixed(5)}`);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
