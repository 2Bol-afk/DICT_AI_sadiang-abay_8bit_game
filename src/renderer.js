import { W, H, C, STAGES } from './state.js';

export function drawScene(ctx, gs, dt) {
  const tint = gs.status === 'playing' ? STAGES[gs.stageIdx].tint : '#0c0a26';
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  if (gs.shake > 0) ctx.translate(Math.random() * gs.shake * 0.4 * (Math.random() > 0.5 ? 1 : -1), Math.random() * gs.shake * 0.4 * (Math.random() > 0.5 ? 1 : -1));
  drawStars(ctx, dt);
  if (gs.status === 'playing' || gs.status === 'paused') {
    for (const b of gs.bullets) { px(ctx, b.x - 1, b.y - 4, 2, 6, C.yellow); px(ctx, b.x - 1, b.y - 5, 2, 1, C.white); }
    for (const b of gs.ebullets) { ctx.fillStyle = C.magenta; ctx.fillRect(Math.round(b.x - 2), Math.round(b.y - 2), 4, 4); px(ctx, b.x - 1, b.y - 1, 2, 2, C.white); }
    for (const e of gs.enemies) drawEnemy(ctx, e);
    if (gs.boss) drawBoss(ctx, gs.boss, gs.stageIdx);
    for (const p of gs.parts) { ctx.globalAlpha = clamp(p.life * 2, 0, 1); px(ctx, p.x, p.y, p.sz, p.sz, p.col); }
    ctx.globalAlpha = 1;
    for (const r of gs.rings) { ctx.globalAlpha = clamp(r.life / r.maxLife, 0, 0.6); ctx.strokeStyle = C.orange; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(Math.round(r.x), Math.round(r.y), r.r, 0, 6.28); ctx.stroke(); }
    ctx.globalAlpha = 1;
    for (const p of gs.popups) { ctx.globalAlpha = clamp(p.life * 2, 0, 1); ctx.fillStyle = C.yellow; ctx.font = '7px "Press Start 2P",monospace'; ctx.textAlign = 'center'; ctx.fillText(p.text, Math.round(p.x), Math.round(p.y)); }
    ctx.globalAlpha = 1;
    drawPlayer(ctx, gs);
    if (gs.bossWarn > 0 && Math.floor(gs.bossWarn * 4) % 2 === 0) {
      ctx.fillStyle = C.red;
      ctx.font = '12px "Press Start 2P",monospace';
      ctx.textAlign = 'center';
      ctx.fillText('WARNING', W / 2, H / 2 - 6);
      ctx.font = '7px "Press Start 2P",monospace';
      ctx.fillStyle = C.yellow;
      ctx.fillText('BOSS APPROACHING', W / 2, H / 2 + 10);
    }
    if (gs.boss) {
      px(ctx, 28, 8, W - 56, 6, '#000');
      ctx.fillStyle = '#241f55';
      px(ctx, 28, 8, W - 56, 6, '#241f55');
      px(ctx, 29, 9, (W - 58) * clamp(gs.boss.hp / gs.boss.maxHp, 0, 1), 4, C.red);
    }
  }
  if (gs.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + clamp(gs.flash * 0.5, 0, 0.7) + ')'; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}

const stars = [];
for (let i = 0; i < 70; i++) stars.push({ x: rand(0, W), y: rand(0, H), s: rand(0, 1), v: rand(8, 40) });

function drawStars(ctx, dt) {
  for (const st of stars) {
    st.y += st.v * dt * (0.5 + st.s);
    if (st.y > H) { st.y = 0; st.x = rand(0, W); }
    const c = st.s > 0.66 ? C.white : st.s > 0.33 ? C.cyan : C.purple;
    px(ctx, st.x, st.y, st.s > 0.5 ? 2 : 1, st.s > 0.5 ? 2 : 1, c);
  }
}

function drawPlayer(ctx, gs) {
  if (gs.invuln > 0 && Math.floor(gs.invuln * 16) % 2 === 0) return;
  const x = Math.round(gs.player.x), y = Math.round(gs.player.y), b = gs.player.bank;
  if (gs.shieldActive > 0) {
    const r = 15 + Math.sin(performance.now() / 60) * 1.5;
    ctx.strokeStyle = C.cyan;
    ctx.globalAlpha = 0.5 + Math.sin(performance.now() / 80) * 0.3;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 6.28);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  px(ctx, x - 1, y - 9, 2, 4, C.white);
  px(ctx, x - 2, y - 6, 4, 3, C.yellow);
  px(ctx, x - 3, y - 3, 6, 6, C.cyan);
  px(ctx, x - 2, y - 1, 4, 3, C.blue);
  px(ctx, x - 8 + b, y - 1, 5, 3, C.cyan);
  px(ctx, x + 3 + b, y - 1, 5, 3, C.cyan);
  px(ctx, x - 8 + b, y + 1, 2, 3, C.blue);
  px(ctx, x + 6 + b, y + 1, 2, 3, C.blue);
  const fl = Math.floor(performance.now() / 60) % 2;
  px(ctx, x - 3, y + 6, 2, fl ? 4 : 2, C.orange);
  px(ctx, x + 1, y + 6, 2, fl ? 4 : 2, C.orange);
  px(ctx, x - 3, y + 6, 2, 1, C.yellow);
  px(ctx, x + 1, y + 6, 2, 1, C.yellow);
}

function drawEnemy(ctx, e) {
  const x = Math.round(e.x), y = Math.round(e.y);
  const flash = e.flash > 0;
  if (e.type === 'grunt') {
    const c = flash ? C.white : C.red;
    px(ctx, x - 5, y - 2, 10, 4, c);
    px(ctx, x - 3, y - 5, 6, 3, c);
    px(ctx, x - 2, y + 2, 4, 2, C.orange);
    px(ctx, x - 1, y - 1, 2, 2, C.yellow);
  } else if (e.type === 'diver') {
    const c = flash ? C.white : C.magenta;
    px(ctx, x - 2, y - 6, 4, 12, c);
    px(ctx, x - 5, y - 1, 10, 3, c);
    px(ctx, x - 1, y + 4, 2, 3, C.cyan);
  } else {
    const c = flash ? C.white : C.orange;
    px(ctx, x - 9, y - 4, 18, 9, c);
    px(ctx, x - 6, y - 7, 12, 3, C.red);
    px(ctx, x - 2, y - 1, 4, 4, C.yellow);
    px(ctx, x - 9, y + 4, 4, 3, C.red);
    px(ctx, x + 5, y + 4, 4, 3, C.red);
  }
}

function drawBoss(ctx, b, stageIdx) {
  const x = Math.round(b.x), y = Math.round(b.y);
  const c = b.flash > 0 ? C.white : C.purple;
  const accent = stageIdx === 0 ? C.red : stageIdx === 1 ? C.magenta : C.orange;
  px(ctx, x - 26, y - 6, 52, 18, c);
  px(ctx, x - 20, y - 14, 40, 8, c);
  px(ctx, x - 30, y + 0, 8, 12, accent);
  px(ctx, x + 22, y + 0, 8, 12, accent);
  px(ctx, x - 10, y - 12, 20, 6, accent);
  const blink = Math.floor(b.t * 3) % 6 === 0;
  px(ctx, x - 12, y - 2, 6, 5, blink ? c : C.yellow);
  px(ctx, x + 6, y - 2, 6, 5, blink ? c : C.yellow);
  px(ctx, x - 10, y - 1, 2, 2, C.red);
  px(ctx, x + 8, y - 1, 2, 2, C.red);
  px(ctx, x - 3, y + 4, 6, 6, accent);
  px(ctx, x - 1, y + 6, 2, 2, C.white);
}

export function drawStarsBackground(ctx, gs, dt) {
  drawScene(ctx, gs, dt);
}

function px(ctx, x, y, w, h, col) {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function rand(a, b) { return a + Math.random() * (b - a); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
