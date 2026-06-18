import { SHIELD_DUR, SHIELD_COOLDOWN } from './state.js';
import { setMode, controlMode } from './input.js';
import { Audio8 } from './audio.js';

export function show(el) { el.classList.remove('hidden'); }
export function hide(el) { el.classList.add('hidden'); }
export function hideAllOverlays() {
  ['ovLoad', 'ovTitle', 'ovPause', 'ovMsg', 'ovEnd'].forEach(id => hide(document.getElementById(id)));
}

export function showMsg(big, small, tiny, ms, cb) {
  document.getElementById('msgBig').textContent = big;
  document.getElementById('msgSmall').textContent = small || '';
  document.getElementById('msgTiny').textContent = tiny || '';
  show(document.getElementById('ovMsg'));
  window.__msgT = ms / 1000;
  window.__msgCb = cb || null;
}

export function updateHud(gs) {
  document.getElementById('uiScore').textContent = gs.score;
  if (gs.score > gs.hiScore) gs.hiScore = gs.score;
  document.getElementById('uiHi').textContent = gs.hiScore;
  const stages = [1, 2, 3];
  document.getElementById('uiStage').textContent = (gs.stageIdx + 1) + ' / ' + stages.length;
  const uiLives = document.getElementById('uiLives');
  if (uiLives.childElementCount !== gs.lives) {
    uiLives.innerHTML = '';
    for (let i = 0; i < Math.max(0, gs.lives); i++) { const d = document.createElement('div'); d.className = 'life'; uiLives.appendChild(d); }
  }
  const shieldMeter = document.getElementById('shieldMeter');
  const shieldFill = document.getElementById('shieldFill');
  if (gs.shieldActive > 0) { shieldMeter.classList.remove('cool'); shieldFill.style.width = (gs.shieldActive / SHIELD_DUR * 100) + '%'; }
  else if (gs.shieldCool > 0) { shieldMeter.classList.add('cool'); shieldFill.style.width = (100 - gs.shieldCool / SHIELD_COOLDOWN * 100) + '%'; }
  else { shieldMeter.classList.remove('cool'); shieldFill.style.width = '100%'; }
}
