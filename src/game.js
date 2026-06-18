import { gs, resetGameState, W, H, C, SHIELD_DUR, SHIELD_COOLDOWN, STAGES } from './state.js';
import { Audio8 } from './audio.js';
import { getControls } from './input.js';
import { drawScene } from './renderer.js';
import { updateHud, showMsg, hideAllOverlays, hide, show } from './ui.js';

let paused = false;
let msgT = 0, msgCb = null;

export function tickMsg(dt) {
  if (msgT > 0) {
    msgT -= dt;
    if (msgT <= 0) { hide(document.getElementById('ovMsg')); const cb = msgCb; msgCb = null; if (cb) cb(); }
  }
}

export function update(ctx, dt) {
  drawScene(ctx, gs, dt);
  if (gs.status !== 'playing') return;

  const c = getControls();
  const spd = 140;
  if (c.left) gs.player.x -= spd * dt;
  if (c.right) gs.player.x += spd * dt;
  gs.player.bank = (c.right ? 1 : 0) - (c.left ? 1 : 0);
  gs.player.x = clamp(gs.player.x, 10, W - 10);

  if (c.blockEdge && gs.shieldCool <= 0 && gs.shieldActive <= 0) {
    gs.shieldActive = SHIELD_DUR; gs.shieldCool = SHIELD_COOLDOWN; Audio8.shield();
  }
  if (gs.shieldActive > 0) gs.shieldActive -= dt;
  if (gs.shieldCool > 0) gs.shieldCool -= dt;
  if (gs.invuln > 0) gs.invuln -= dt;

  if (c.shoot) {
    gs.fireTimer -= dt;
    if (gs.fireTimer <= 0) { gs.fireTimer = 0.15; gs.bullets.push({ x: gs.player.x, y: gs.player.y - 8, vy: -330, dmg: 1 }); Audio8.shoot(); }
  } else gs.fireTimer = 0;

  for (const b of gs.bullets) { b.x += (b.vx || 0) * dt; b.y += b.vy * dt; }
  gs.bullets = gs.bullets.filter(b => b.y > -10 && b.x > -10 && b.x < W + 10);

  const frozen = gs.freezeT > 0;
  if (frozen) gs.freezeT -= dt;

  for (const e of gs.enemies) {
    e.t += dt;
    if (e.flash > 0) e.flash -= dt;
    if (!frozen) {
      if (e.move === 'sine') { e.y += e.vy * dt; e.x = e.baseX + Math.sin(e.t * e.freq + e.phase) * e.amp; }
      else if (e.move === 'dive') { e.y += e.vy * dt; }
      else if (e.move === 'swoopL') { e.y += e.vy * 0.8 * dt; e.x += 80 * dt; if (e.x > e.baseX) e.move = 'sine'; }
      else if (e.move === 'swoopR') { e.y += e.vy * 0.8 * dt; e.x -= 80 * dt; if (e.x < e.baseX) e.move = 'sine'; }
      if (e.shoot && e.y > 0 && e.y < H * 0.7) {
        e.shootT -= dt;
        if (e.shootT <= 0) {
          e.shootT = rand(1.4, 2.8) / STAGES[gs.stageIdx].fireRate;
          const dx = gs.player.x - e.x, dy = gs.player.y - e.y, d = Math.hypot(dx, dy) || 1;
          gs.ebullets.push({ x: e.x, y: e.y + e.h / 2, vx: e.type === 'tank' ? dx / d * 120 : 0, vy: e.type === 'tank' ? dy / d * 120 : 130, r: 3 });
        }
      }
    }
  }
  gs.enemies = gs.enemies.filter(e => e.y < H + 20 && e.hp > 0);

  for (const b of gs.ebullets) { b.x += b.vx * dt; b.y += b.vy * dt; }
  gs.ebullets = gs.ebullets.filter(b => b.y < H + 10 && b.y > -10 && b.x > -10 && b.x < W + 10);

  if (gs.boss) updateBoss(dt, frozen);
  if (gs.bossWarn > 0) { gs.bossWarn -= dt; if (gs.bossWarn <= 0 && !gs.boss) spawnBoss(); }

  for (const b of gs.bullets) {
    for (const e of gs.enemies) {
      if (Math.abs(b.x - e.x) < e.w / 2 + 2 && Math.abs(b.y - e.y) < e.h / 2 + 2) {
        e.hp -= b.dmg; e.flash = 0.08; b.dead = true;
        if (e.hp <= 0) { gs.score += e.points; gs.popups.push({ x: e.x, y: e.y, text: '+' + e.points, life: 1.0, vy: -50 }); gs.rings.push({ x: e.x, y: e.y, r: 2, life: 0.3, maxLife: 0.3 }); burst(e.x, e.y, C.orange, 12); Audio8.explode(); }
        else burst(b.x, b.y, C.yellow, 3, 40);
        break;
      }
    }
    if (gs.boss && !b.dead && gs.boss.y > 0) {
      if (Math.abs(b.x - gs.boss.x) < gs.boss.w / 2 && Math.abs(b.y - gs.boss.y) < gs.boss.h / 2) {
        gs.boss.hp -= b.dmg; gs.boss.flash = 0.06; b.dead = true; burst(b.x, b.y, C.yellow, 3, 40);
        if (gs.boss.hp <= 0) killBoss();
      }
    }
  }
  gs.bullets = gs.bullets.filter(b => !b.dead);

  const shielded = gs.shieldActive > 0;
  if (shielded) {
    gs.ebullets = gs.ebullets.filter(b => {
      if (dist2(b.x - gs.player.x, b.y - gs.player.y) < 22 * 22) { burst(b.x, b.y, C.cyan, 4, 50); gs.score += 5; Audio8.absorb(); return false; }
      return true;
    });
  } else if (gs.invuln <= 0) {
    for (const b of gs.ebullets) {
      if (Math.abs(b.x - gs.player.x) < gs.player.w / 2 && Math.abs(b.y - gs.player.y) < gs.player.h / 2) { hurtPlayer(); b.dead = true; break; }
    }
    gs.ebullets = gs.ebullets.filter(b => !b.dead);
    for (const e of gs.enemies) {
      if (Math.abs(e.x - gs.player.x) < (e.w + gs.player.w) / 2 - 2 && Math.abs(e.y - gs.player.y) < (e.h + gs.player.h) / 2 - 2) {
        e.hp = 0; burst(e.x, e.y, C.orange, 10); hurtPlayer(); break;
      }
    }
  }

  for (const p of gs.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.life -= dt; }
  gs.parts = gs.parts.filter(p => p.life > 0);
  for (const r of gs.rings) { r.r += 60 * dt; r.life -= dt; }
  gs.rings = gs.rings.filter(r => r.life > 0);
  for (const p of gs.popups) { p.y += p.vy * dt; p.life -= dt; }
  gs.popups = gs.popups.filter(p => p.life > 0);

  if (!gs.boss && gs.bossWarn <= 0) {
    if (gs.enemies.length === 0) {
      gs.betweenWave += dt;
      if (gs.betweenWave > 0.8) { gs.betweenWave = 0; nextWave(); }
    }
  }

  if (gs.shake > 0) gs.shake -= dt * 60;
  if (gs.flash > 0) gs.flash -= dt * 3;

  updateHud(gs);
}

function hurtPlayer() {
  gs.lives--; gs.invuln = 1.3; gs.shake = 8; gs.flash = 1; Audio8.hit();
  burst(gs.player.x, gs.player.y, C.cyan, 16, 120);
  if (gs.lives <= 0) endGame(false);
}

function burst(x, y, col, n = 10, spd = 80) {
  for (let i = 0; i < n; i++) { const a = rand(0, 6.28), s = rand(spd * 0.3, spd); gs.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.3, 0.7), col, sz: rand(1, 3) }); }
}

function updateBoss(dt, frozen) {
  gs.boss.t += dt;
  if (gs.boss.flash > 0) gs.boss.flash -= dt;
  if (gs.boss.entering) { gs.boss.y += 30 * dt; if (gs.boss.y >= 46) { gs.boss.y = 46; gs.boss.entering = false; } return; }
  if (frozen) return;
  gs.boss.x += gs.boss.dir * 40 * dt;
  if (gs.boss.x < 40) { gs.boss.x = 40; gs.boss.dir = 1; }
  if (gs.boss.x > W - 40) { gs.boss.x = W - 40; gs.boss.dir = -1; }
  gs.boss.atkT -= dt;
  const fr = STAGES[gs.stageIdx].fireRate;
  if (gs.boss.atkT <= 0) {
    gs.boss.phase = (gs.boss.phase + 1) % 3;
    if (gs.boss.phase === 0) {
      for (let a = -2; a <= 2; a++) gs.ebullets.push({ x: gs.boss.x, y: gs.boss.y + gs.boss.h / 2, vx: a * 40, vy: 110, r: 3 });
      gs.boss.atkT = 1.0 / fr;
    } else if (gs.boss.phase === 1) {
      const dx = gs.player.x - gs.boss.x, dy = gs.player.y - gs.boss.y, d = Math.hypot(dx, dy) || 1;
      for (let i = -1; i <= 1; i++) { const ang = Math.atan2(dy, dx) + i * 0.22; gs.ebullets.push({ x: gs.boss.x, y: gs.boss.y + gs.boss.h / 2, vx: Math.cos(ang) * 140, vy: Math.sin(ang) * 140, r: 3 }); }
      gs.boss.atkT = 0.8 / fr;
    } else {
      for (let i = 0; i < 3; i++) gs.ebullets.push({ x: rand(20, W - 20), y: gs.boss.y, vx: 0, vy: rand(90, 140), r: 3 });
      gs.boss.atkT = 0.5 / fr;
    }
  }
}

function killBoss() {
  gs.score += 2000 + gs.stageIdx * 1000;
  gs.rings.push({ x: gs.boss.x, y: gs.boss.y, r: 4, life: 0.6, maxLife: 0.6 });
  for (let i = 0; i < 6; i++) setTimeout(() => { if (gs.boss) burst(gs.boss.x + rand(-20, 20), gs.boss.y + rand(-12, 12), C.orange, 14, 140); Audio8.explode(); }, i * 120);
  gs.shake = 14; gs.flash = 1.4;
  gs.boss = null; gs.ebullets = [];
  if (gs.stageIdx >= STAGES.length - 1) {
    setTimeout(() => endGame(true), 1200);
  } else {
    setTimeout(() => {
      gs.score += gs.lives * 250;
      showMsg('SECTOR CLEAR', '+' + (2000 + gs.stageIdx * 1000), 'warping to next sector', 1800, () => { gs.stageIdx++; startStage(); });
      Audio8.clear();
    }, 1100);
  }
}

function spawnWave() {
  const S = STAGES[gs.stageIdx];
  const pattern = gs.waveIdx % 3;
  const count = 4 + gs.waveIdx + gs.stageIdx * 2;
  const shooters = gs.stageIdx > 0 || gs.waveIdx >= 2;
  for (let i = 0; i < count; i++) {
    let type = 'grunt';
    if (shooters && i % 4 === 0) type = 'tank';
    else if (i % 2 === 1) type = 'diver';
    const baseX = pattern === 2 ? (i % 2 === 0 ? -10 : W + 10) : (24 + (i % 6) * ((W - 48) / 5));
    const e = {
      type, x: baseX, y: -20 - (Math.floor(i / 6)) * 22 - i * 4,
      w: type === 'tank' ? 20 : 14, h: type === 'tank' ? 16 : 12,
      hp: type === 'tank' ? 4 : 1, t: rand(0, 6.28), flash: 0,
      vy: (type === 'diver' ? 70 : 46) * S.enemySpeed,
      amp: pattern === 0 ? rand(22, 40) : 0, freq: rand(1.2, 2.2), phase: rand(0, 6.28),
      baseX: clamp(baseX, 16, W - 16),
      shoot: type === 'tank' || (shooters && Math.random() < 0.3),
      shootT: rand(1.2, 3.0), move: pattern === 2 ? (baseX < 0 ? 'swoopR' : 'swoopL') : (pattern === 1 ? 'dive' : 'sine'),
      points: type === 'tank' ? 300 : type === 'diver' ? 150 : 100
    };
    gs.enemies.push(e);
  }
}

function nextWave() {
  const S = STAGES[gs.stageIdx];
  if (gs.waveIdx >= S.waves) { gs.bossWarn = 2.2; Audio8.warn(); return; }
  spawnWave(); gs.waveIdx++; gs.betweenWave = 0;
}

function startStage() {
  const S = STAGES[gs.stageIdx];
  gs.waveIdx = 0;
  showMsg(S.name, 'GET READY', 'incoming hostiles', 1600, () => { nextWave(); });
}

function spawnBoss() {
  const S = STAGES[gs.stageIdx];
  gs.boss = {
    x: W / 2, y: -50, w: 54, h: 36, hp: S.bossHp, maxHp: S.bossHp,
    t: 0, dir: 1, phase: 0, phaseT: 0, flash: 0, entering: true, atkT: 1.2
  };
  Audio8.boss();
}

export function startGame() {
  Audio8.unlock();
  hideAllOverlays();
  resetGameState();
  gs.status = 'playing';
  startStage();
}

function endGame(victory) {
  gs.status = 'end';
  document.getElementById('endBig').textContent = victory ? 'VICTORY!' : 'GAME OVER';
  document.getElementById('endBig').style.color = victory ? C.green : C.red;
  document.getElementById('endScore').textContent = 'SCORE ' + gs.score + (gs.score >= gs.hiScore ? '  NEW HI!' : '');
  if (gs.score > gs.hiScore) gs.hiScore = gs.score;
  show(document.getElementById('ovEnd'));
}

export function togglePause() {
  if (gs.status === 'playing') { gs.status = 'paused'; show(document.getElementById('ovPause')); }
  else if (gs.status === 'paused') { gs.status = 'playing'; hide(document.getElementById('ovPause')); }
}

function rand(a, b) { return a + Math.random() * (b - a); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function dist2(x, y) { return x * x + y * y; }
