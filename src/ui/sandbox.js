import { createRng } from '../engine/rng.js';
const seed = document.querySelector('#seed');
const status = document.querySelector('#status');
let rng;
function reset() {
  try { rng = createRng(seed.valueAsNumber); status.textContent = 'Seed reset: ' + seed.value; }
  catch { rng = undefined; status.textContent = 'Enter a valid unsigned 32-bit integer.'; }
}
document.querySelector('#reset').addEventListener('click', reset);
document.querySelector('#draw').addEventListener('click', () => {
  if (rng) status.textContent = 'Sample: ' + rng().toFixed(8);
});
const ctx = document.querySelector('canvas').getContext('2d');
ctx.fillStyle = '#b49a5c'; ctx.fillRect(80, 180, 80, 80);
ctx.fillStyle = '#f5e8c9'; ctx.fillRect(480, 180, 80, 80);
reset();
