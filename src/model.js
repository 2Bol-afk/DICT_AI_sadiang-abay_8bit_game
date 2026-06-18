import { IMG_SIZE, gs } from './state.js';
import {
  ai, setCamReady, setModelReady, controlMode,
  flipCam, setMode, onPrediction
} from './input.js';
import topologyUrl from './model-topology.json?url';

let model = null;
let predicting = false;

export async function loadModel() {
  const loadBar = document.getElementById('loadBar');
  const loadMsg = document.getElementById('loadMsg');
  const startBtn = document.getElementById('btnStart');
  try {
    if (typeof tf === 'undefined') throw new Error('tfjs-missing');
    loadBar.style.width = '10%'; loadMsg.textContent = 'loading model topology...';
    const resp = await fetch(topologyUrl);
    const modelTopology = await resp.json();
    loadBar.style.width = '30%'; loadMsg.textContent = 'parsing weights...';
    await new Promise(r => setTimeout(r, 50));
    const wResp = await fetch('./weights.b64');
    const b64 = await wResp.text();
    loadBar.style.width = '55%'; loadMsg.textContent = 'building neural net...';
    const weightData = b64ToBuf(b64);
    loadBar.style.width = '75%'; loadMsg.textContent = 'compiling model...';
    const artifacts = {
      modelTopology: modelTopology.modelTopology,
      weightSpecs: modelTopology.weightsManifest[0].weights,
      weightData
    };
    model = await tf.loadLayersModel(tf.io.fromMemory(artifacts));
    loadBar.style.width = '90%'; loadMsg.textContent = 'warming up...';
    const warm = tf.tidy(() => model.predict(tf.zeros([1, IMG_SIZE, IMG_SIZE, 3])));
    await warm.data();
    warm.dispose();
    setModelReady(true);
    loadBar.style.width = '100%'; loadMsg.textContent = 'core online';
  } catch (err) {
    console.error(err);
    setModelReady(false);
    loadMsg.innerHTML = '<span style="color:#ff4848">model load failed - keyboard still works</span>';
    loadBar.style.width = '100%';
  }
  await new Promise(r => setTimeout(r, 400));
  document.getElementById('ovLoad').classList.add('hidden');
  document.getElementById('ovTitle').classList.remove('hidden');
  gs.status = 'title';
  if (!modelReady) {
    document.getElementById('btnCam').disabled = true;
    document.getElementById('btnCam').style.opacity = 0.4;
    document.getElementById('camErr').innerHTML = '<span class="err">Neural core offline. Use keyboard.</span>';
  }
  enableStart();
}

function b64ToBuf(b64) {
  const bin = atob(b64), len = bin.length, bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

export async function enableCamera() {
  const video = document.getElementById('cam');
  const camDot = document.getElementById('camDot');
  const camLbl = document.getElementById('camLbl');
  const camErr = document.getElementById('camErr');
  const titleHint = document.getElementById('titleHint');
  const startBtn = document.getElementById('btnStart');
  try {
    camErr.textContent = 'requesting camera...';
    const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240, facingMode: 'user' }, audio: false });
    video.srcObject = stream;
    await video.play();
    setCamReady(true);
    setMode('camera');
    camDot.classList.add('on');
    camLbl.textContent = 'LINKED';
    camErr.innerHTML = '<span style="color:#46f06a">Linked! Try a gesture, then Press Start.</span>';
    titleHint.textContent = 'strike each pose - watch the bars react';
    enableStart();
  } catch (err) {
    console.error(err);
    setCamReady(false);
    setMode('keyboard');
    camErr.innerHTML = '<span class="err">Camera blocked. Keyboard mode enabled.<br>Tip: open this file in Chrome &amp; allow camera.</span>';
    enableStart();
  }
}

function enableStart() {
  const btn = document.getElementById('btnStart');
  btn.disabled = false;
  btn.style.opacity = 1;
}

function isModelReady() { return modelReady; }
function isCamReady() { return camReady; }
function getStatus() { 
  // Injected at runtime
  return window.__gs ? window.__gs.status : 'title';
}

export function startPredictLoop(video) {
  async function tick() {
    if (model && modelReady && camReady && video.readyState >= 2 && (getStatus() === 'playing' || getStatus() === 'title') && !predicting) {
      predicting = true;
      try {
        const out = tf.tidy(() => {
          let img = tf.browser.fromPixels(video);
          if (flipCam) img = img.reverse(1);
          const [h, w] = img.shape, s = Math.min(h, w), top = (h - s) >> 1, left = (w - s) >> 1;
          img = img.slice([top, left, 0], [s, s, 3]);
          img = tf.image.resizeBilinear(img.expandDims(0), [IMG_SIZE, IMG_SIZE]);
          img = img.toFloat().div(127.5).sub(1);
          return model.predict(img);
        });
        const data = await out.data();
        out.dispose();
        onPrediction(data);
      } catch (e) { /* ignore frame error */ }
      predicting = false;
    }
    setTimeout(tick, 85);
  }
  tick();
}
