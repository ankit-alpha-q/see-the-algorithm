const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const S = Math.min(W, H) * 0.86, cx = W / 2, cy = H * 0.58;
const P = [[cx, cy - S * 0.5], [cx - S * 0.5, cy + S * 0.37], [cx + S * 0.5, cy + S * 0.37]];
const cols = ['#ff5c8a', '#5cff9d', '#7aa2f7'];
let x = cx, y = cy, total = 0, frame = 0, last = null;
const dots = document.createElement('canvas');
dots.width = W; dots.height = H;
const dc = dots.getContext('2d');
function loop() {
  frame++;
  const n = frame < 150 ? (frame % 10 === 0 ? 1 : 0) : Math.min(3000, Math.ceil(Math.pow(1.06, frame - 150)));
  for (let k = 0; k < n; k++) {
    const i = (Math.random() * 3) | 0;
    last = [x, y, i];
    x = (x + P[i][0]) / 2; y = (y + P[i][1]) / 2;
    dc.fillStyle = cols[i];
    dc.fillRect(x - 2, y - 2, frame < 150 ? 10 : 3, frame < 150 ? 10 : 3);
    total++;
    if (frame < 150 || total % 500 === 0) __sfx('note');
  }
  ctx.fillStyle = '#05060d';
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(dots, 0, 0);
  P.forEach(([px, py], i) => { ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(px, py, 18, 0, 7); ctx.fill(); });
  if (frame < 150 && last) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.setLineDash([12, 10]);
    ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(P[last[2]][0], P[last[2]][1]); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill();
  __sub(total < 20000 ? `Dots: ${total.toLocaleString('en-US')}` : `Dots: ${total.toLocaleString('en-US')} · it was never random 🤯`);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
