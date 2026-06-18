export const W = 256;
export const H = 320;

export const C = {
  void: '#070617', cyan: '#34e6e6', magenta: '#ff3c7e', yellow: '#ffd23f',
  green: '#46f06a', red: '#ff4848', blue: '#3a5bdb', orange: '#ff8e2b',
  white: '#f4f4f8', gray: '#8a8fc0', dark: '#0d0b2b', purple: '#6a4bd0'
};

export const LABELS = ['shoot', 'block', 'left', 'right'];
export const IMG_SIZE = 224;
export const SHIELD_DUR = 1.6;
export const SHIELD_COOLDOWN = 3.6;

export const STAGES = [
  { name: 'SECTOR 1', tint: '#101a3a', waves: 4, bossHp: 60,  enemySpeed: 1.0,  fireRate: 1.0 },
  { name: 'SECTOR 2', tint: '#231038', waves: 5, bossHp: 95,  enemySpeed: 1.25, fireRate: 1.4 },
  { name: 'SECTOR 3', tint: '#2a0f1f', waves: 6, bossHp: 140, enemySpeed: 1.5,  fireRate: 1.9 },
];

export const CONF_THRESH = { shoot: 0.50, block: 0.50, left: 0.60, right: 0.60 };

export const gs = {
  status: 'loading',
  player: null,
  bullets: [],
  ebullets: [],
  enemies: [],
  parts: [],
  boss: null,
  powerups: [],
  popups: [],
  rings: [],
  score: 0,
  hiScore: 0,
  lives: 3,
  stageIdx: 0,
  waveIdx: 0,
  waveTimer: 0,
  spawning: false,
  betweenWave: 0,
  shake: 0,
  flash: 0,
  freezeT: 0,
  invuln: 0,
  shieldActive: 0,
  shieldCool: 0,
  fireTimer: 0,
  bossWarn: 0,
};

export function resetGameState() {
  gs.player = { x: W / 2, y: H - 40, w: 16, h: 14, bank: 0 };
  gs.bullets = [];
  gs.ebullets = [];
  gs.enemies = [];
  gs.parts = [];
  gs.boss = null;
  gs.powerups = [];
  gs.popups = [];
  gs.rings = [];
  gs.score = 0;
  gs.lives = 3;
  gs.stageIdx = 0;
  gs.waveIdx = 0;
  gs.waveTimer = 0;
  gs.invuln = 0;
  gs.shieldActive = 0;
  gs.shieldCool = 0;
  gs.fireTimer = 0;
  gs.bossWarn = 0;
  gs.spawning = false;
  gs.freezeT = 0;
  gs.shake = 0;
  gs.flash = 0;
  gs.betweenWave = 0;
}
