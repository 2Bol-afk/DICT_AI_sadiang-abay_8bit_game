import { LABELS, CONF_THRESH } from './state.js';

export const keys = {};
export const ai = { smooth: [0, 0, 0, 0], top: -1, conf: 0, action: null, buffer: [], nullStreak: 0 };
export let controlMode = 'keyboard';
export let camReady = false;
export let modelReady = false;
export let flipCam = true;
let prevBlock = false;

export let gbEls = {};

export function initGestureBars() {
  document.querySelectorAll('.gb').forEach(el => gbEls[el.dataset.k] = el);
}

export function setupKeyboardListeners() {
  document.addEventListener('keydown', e => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    keys[e.code] = true;
  });
  document.addEventListener('keyup', e => { keys[e.code] = false; });
}

export function getControls() {
  let left = false, right = false, shoot = false, block = false;
  if (keys['ArrowLeft'] || keys['KeyA']) left = true;
  if (keys['ArrowRight'] || keys['KeyD']) right = true;
  if (keys['Space'] || keys['KeyZ']) shoot = true;
  if (keys['ShiftLeft'] || keys['ShiftRight'] || keys['KeyX']) block = true;
  if (controlMode === 'camera' && ai.action) {
    if (ai.action === 'left') left = true;
    if (ai.action === 'right') right = true;
    if (ai.action === 'shoot') shoot = true;
    if (ai.action === 'block') block = true;
  }
  const blockEdge = block && !prevBlock;
  prevBlock = block;
  return { left, right, shoot, block, blockEdge };
}

export function setMode(m) {
  controlMode = m;
  const pill = document.getElementById('modePill');
  pill.textContent = m === 'camera' ? 'GESTURE' : 'KEYBOARD';
  pill.classList.toggle('kb', m !== 'camera');
  document.getElementById('btnSwap').textContent = m === 'camera' ? 'Use Keyboard' : 'Use Gestures';
}

export function setCamReady(v) { camReady = v; }
export function setModelReady(v) { modelReady = v; }
export function setFlipCam(v) { flipCam = v; }

export function onPrediction(data) {
  let top = 0;
  for (let i = 0; i < 4; i++) {
    ai.smooth[i] = ai.smooth[i] * 0.55 + data[i] * 0.45;
    if (ai.smooth[i] > ai.smooth[top]) top = i;
  }
  ai.buffer.push(top);
  if (ai.buffer.length > 4) ai.buffer.shift();
  const counts = [0, 0, 0, 0];
  for (const idx of ai.buffer) counts[idx]++;
  let bestIdx = 0, bestCount = 0;
  for (let i = 0; i < 4; i++) { if (counts[i] > bestCount) { bestCount = counts[i]; bestIdx = i; } }
  ai.top = bestIdx;
  ai.conf = ai.smooth[bestIdx];
  const th = CONF_THRESH[LABELS[bestIdx]];
  if (bestCount >= 3 && ai.conf >= th) {
    ai.action = LABELS[bestIdx];
    ai.nullStreak = 0;
  } else if (ai.action !== null) {
    ai.nullStreak++;
    if (ai.nullStreak >= 6) ai.action = null;
  }
  for (let i = 0; i < 4; i++) {
    const el = gbEls[LABELS[i]];
    const fill = el.querySelector('.track > i');
    fill.style.width = (ai.smooth[i] * 100).toFixed(0) + '%';
    el.classList.toggle('active', LABELS[i] === ai.action);
  }
}
