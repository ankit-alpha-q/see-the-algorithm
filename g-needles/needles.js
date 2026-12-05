const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const D = W * 0.11, top = H * 0.22, bot = H * 0.88, L = D, K = Math.floor((bot - top) / D) - 1;
let total = 0, cross = 0, frame = 0, drawn = 0;
const floor = document.createElement('canvas'); floor.width = W; floor.height = H;
const fc = floor.getContext('2d');
fc.fillStyle = '#05060d'; fc.fillRect(0, 0, W, H);
fc.strokeStyle = '#7aa2f7'; fc.lineWidth = 4;
for (let y = top; y <= bot + 1; y += D) { fc.beginPath(); fc.moveTo(0, y); fc.lineTo(W, y); fc.stroke(); }
function step() {
  frame++;
  const n = frame < 90 ? (frame % 10 === 0 ? 1 : 0) : Math.min(250, Math.ceil(Math.pow(1.055, frame - 90)));
  for (let k = 0; k < n; k++) {
    const x = Math.random() * W, y = top + D / 2 + Math.random() * K * D, a = Math.random() * Math.PI;
    const dx = (Math.cos(a) * L) / 2, dy = (Math.sin(a) * L) / 2;
    const hit = Math.floor((y - dy - top) / D) !== Math.floor((y + dy - top) / D);
    total++; cross += hit;
    if (frame < 90 || (drawn < 2500 && total % 70 === 0)) {
      drawn++;
      fc.strokeStyle = hit ? 'rgba(255, 92, 138, 0.8)' : 'rgba(232, 236, 255, 0.45)';
      fc.lineWidth = frame < 90 ? 6 : 2;
      fc.beginPath(); fc.moveTo(x - dx, y - dy); fc.lineTo(x + dx, y + dy); fc.stroke();
    }
    if (frame < 90) __sfx('note');
  }
  if (frame >= 90 && frame % 8 === 0) __sfx('note');
  const pi = cross ? (2 * total) / cross : 0;
  __sub(`${total.toLocaleString('en-US')} needles · π ≈ ${cross ? pi.toFixed(5) : '…'}`);
}
function draw() {
  ctx.drawImage(floor, 0, 0);
  ctx.strokeStyle = '#7aa2f7'; ctx.lineWidth = 5;
  for (let y = top; y <= bot + 1; y += D) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
}
function loop() { step(); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
