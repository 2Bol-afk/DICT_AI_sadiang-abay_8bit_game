import { gs } from './state.js';
import { Audio8 } from './audio.js';
import { setupKeyboardListeners, initGestureBars, flipCam, setFlipCam, setMode, camReady, controlMode } from './input.js';
import { loadModel, enableCamera, startPredictLoop } from './model.js';
import { update, startGame, togglePause, tickMsg } from './game.js';
import { hideAllOverlays, show, hide } from './ui.js';

// Expose for model.js status check
window.__gs = gs;

// Canvas setup
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;

// Init
setupKeyboardListeners();
initGestureBars();
updateHudDisplay();

// Keyboard shortcuts
document.addEventListener('keydown', e => {
  if (e.code === 'KeyP') togglePause();
  if (e.code === 'Enter' && gs.status === 'title' && !document.getElementById('btnStart').disabled) startGame();
  if (e.code === 'KeyM') toggleMusic();
  if (e.code === 'KeyN') toggleSfx();
});

// Button wiring
document.getElementById('btnCam').onclick = () => { Audio8.unlock(); enableCamera(); };
document.getElementById('btnKb').onclick = () => {
  setMode('keyboard');
  document.getElementById('btnStart').disabled = false;
  document.getElementById('btnStart').style.opacity = 1;
  document.getElementById('camErr').innerHTML = '<span style="color:#ffd23f">Keyboard mode ready.</span>';
};
document.getElementById('btnStart').onclick = startGame;
document.getElementById('btnResume').onclick = togglePause;
document.getElementById('btnQuit').onclick = () => {
  gs.status = 'title';
  hideAllOverlays();
  show(document.getElementById('ovTitle'));
};
document.getElementById('btnRetry').onclick = () => {
  hideAllOverlays();
  show(document.getElementById('ovTitle'));
  gs.status = 'title';
};
document.getElementById('btnFlip').onclick = () => {
  setFlipCam(!flipCam);
  document.getElementById('cam').classList.toggle('noflip', !flipCam);
  document.getElementById('btnFlip').textContent = 'Mirror: ' + (flipCam ? 'ON' : 'OFF');
};
document.getElementById('btnSwap').onclick = () => {
  if (controlMode === 'camera') setMode('keyboard');
  else {
    if (camReady) setMode('camera');
    else enableCamera();
  }
};
document.getElementById('btnMusic').onclick = toggleMusic;
document.getElementById('btnSfx').onclick = toggleSfx;

// Main loop
let last = performance.now();
function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  update(ctx, dt);
  if (gs.status === 'playing') tickMsg(dt);
  requestAnimationFrame(loop);
}

// Boot
requestAnimationFrame(loop);
startPredictLoop(document.getElementById('cam'));
loadModel();

function updateHudDisplay() {
  document.getElementById('uiScore').textContent = '0';
  document.getElementById('uiHi').textContent = '0';
}

let sfxOn = true, musicOn = false;
function toggleMusic() {
  musicOn = !musicOn;
  Audio8.unlock();
  Audio8.setMusic(musicOn);
  document.getElementById('btnMusic').textContent = 'Music: ' + (musicOn ? 'ON' : 'OFF');
}
function toggleSfx() {
  sfxOn = !sfxOn;
  Audio8.setSfx(sfxOn);
  document.getElementById('btnSfx').textContent = 'SFX: ' + (sfxOn ? 'ON' : 'OFF');
}


