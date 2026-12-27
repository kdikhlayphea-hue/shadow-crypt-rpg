// Shadow Crypt RPG — 60fps Pixel Art Roguelike Engine
const MAP_W = 33, MAP_H = 33, TILE = 48;
const T_WALL = 0, T_FLOOR = 1, T_STAIRS = 2, T_CHEST = 3, T_SHRINE = 4, T_TRAP = 5, T_SHOP = 6;

const CLASSES = {
  knight: {
    name: 'อัศวิน', hp: 62, mp: 22, atk: 8, def: 3, crit: 12,
    skill: 'ฟาดโล่', skillCost: 7, pal: 'knight',
    desc: 'HP & เกราะสูง สตั๊นศัตรู 2 เทิร์น + ได้เกราะป้องกัน'
  },
  mage: {
    name: 'จอมเวท', hp: 42, mp: 38, atk: 7, def: 1, crit: 14,
    skill: 'ลูกไฟ', skillCost: 6, pal: 'mage',
    desc: 'ยิงลูกไฟระเบิดระยะไกล 5 ช่อง เผาไหม้ศัตรูรอบข้าง'
  },
  rogue: {
    name: 'นักฆ่า', hp: 48, mp: 26, atk: 9, def: 2, crit: 26,
    skill: 'แทงเงา', skillCost: 7, pal: 'rogue',
    desc: 'คริติคอลสูง พุ่งแทงดาเมจ 2.3x + ติดพิษต่อเนื่อง'
  },
  ranger: {
    name: 'นักธนู', hp: 46, mp: 28, atk: 8, def: 2, crit: 20,
    skill: 'ศรทะลวง', skillCost: 6, pal: 'ranger',
    desc: 'ยิงธนูระยะไกล 6 ช่อง ทะลุเกราะ + โอกาสคริสูง'
  }
};

const ENEMY_TEMPLATES = [
  { key: 'slime', name: 'สไลม์พิษ', hp: 16, atk: 4, def: 0, xp: 12, gold: 5, minF: 1 },
  { key: 'rat', name: 'หนูยักษ์', hp: 20, atk: 5, def: 1, xp: 15, gold: 7, minF: 1 },
  { key: 'skeleton', name: 'นักรบโครงกระดูก', hp: 28, atk: 7, def: 2, xp: 22, gold: 10, minF: 2 },
  { key: 'goblin', name: 'ก็อบลินโจร', hp: 34, atk: 9, def: 2, xp: 28, gold: 14, minF: 3 },
  { key: 'bat', name: 'ค้างคาวดูดเลือด', hp: 30, atk: 11, def: 1, xp: 30, gold: 15, minF: 3 },
  { key: 'orc', name: 'ออร์คจอมโหด', hp: 48, atk: 13, def: 4, xp: 45, gold: 20, minF: 4 },
  { key: 'darkknight', name: 'อัศวินทมิฬ', hp: 64, atk: 16, def: 6, xp: 60, gold: 28, minF: 6 }
];

const BOSS_TEMPLATES = [
  { key: 'boss_skel', name: 'ราชาโครงกระดูก', hp: 110, atk: 15, def: 4, xp: 150, gold: 80 },
  { key: 'boss_orc', name: 'จอมมารออร์ค', hp: 185, atk: 21, def: 6, xp: 260, gold: 140 },
  { key: 'boss_dragon', name: 'มังกรเงามืด', hp: 290, atk: 28, def: 8, xp: 450, gold: 250 }
];

const RARITY = [
  { name: 'ธรรมดา', mult: 1.0, color: '#cbd5e1', tag: '' },
  { name: 'หายาก', mult: 1.35, color: '#38bdf8', tag: '🔵 ' },
  { name: 'มหากาพย์', mult: 1.75, color: '#c084fc', tag: '🟣 ' },
  { name: 'ตำนาน', mult: 2.3, color: '#facc15', tag: '🟡 ' }
];

let state = null;
let particles = [];
let projectiles = [];
let slashes = [];
let floatTexts = [];
let shakeFrames = 0;
let camX = 0, camY = 0;
let animTick = 0;
let lastTime = 0;

function haptic(ms) {
  try { if (window.AndroidBridge) window.AndroidBridge.vibrate(ms); } catch (e) {}
}

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function rollRarity(floor) {
  const r = Math.random() + Math.min(0.25, floor * 0.02);
  if (r > 1.08) return 3;
  if (r > 0.90) return 2;
  if (r > 0.62) return 1;
  return 0;
}

function createItem(floor, forceEquip = false) {
  const tier = Math.max(1, Math.floor((floor + 1) / 2));
  if (!forceEquip && Math.random() < 0.45) {
    const sub = Math.random();
    if (sub < 0.52) return { id: Math.random(), type: 'potion_hp', name: 'ยาฟื้นเลือด', ico: '🧪', val: 26 + tier * 7, price: 20, color: '#fca5a5' };
    if (sub < 0.84) return { id: Math.random(), type: 'potion_mp', name: 'ยาฟื้นมานา', ico: '💧', val: 18 + tier * 5, price: 18, color: '#93c5fd' };
    return { id: Math.random(), type: 'scroll_bolt', name: 'คัมภีร์สายฟ้า', ico: '📜', val: 26 + tier * 9, price: 32, color: '#fde047' };
  }
  const rarIdx = rollRarity(floor);
  const rar = RARITY[rarIdx];
  const eqType = ['weapon', 'armor', 'ring'][rand(0, 2)];
  const bonus = Math.max(1, Math.round((tier + rand(1, 3)) * rar.mult));

  if (eqType === 'weapon') {
    const names = ['มีดสั้น', 'ดาบเหล็ก', 'ขวานศึก', 'ดาบเวท', 'ดาบมังกร'];
    return {
      id: Math.random(), type: 'weapon', rarity: rarIdx, color: rar.color,
      name: `${rar.tag}${names[Math.min(names.length - 1, tier - 1)]} +${bonus}`,
      ico: '⚔️', atk: bonus * 2 + 1, crit: tier * 2 + rarIdx * 3, price: 28 + bonus * 12
    };
  }
  if (eqType === 'armor') {
    const names = ['เกราะหนัง', 'เกราะโซ่', 'เกราะอัศวิน', 'เสื้อคลุมเงา', 'เกราะเทวะ'];
    return {
      id: Math.random(), type: 'armor', rarity: rarIdx, color: rar.color,
      name: `${rar.tag}${names[Math.min(names.length - 1, tier - 1)]} +${bonus}`,
      ico: '🛡️', def: bonus + 1, hp: bonus * 6, price: 28 + bonus * 12
    };
  }
  const names = ['แหวนพลัง', 'แหวนว่องไว', 'แหวนโลหิต', 'แหวนจอมเวท'];
  return {
    id: Math.random(), type: 'ring', rarity: rarIdx, color: rar.color,
    name: `${rar.tag}${names[rand(0, names.length - 1)]} +${bonus}`,
    ico: '💍', atk: bonus, mp: bonus * 4, crit: bonus * 2, price: 32 + bonus * 12
  };
}

function generateFloor(floor) {
  const map = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(T_WALL));
  const explored = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(false));
  const rooms = [];
  const torches = [];

  for (let i = 0; i < 42; i++) {
    const w = rand(5, 8), h = rand(5, 8);
    const x = rand(1, MAP_W - w - 2), y = rand(1, MAP_H - h - 2);
    const overlap = rooms.some(r => x <= r.x + r.w + 1 && x + w + 1 >= r.x && y <= r.y + r.h + 1 && y + h + 1 >= r.y);
    if (!overlap) {
      rooms.push({ x, y, w, h, cx: Math.floor(x + w / 2), cy: Math.floor(y + h / 2) });
      for (let ry = y; ry < y + h; ry++) {
        for (let rx = x; rx < x + w; rx++) map[ry][rx] = T_FLOOR;
      }
      if (Math.random() < 0.75) torches.push({ x: x + 1, y: y });
      if (Math.random() < 0.55) torches.push({ x: x + w - 2, y: y + h - 1 });
    }
  }

  for (let i = 1; i < rooms.length; i++) {
    const a = rooms[i - 1], b = rooms[i];
    let cx = a.cx, cy = a.cy;
    while (cx !== b.cx) { map[cy][cx] = T_FLOOR; cx += cx < b.cx ? 1 : -1; }
    while (cy !== b.cy) { map[cy][cx] = T_FLOOR; cy += cy < b.cy ? 1 : -1; }
  }

  const startRoom = rooms[0];
  const endRoom = rooms[rooms.length - 1];
  map[endRoom.cy][endRoom.cx] = T_STAIRS;

  const enemies = [];
  const isBossFloor = floor % 5 === 0;

  for (let i = 1; i < rooms.length; i++) {
    const r = rooms[i];
    if (i !== rooms.length - 1 && Math.random() < 0.42) map[r.cy][r.cx] = T_CHEST;
    else if (i !== rooms.length - 1 && Math.random() < 0.24) map[r.cy][r.cx] = T_SHRINE;
    else if (i !== rooms.length - 1 && Math.random() < 0.24) map[rand(r.y + 1, r.y + r.h - 2)][rand(r.x + 1, r.x + r.w - 2)] = T_TRAP;

    if (floor % 3 === 0 && i === 1) map[r.cy][r.cx] = T_SHOP;

    const count = rand(1, 2);
    for (let e = 0; e < count; e++) {
      const ex = rand(r.x, r.x + r.w - 1);
      const ey = rand(r.y, r.y + r.h - 1);
      if ((ex === endRoom.cx && ey === endRoom.cy) || enemies.some(m => m.x === ex && m.y === ey)) continue;
      const pool = ENEMY_TEMPLATES.filter(t => t.minF <= floor);
      const tpl = pool[rand(0, pool.length - 1)];
      const scale = 1 + (floor - 1) * 0.24;
      enemies.push({
        id: Math.random(), key: tpl.key,
        x: ex, y: ey, vx: ex, vy: ey, ox: 0, oy: 0, hitTimer: 0,
        name: tpl.name,
        hp: Math.round(tpl.hp * scale), maxHp: Math.round(tpl.hp * scale),
        atk: Math.round(tpl.atk * scale), def: Math.round(tpl.def * scale),
        xp: Math.round(tpl.xp * scale), gold: Math.round(tpl.gold * scale),
        stun: 0, poison: 0, isBoss: false
      });
    }
  }

  if (isBossFloor) {
    const bIdx = Math.min(BOSS_TEMPLATES.length - 1, Math.floor(floor / 5) - 1);
    const bt = BOSS_TEMPLATES[bIdx];
    const scale = 1 + Math.max(0, floor - 5) * 0.16;
    const bx = endRoom.cx, by = Math.max(1, endRoom.cy - 1);
    enemies.push({
      id: Math.random(), key: bt.key,
      x: bx, y: by, vx: bx, vy: by, ox: 0, oy: 0, hitTimer: 0,
      name: bt.name,
      hp: Math.round(bt.hp * scale), maxHp: Math.round(bt.hp * scale),
      atk: Math.round(bt.atk * scale), def: Math.round(bt.def * scale),
      xp: Math.round(bt.xp * scale), gold: Math.round(bt.gold * scale),
      stun: 0, poison: 0, isBoss: true
    });
  }

  const quest = isBossFloor
    ? { text: 'ปราบบอสประจำชั้น!', target: 1, prog: 0, type: 'boss', rewardGold: 80 + floor * 15, done: false }
    : { text: `กำจัดมอนสเตอร์ (${Math.min(5, enemies.length)} ตัว)`, target: Math.min(5, enemies.length), prog: 0, type: 'kill', rewardGold: 35 + floor * 8, done: false };

  return { map, explored, enemies, torches, quest, startX: startRoom.cx, startY: startRoom.cy };
}

function startNewGame(clsKey) {
  const c = CLASSES[clsKey];
  const f = generateFloor(1);
  state = {
    clsKey, floor: 1, maxFloor: 1, kills: 0, turn: 0,
    bestiary: {},
    logs: [`เข้าสู่ ${getBiome(1).name} ในฐานะ ${c.name}!`],
    player: {
      x: f.startX, y: f.startY, vx: f.startX, vy: f.startY, ox: 0, oy: 0, hitTimer: 0,
      name: c.name, pal: c.pal,
      lv: 1, xp: 0, nextXp: 35,
      hp: c.hp, maxHp: c.hp, mp: c.mp, maxMp: c.mp,
      baseAtk: c.atk, baseDef: c.def, baseCrit: c.crit,
      gold: 30, shield: 0,
      weapon: null, armor: null, ring: null,
      inv: [
        { id: Math.random(), type: 'potion_hp', name: 'ยาฟื้นเลือด', ico: '🧪', val: 28, price: 20, color: '#fca5a5' },
        { id: Math.random(), type: 'potion_hp', name: 'ยาฟื้นเลือด', ico: '🧪', val: 28, price: 20, color: '#fca5a5' }
      ]
    },
    dungeon: f,
    shopItems: generateShop(1)
  };
  camX = f.startX * TILE;
  camY = f.startY * TILE;
  revealFog();
  closeModals();
  updateHUD();
  saveGame();
  startBGM();
  SFX.stairs();
}

function generateShop(floor) {
  return [
    createItem(floor, false),
    createItem(floor + 1, true),
    createItem(floor + 1, true),
    { id: Math.random(), type: 'potion_hp', name: 'ยาฟื้นเลือด', ico: '🧪', val: 32 + floor * 4, price: 22, color: '#fca5a5' }
  ];
}

function continueGame() {
  const raw = localStorage.getItem('shadow_crypt_save_v2');
  if (!raw) return;
  state = JSON.parse(raw);
  camX = state.player.x * TILE;
  camY = state.player.y * TILE;
  closeModals();
  updateHUD();
  startBGM();
}

function saveGame() {
  if (!state) return;
  localStorage.setItem('shadow_crypt_save_v2', JSON.stringify(state));
}
window.autoSaveGame = saveGame;

function getStats() {
  const p = state.player;
  const atk = p.baseAtk + (p.weapon?.atk || 0) + (p.ring?.atk || 0);
  const def = p.baseDef + (p.armor?.def || 0);
  const crit = Math.min(80, p.baseCrit + (p.weapon?.crit || 0) + (p.ring?.crit || 0));
  const maxHp = p.maxHp + (p.armor?.hp || 0);
  const maxMp = p.maxMp + (p.ring?.mp || 0);
  return { atk, def, crit, maxHp, maxMp };
}

function addLog(msg) {
  state.logs.push(msg);
  if (state.logs.length > 3) state.logs.shift();
  const box = document.getElementById('log-box');
  if (box) box.innerHTML = state.logs.map(l => `<div class="log-line">${l}</div>`).join('');
}

function spawnParticles(wx, wy, color, count = 10, speed = 2.6) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = (0.4 + Math.random() * 0.9) * speed;
    particles.push({
      x: wx, y: wy,
      vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.5,
      color, size: rand(2, 5), life: rand(16, 28), maxLife: 28
    });
  }
}

function addFloat(gx, gy, text, color = '#fff') {
  floatTexts.push({ x: gx * TILE + TILE / 2, y: gy * TILE + 6, text, color, life: 36 });
}

function revealFog() {
  const { x, y } = state.player;
  const R = 5;
  for (let dy = -R; dy <= R; dy++) {
    for (let dx = -R; dx <= R; dx++) {
      if (dx * dx + dy * dy <= R * R + 2) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < MAP_W && ny < MAP_H) {
          state.dungeon.explored[ny][nx] = true;
        }
      }
    }
  }
}

function playerMove(dx, dy) {
  if (!state || document.querySelector('.modal.open')) return;
  const p = state.player;
  const nx = p.x + dx, ny = p.y + dy;
  if (nx < 0 || ny < 0 || nx >= MAP_W || ny >= MAP_H) return;

  const enemy = state.dungeon.enemies.find(e => e.x === nx && e.y === ny);
  if (enemy) {
    p.ox = dx * 14; p.oy = dy * 14;
    slashes.push({ x: nx * TILE + TILE / 2, y: ny * TILE + TILE / 2, life: 12, color: '#f8fafc', angle: Math.atan2(dy, dx) });
    attackEnemy(enemy, 1.0);
    endTurn();
    return;
  }

  const tile = state.dungeon.map[ny][nx];
  if (tile === T_WALL) return;

  p.x = nx; p.y = ny;
  SFX.step();

  if (tile === T_CHEST) {
    state.dungeon.map[ny][nx] = T_FLOOR;
    const gold = rand(14, 30) + state.floor * 6;
    p.gold += gold;
    const item = createItem(state.floor, Math.random() < 0.5);
    p.inv.push(item);
    addLog(`เปิดหีบสมบัติ! ได้ ${gold} ทอง และ ${item.ico} ${item.name}`);
    addFloat(nx, ny, `+${gold}G`, '#facc15');
    spawnParticles(nx * TILE + TILE / 2, ny * TILE + TILE / 2, '#facc15', 16, 3);
    SFX.coin();
    haptic(25);
  } else if (tile === T_SHRINE) {
    state.dungeon.map[ny][nx] = T_FLOOR;
    const st = getStats();
    p.hp = Math.min(st.maxHp, p.hp + Math.round(st.maxHp * 0.45));
    p.mp = Math.min(st.maxMp, p.mp + Math.round(st.maxMp * 0.5));
    addLog('แท่นบูชาศักดิ์สิทธิ์ฟื้นฟูพลังชีวิตและมานา!');
    addFloat(nx, ny, 'ฟื้นฟู!', '#22d3ee');
    spawnParticles(nx * TILE + TILE / 2, ny * TILE + TILE / 2, '#22d3ee', 18, 2.8);
    SFX.heal();
  } else if (tile === T_TRAP) {
    state.dungeon.map[ny][nx] = T_FLOOR;
    const dmg = Math.max(4, 5 + state.floor * 2);
    damagePlayer(dmg, 'กับดักหนาม');
  } else if (tile === T_SHOP) {
    openShop();
  }

  revealFog();
  endTurn();
}

function playerWait() {
  if (!state || document.querySelector('.modal.open')) return;
  const st = getStats();
  state.player.mp = Math.min(st.maxMp, state.player.mp + 2);
  addLog('พักหายใจ ฟื้นฟู +2 MP');
  endTurn();
}

function attackEnemy(enemy, mult = 1.0, extraEffect = null) {
  const st = getStats();
  const isCrit = Math.random() * 100 < st.crit;
  const dmg = Math.max(1, Math.round((st.atk * mult - enemy.def * 0.5) * (isCrit ? 1.7 : 1) + rand(-1, 2)));
  enemy.hp -= dmg;
  enemy.hitTimer = 8;
  if (extraEffect === 'stun') enemy.stun = 2;
  if (extraEffect === 'poison') enemy.poison = 3;

  addFloat(enemy.x, enemy.y, isCrit ? `💥${dmg}!` : `-${dmg}`, isCrit ? '#facc15' : '#f87171');
  spawnParticles(enemy.x * TILE + TILE / 2, enemy.y * TILE + TILE / 2, isCrit ? '#facc15' : '#ef4444', isCrit ? 16 : 9, 3);
  addLog(`โจมตี ${enemy.name} ${dmg} ดาเมจ${isCrit ? ' (คริติคอล!)' : ''}`);
  isCrit ? SFX.crit() : SFX.hit();
  haptic(isCrit ? 40 : 18);
  if (isCrit) shakeFrames = 6;

  if (enemy.hp <= 0) killEnemy(enemy);
}

function killEnemy(enemy) {
  state.dungeon.enemies = state.dungeon.enemies.filter(e => e.id !== enemy.id);
  state.kills++;
  if (!state.bestiary) state.bestiary = {};
  state.bestiary[enemy.key] = (state.bestiary[enemy.key] || 0) + 1;
  state.player.gold += enemy.gold;
  state.player.xp += enemy.xp;
  spawnParticles(enemy.x * TILE + TILE / 2, enemy.y * TILE + TILE / 2, '#c084fc', 20, 3.5);
  addLog(`กำจัด ${enemy.name}! (+${enemy.xp} XP, +${enemy.gold} ทอง)`);
  addFloat(enemy.x, enemy.y, `+${enemy.xp}XP`, '#38bdf8');
  SFX.coin();

  const q = state.dungeon.quest;
  if (q && !q.done && ((q.type === 'kill') || (q.type === 'boss' && enemy.isBoss))) {
    q.prog = Math.min(q.target, q.prog + 1);
    if (q.prog >= q.target) {
      q.done = true;
      state.player.gold += q.rewardGold;
      addLog(`🏆 ภารกิจสำเร็จ! รับรางวัล +${q.rewardGold} ทอง`);
      SFX.levelup();
    }
  }

  if (enemy.isBoss || Math.random() < 0.28) {
    const drop = createItem(state.floor, enemy.isBoss);
    state.player.inv.push(drop);
    addLog(`ได้รับไอเทม: ${drop.ico} ${drop.name}`);
  }
  checkLevelUp();
}

function checkLevelUp() {
  const p = state.player;
  if (p.xp >= p.nextXp) {
    p.xp -= p.nextXp;
    p.lv++;
    p.nextXp = Math.round(p.nextXp * 1.45);
    const st = getStats();
    p.hp = st.maxHp;
    p.mp = st.maxMp;
    spawnParticles(p.x * TILE + TILE / 2, p.y * TILE + TILE / 2, '#facc15', 26, 3.8);
    SFX.levelup();
    haptic(60);
    openPerkModal();
  }
}

function openPerkModal() {
  const perks = [
    { title: '❤️ กายาเหล็กกล้า', desc: 'Max HP +14 และฟื้น HP เต็ม', apply: () => { state.player.maxHp += 14; state.player.hp = getStats().maxHp; } },
    { title: '⚔️ พลังโจมตีล้นเหลือ', desc: 'ATK พื้นฐาน +3', apply: () => { state.player.baseAtk += 3; } },
    { title: '🛡️ โล่แห่งผู้พิทักษ์', desc: 'DEF พื้นฐาน +2 และ Max HP +6', apply: () => { state.player.baseDef += 2; state.player.maxHp += 6; } },
    { title: '⚡ สัญชาตญาณนักล่า', desc: 'โอกาสคริติคอล +8% และ ATK +1', apply: () => { state.player.baseCrit += 8; state.player.baseAtk += 1; } },
    { title: '🔮 บ่อเกิดมานา', desc: 'Max MP +12 และฟื้น MP เต็ม', apply: () => { state.player.maxMp += 12; state.player.mp = getStats().maxMp; } }
  ];
  const chosen = perks.sort(() => Math.random() - 0.5).slice(0, 3);
  const box = document.getElementById('perk-choices');
  box.innerHTML = '';
  chosen.forEach(pk => {
    const div = document.createElement('div');
    div.className = 'card class-card';
    div.innerHTML = `<div><div style="font-weight:800;font-size:15px">${pk.title}</div><div style="font-size:12px;color:var(--muted);margin-top:3px">${pk.desc}</div></div>`;
    div.onclick = () => {
      pk.apply();
      closeModals();
      updateHUD();
      saveGame();
    };
    box.appendChild(div);
  });
  document.getElementById('perk-modal').classList.add('open');
}

function useSkill() {
  if (!state || document.querySelector('.modal.open')) return;
  const p = state.player;
  const cls = CLASSES[state.clsKey];
  if (p.mp < cls.skillCost) { addLog('มานาไม่พอ!'); return; }

  let target = null, bestDist = 999;
  for (const e of state.dungeon.enemies) {
    const d = Math.abs(e.x - p.x) + Math.abs(e.y - p.y);
    if (d < bestDist) { bestDist = d; target = e; }
  }

  if (state.clsKey === 'mage') {
    if (!target || bestDist > 5) { addLog('ไม่มีศัตรูในระยะเวท (5 ช่อง)'); return; }
    p.mp -= cls.skillCost;
    SFX.fireball();
    projectiles.push({
      x: p.x * TILE + TILE / 2, y: p.y * TILE + TILE / 2,
      tx: target.x * TILE + TILE / 2, ty: target.y * TILE + TILE / 2,
      color: '#f97316', life: 12, maxLife: 12
    });
    attackEnemy(target, 1.95);
    endTurn();
  } else if (state.clsKey === 'ranger') {
    if (!target || bestDist > 6) { addLog('ไม่มีศัตรูในระยะธนู (6 ช่อง)'); return; }
    p.mp -= cls.skillCost;
    SFX.arrow();
    projectiles.push({
      x: p.x * TILE + TILE / 2, y: p.y * TILE + TILE / 2,
      tx: target.x * TILE + TILE / 2, ty: target.y * TILE + TILE / 2,
      color: '#a3e635', life: 10, maxLife: 10
    });
    attackEnemy(target, 1.75);
    endTurn();
  } else {
    if (!target || bestDist > 1) { addLog('ต้องอยู่ติดกับศัตรูเพื่อใช้สกิล!'); return; }
    p.mp -= cls.skillCost;
    slashes.push({ x: target.x * TILE + TILE / 2, y: target.y * TILE + TILE / 2, life: 15, color: state.clsKey === 'knight' ? '#38bdf8' : '#c084fc', angle: 0 });
    if (state.clsKey === 'knight') {
      p.shield += 8;
      attackEnemy(target, 1.5, 'stun');
    } else {
      attackEnemy(target, 2.3, 'poison');
    }
    endTurn();
  }
}

function quickPotion() {
  if (!state || document.querySelector('.modal.open')) return;
  const idx = state.player.inv.findIndex(i => i.type === 'potion_hp');
  if (idx === -1) { addLog('ไม่มียาฟื้นเลือดในกระเป๋า!'); return; }
  useItem(idx);
}

function contextAction() {
  if (!state) return;
  const p = state.player;
  const tile = state.dungeon.map[p.y][p.x];
  if (tile === T_STAIRS) {
    state.floor++;
    state.dungeon = generateFloor(state.floor);
    p.x = state.dungeon.startX; p.y = state.dungeon.startY;
    p.vx = p.x; p.vy = p.y;
    camX = p.x * TILE; camY = p.y * TILE;
    state.shopItems = generateShop(state.floor);
    revealFog();
    addLog(`ลงสู่ชั้น ${state.floor} (${getBiome(state.floor).name})!`);
    SFX.stairs();
    updateHUD();
    saveGame();
  } else if (tile === T_SHOP) {
    openShop();
  } else {
    playerWait();
  }
}

function endTurn() {
  state.turn++;
  const p = state.player;
  if (state.turn % 4 === 0) p.mp = Math.min(getStats().maxMp, p.mp + 1);

  for (const e of [...state.dungeon.enemies]) {
    if (e.poison > 0) {
      e.poison--;
      e.hp -= 5;
      addFloat(e.x, e.y, '-5☠️', '#4ade80');
      if (e.hp <= 0) { killEnemy(e); continue; }
    }
    if (e.stun > 0) { e.stun--; continue; }

    const dist = Math.abs(e.x - p.x) + Math.abs(e.y - p.y);
    if (dist === 1) {
      e.ox = (p.x - e.x) * 12; e.oy = (p.y - e.y) * 12;
      const dmg = Math.max(1, e.atk - Math.floor(getStats().def * 0.7) + rand(-1, 1));
      damagePlayer(dmg, e.name);
    } else if (dist <= 6) {
      const stepX = e.x < p.x ? 1 : (e.x > p.x ? -1 : 0);
      const stepY = e.y < p.y ? 1 : (e.y > p.y ? -1 : 0);
      const tryMoves = Math.abs(e.x - p.x) >= Math.abs(e.y - p.y) ? [[stepX, 0], [0, stepY]] : [[0, stepY], [stepX, 0]];
      for (const [mx, my] of tryMoves) {
        if (mx === 0 && my === 0) continue;
        const tx = e.x + mx, ty = e.y + my;
        if (state.dungeon.map[ty][tx] !== T_WALL && !(tx === p.x && ty === p.y) && !state.dungeon.enemies.some(o => o.x === tx && o.y === ty)) {
          e.x = tx; e.y = ty;
          break;
        }
      }
    }
  }
  updateHUD();
  saveGame();
}

function damagePlayer(dmg, source) {
  const p = state.player;
  if (p.shield > 0) {
    const blocked = Math.min(p.shield, dmg);
    p.shield -= blocked;
    dmg -= blocked;
  }
  p.hp -= dmg;
  p.hitTimer = 8;
  addFloat(p.x, p.y, `-${dmg}`, '#ef4444');
  spawnParticles(p.x * TILE + TILE / 2, p.y * TILE + TILE / 2, '#ef4444', 10, 2.5);
  addLog(`${source} โจมตีคุณ ${dmg} ดาเมจ!`);
  SFX.hurt();
  haptic(35);
  shakeFrames = 5;
  if (p.hp <= 0) { p.hp = 0; gameOver(); }
}

function gameOver() {
  localStorage.removeItem('shadow_crypt_save_v2');
  const best = Math.max(Number(localStorage.getItem('shadow_crypt_best') || 0), state.floor);
  localStorage.setItem('shadow_crypt_best', best);
  document.getElementById('gameover-stats').innerHTML =
    `อาชีพ: <b>${state.player.name}</b><br>` +
    `ไปถึงชั้น: <b>${state.floor}</b> (สถิติสูงสุด: ชั้น ${best})<br>` +
    `เลเวล: <b>${state.player.lv}</b> • กำจัดมอนสเตอร์: <b>${state.kills}</b>`;
  document.getElementById('gameover-modal').classList.add('open');
  SFX.dead();
}

function useItem(idx) {
  const p = state.player;
  const item = p.inv[idx];
  const st = getStats();
  if (item.type === 'potion_hp') {
    p.hp = Math.min(st.maxHp, p.hp + item.val);
    addLog(`ดื่ม ${item.name} ฟื้นฟู +${item.val} HP`);
    addFloat(p.x, p.y, `+${item.val}HP`, '#4ade80');
    spawnParticles(p.x * TILE + TILE / 2, p.y * TILE + TILE / 2, '#4ade80', 14, 2.4);
    p.inv.splice(idx, 1);
    SFX.heal();
  } else if (item.type === 'potion_mp') {
    p.mp = Math.min(st.maxMp, p.mp + item.val);
    addLog(`ดื่ม ${item.name} ฟื้นฟู +${item.val} MP`);
    addFloat(p.x, p.y, `+${item.val}MP`, '#60a5fa');
    spawnParticles(p.x * TILE + TILE / 2, p.y * TILE + TILE / 2, '#60a5fa', 14, 2.4);
    p.inv.splice(idx, 1);
    SFX.heal();
  } else if (item.type === 'scroll_bolt') {
    let hit = 0;
    for (const e of [...state.dungeon.enemies]) {
      if (Math.abs(e.x - p.x) + Math.abs(e.y - p.y) <= 4) {
        e.hp -= item.val;
        addFloat(e.x, e.y, `⚡-${item.val}`, '#facc15');
        spawnParticles(e.x * TILE + TILE / 2, e.y * TILE + TILE / 2, '#facc15', 14, 3);
        hit++;
        if (e.hp <= 0) killEnemy(e);
      }
    }
    addLog(`ใช้คัมภีร์สายฟ้า โดนศัตรู ${hit} ตัว!`);
    p.inv.splice(idx, 1);
    SFX.crit();
  } else {
    const old = p[item.type];
    p[item.type] = item;
    p.inv.splice(idx, 1);
    if (old) p.inv.push(old);
    addLog(`สวมใส่ ${item.ico} ${item.name}`);
    SFX.coin();
  }
  if (document.getElementById('inv-modal').classList.contains('open')) openInventory();
  updateHUD();
  saveGame();
}

function openInventory() {
  const p = state.player;
  const st = getStats();
  document.getElementById('stats-summary').innerHTML =
    `<span>⚔️ ATK: <b>${st.atk}</b></span><span>🛡️ DEF: <b>${st.def}</b></span><span>💥 Crit: <b>${st.crit}%</b></span>`;
  document.getElementById('slot-weapon').innerHTML = `<div>อาวุธ</div><b style="color:${p.weapon?.color || '#fff'}">${p.weapon ? p.weapon.ico + ' ' + p.weapon.name : 'ไม่มี'}</b>`;
  document.getElementById('slot-armor').innerHTML = `<div>เกราะ</div><b style="color:${p.armor?.color || '#fff'}">${p.armor ? p.armor.ico + ' ' + p.armor.name : 'ไม่มี'}</b>`;
  document.getElementById('slot-ring').innerHTML = `<div>แหวน</div><b style="color:${p.ring?.color || '#fff'}">${p.ring ? p.ring.ico + ' ' + p.ring.name : 'ไม่มี'}</b>`;

  const list = document.getElementById('inv-list');
  if (p.inv.length === 0) {
    list.innerHTML = '<div style="text-align:center;color:var(--muted);padding:20px">กระเป๋าว่างเปล่า</div>';
  } else {
    list.innerHTML = '';
    p.inv.forEach((it, idx) => {
      const row = document.createElement('div');
      row.className = 'item-row';
      const actionTxt = (it.type.startsWith('potion') || it.type.startsWith('scroll')) ? 'ใช้' : 'สวมใส่';
      row.innerHTML = `<div><b style="color:${it.color || '#fff'}">${it.ico} ${it.name}</b></div><button class="btn sm">${actionTxt}</button>`;
      row.querySelector('button').onclick = () => useItem(idx);
      list.appendChild(row);
    });
  }
  document.getElementById('inv-modal').classList.add('open');
}

function openShop() {
  document.getElementById('shop-gold').textContent = `🪙 ทองของคุณ: ${state.player.gold}`;
  const list = document.getElementById('shop-list');
  list.innerHTML = '';
  state.shopItems.forEach((it, idx) => {
    const row = document.createElement('div');
    row.className = 'item-row';
    row.innerHTML = `<div><b style="color:${it.color || '#fff'}">${it.ico} ${it.name}</b><div style="font-size:11px;color:var(--gold)">ราคา ${it.price} ทอง</div></div><button class="btn sm">ซื้อ</button>`;
    row.querySelector('button').onclick = () => {
      if (state.player.gold < it.price) { addLog('ทองไม่พอ!'); return; }
      state.player.gold -= it.price;
      state.player.inv.push(it);
      state.shopItems.splice(idx, 1);
      SFX.coin();
      openShop();
      updateHUD();
    };
    list.appendChild(row);
  });
  if (state.shopItems.length === 0) list.innerHTML = '<div style="color:var(--muted);text-align:center">สินค้าหมดแล้ว!</div>';
  document.getElementById('shop-modal').classList.add('open');
}

function openMenu() { document.getElementById('menu-modal').classList.add('open'); }
function closeModals() { document.querySelectorAll('.modal').forEach(m => m.classList.remove('open')); }

function openBlacksmith() {
  if (!state) return;
  closeModals();
  const p = state.player;
  document.getElementById('forge-gold').textContent = `🪙 ทองของคุณ: ${p.gold}`;
  const list = document.getElementById('forge-list');
  list.innerHTML = '';
  const slots = [
    { key: 'weapon', label: 'อาวุธ' },
    { key: 'armor', label: 'เกราะ' },
    { key: 'ring', label: 'แหวน' }
  ];
  slots.forEach(s => {
    const eq = p[s.key];
    const row = document.createElement('div');
    row.className = 'item-row';
    if (!eq) {
      row.innerHTML = `<div><span style="color:var(--muted)">${s.label}: ยังไม่ได้สวมใส่</span></div>`;
    } else {
      const lv = eq.forgeLv || 0;
      const cost = 35 + lv * 25;
      row.innerHTML = `<div><b style="color:${eq.color || '#fff'}">${eq.ico} ${eq.name} (ตีบวก +${lv})</b><div style="font-size:11px;color:var(--gold)">ค่าตีบวก: ${cost} ทอง</div></div><button class="btn sm">⚒️ ตีบวก</button>`;
      row.querySelector('button').onclick = () => {
        if (p.gold < cost) { addLog('ทองไม่พอสำหรับตีบวก!'); return; }
        p.gold -= cost;
        eq.forgeLv = lv + 1;
        if (eq.atk) eq.atk += 2;
        if (eq.def) eq.def += 1;
        if (eq.hp) eq.hp += 6;
        if (eq.mp) eq.mp += 4;
        SFX.forge();
        haptic(45);
        addLog(`⚒️ ตีบวก ${eq.name} สำเร็จเป็น +${eq.forgeLv}!`);
        openBlacksmith();
        updateHUD();
        saveGame();
      };
    }
    list.appendChild(row);
  });
  document.getElementById('forge-modal').classList.add('open');
}

function openBestiary() {
  if (!state) return;
  closeModals();
  const b = state.bestiary || {};
  const list = document.getElementById('bestiary-list');
  list.innerHTML = '';
  const all = [...ENEMY_TEMPLATES, ...BOSS_TEMPLATES];
  all.forEach(m => {
    const kills = b[m.key] || 0;
    const row = document.createElement('div');
    row.className = 'item-row';
    row.innerHTML = `<div><b>${kills > 0 ? m.name : '??? (ยังไม่เคยปราบ)'}</b><div style="font-size:11px;color:var(--muted)">HP ${m.hp} • ATK ${m.atk} • DEF ${m.def}</div></div><span class="badge">💀 ${kills}</span>`;
    list.appendChild(row);
  });
  document.getElementById('bestiary-modal').classList.add('open');
}

function returnToTitle() {
  closeModals();
  refreshTitleScreen();
  document.getElementById('title-modal').classList.add('open');
}

function refreshTitleScreen() {
  const best = localStorage.getItem('shadow_crypt_best');
  document.getElementById('best-score').textContent = best ? `🏆 สถิติสูงสุด: ดันเจี้ยนชั้น ${best}` : '';
  document.getElementById('btn-continue').style.display = localStorage.getItem('shadow_crypt_save_v2') ? 'block' : 'none';
}

function updateHUD() {
  if (!state) return;
  const p = state.player;
  const st = getStats();
  const cls = CLASSES[state.clsKey];
  document.getElementById('hud-floor').textContent = `🏰 ชั้น ${state.floor}`;
  document.getElementById('hud-lv').textContent = `⭐ Lv.${p.lv}`;
  document.getElementById('hud-gold').textContent = `🪙 ${p.gold}`;
  document.getElementById('hud-hp-txt').textContent = `${p.hp}/${st.maxHp}`;
  document.getElementById('hud-mp-txt').textContent = `${p.mp}/${st.maxMp}`;
  document.getElementById('hud-hp-bar').style.width = `${Math.max(0, (p.hp / st.maxHp) * 100)}%`;
  document.getElementById('hud-mp-bar').style.width = `${Math.max(0, (p.mp / st.maxMp) * 100)}%`;
  document.getElementById('hud-xp-bar').style.width = `${Math.min(100, (p.xp / p.nextXp) * 100)}%`;

  const q = state.dungeon.quest;
  const qEl = document.getElementById('quest-badge');
  if (qEl && q) {
    qEl.textContent = q.done ? `✅ ${q.text}` : `📜 ${q.text} (${q.prog}/${q.target})`;
    qEl.style.color = q.done ? '#4ade80' : '#fde047';
  }

  document.getElementById('skill-name').textContent = `${cls.skill} (${cls.skillCost})`;
  const pots = p.inv.filter(i => i.type === 'potion_hp').length;
  document.getElementById('potion-count').textContent = `ยาเลือด (${pots})`;

  const tile = state.dungeon.map[p.y][p.x];
  const ctxBtn = document.getElementById('btn-context');
  if (tile === T_STAIRS) {
    ctxBtn.className = 'act-btn stairs';
    document.getElementById('ctx-ico').textContent = '🪜';
    document.getElementById('ctx-label').textContent = 'ลงชั้นถัดไป';
  } else if (tile === T_SHOP) {
    ctxBtn.className = 'act-btn stairs';
    document.getElementById('ctx-ico').textContent = '🧙';
    document.getElementById('ctx-label').textContent = 'ร้านค้า';
  } else {
    ctxBtn.className = 'act-btn';
    document.getElementById('ctx-ico').textContent = '⏳';
    document.getElementById('ctx-label').textContent = 'รอ/ฟื้นMP';
  }

  const boss = state.dungeon.enemies.find(e => e.isBoss);
  const bossBar = document.getElementById('boss-bar');
  if (boss && state.dungeon.explored[boss.y][boss.x]) {
    bossBar.style.display = 'block';
    document.getElementById('boss-name').textContent = `💀 ${boss.name}`;
    document.getElementById('boss-hp-txt').textContent = `${boss.hp}/${boss.maxHp}`;
    document.getElementById('boss-hp-fill').style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
  } else {
    bossBar.style.display = 'none';
  }
}

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  const wrap = canvas.parentElement;
  canvas.width = wrap.clientWidth;
  canvas.height = wrap.clientHeight;
}
window.addEventListener('resize', resizeCanvas);

function gameLoop(ts) {
  animTick++;
  if (state) {
    updateAnimations();
    renderFrame();
  }
  requestAnimationFrame(gameLoop);
}

function updateAnimations() {
  const p = state.player;
  // Smooth lerp for player & enemies
  p.vx += (p.x - p.vx) * 0.34;
  p.vy += (p.y - p.vy) * 0.34;
  p.ox *= 0.72; p.oy *= 0.72;
  if (p.hitTimer > 0) p.hitTimer--;

  const targetCamX = p.vx * TILE + TILE / 2;
  const targetCamY = p.vy * TILE + TILE / 2;
  camX += (targetCamX - camX) * 0.18;
  camY += (targetCamY - camY) * 0.18;

  for (const e of state.dungeon.enemies) {
    e.vx += (e.x - e.vx) * 0.3;
    e.vy += (e.y - e.vy) * 0.3;
    e.ox *= 0.72; e.oy *= 0.72;
    if (e.hitTimer > 0) e.hitTimer--;
  }
}

function renderFrame() {
  const W = canvas.width, H = canvas.height;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#06070c';
  ctx.fillRect(0, 0, W, H);

  const p = state.player;
  const biome = getBiome(state.floor);
  const frame = Math.floor(animTick / 22) % 2;
  const sx = shakeFrames > 0 ? rand(-5, 5) : 0;
  const sy = shakeFrames > 0 ? rand(-5, 5) : 0;
  if (shakeFrames > 0) shakeFrames--;

  ctx.save();
  ctx.translate(Math.round(W / 2 - camX + sx), Math.round(H / 2 - camY + sy));

  // Visible viewport bounds
  const startX = Math.max(0, Math.floor((camX - W / 2) / TILE) - 1);
  const endX = Math.min(MAP_W - 1, Math.ceil((camX + W / 2) / TILE) + 1);
  const startY = Math.max(0, Math.floor((camY - H / 2) / TILE) - 1);
  const endY = Math.min(MAP_H - 1, Math.ceil((camY + H / 2) / TILE) + 1);

  for (let y = startY; y <= endY; y++) {
    for (let x = startX; x <= endX; x++) {
      if (!state.dungeon.explored[y][x]) continue;
      const dist = Math.hypot(x - p.x, y - p.y);
      const visible = dist <= 5.8;
      const t = state.dungeon.map[y][x];
      const px = x * TILE, py = y * TILE;

      if (t === T_WALL) {
        ctx.fillStyle = visible ? biome.wallFront : biome.wallDark;
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = visible ? biome.wallTop : '#111524';
        ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 12);
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(px, py + TILE - 8, TILE, 8);
      } else {
        ctx.fillStyle = visible ? ((x + y) % 2 === 0 ? biome.floorA : biome.floorB) : '#090b12';
        ctx.fillRect(px, py, TILE, TILE);
        ctx.strokeStyle = biome.floorLine;
        ctx.strokeRect(px + 0.5, py + 0.5, TILE - 1, TILE - 1);
      }

      if (visible) {
        if (t === T_STAIRS) {
          const pulse = 0.25 + Math.sin(animTick * 0.12) * 0.12;
          ctx.fillStyle = `rgba(250, 204, 21, ${pulse})`;
          ctx.fillRect(px + 4, py + 4, TILE - 8, TILE - 8);
          ctx.fillStyle = '#eab308';
          for (let s = 0; s < 4; s++) ctx.fillRect(px + 10 + s * 2, py + 10 + s * 7, TILE - 20 - s * 4, 4);
        } else if (t === T_CHEST) {
          const sp = getPixelSprite('chest_0', 'chest', 3);
          if (sp) ctx.drawImage(sp, px, py);
        } else if (t === T_SHRINE) {
          const sp = getPixelSprite('shrine_0', 'shrine', 3);
          if (sp) ctx.drawImage(sp, px, py - Math.sin(animTick * 0.1) * 2);
        } else if (t === T_TRAP) {
          ctx.fillStyle = '#991b1b';
          ctx.fillRect(px + 10, py + 14, 6, 12);
          ctx.fillRect(px + 21, py + 10, 6, 16);
          ctx.fillRect(px + 32, py + 14, 6, 12);
        } else if (t === T_SHOP) {
          const sp = getPixelSprite('merchant_0', 'merchant', 3);
          if (sp) ctx.drawImage(sp, px, py);
        }
      }
    }
  }

  // Flickering wall torches
  for (const tc of state.dungeon.torches) {
    if (!state.dungeon.explored[tc.y]?.[tc.x]) continue;
    if (Math.hypot(tc.x - p.x, tc.y - p.y) > 6.5) continue;
    const tx = tc.x * TILE + TILE / 2, ty = tc.y * TILE + 12;
    const flick = 56 + Math.sin(animTick * 0.3 + tc.x) * 8;
    const g = ctx.createRadialGradient(tx, ty, 4, tx, ty, flick);
    g.addColorStop(0, biome.torchColor);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(tx - flick, ty - flick, flick * 2, flick * 2);
    ctx.fillStyle = animTick % 12 < 6 ? '#facc15' : '#f97316';
    ctx.fillRect(tx - 3, ty - 4, 6, 8);
  }

  // Enemies
  for (const e of state.dungeon.enemies) {
    if (Math.hypot(e.x - p.x, e.y - p.y) > 5.8) continue;
    const ex = Math.round(e.vx * TILE + e.ox);
    const ey = Math.round(e.vy * TILE + e.oy);
    const sp = getPixelSprite(`${e.key}_${frame}`, e.key, 3);
    if (sp) {
      if (e.hitTimer > 0) {
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ex + 6, ey + 6, TILE - 12, TILE - 12);
        ctx.globalAlpha = 1;
      }
      ctx.drawImage(sp, ex, ey);
    }
    // HP Bar
    ctx.fillStyle = '#090a10';
    ctx.fillRect(ex + 6, ey - 4, TILE - 12, 5);
    ctx.fillStyle = e.isBoss ? '#facc15' : '#ef4444';
    ctx.fillRect(ex + 6, ey - 4, (TILE - 12) * Math.max(0, e.hp / e.maxHp), 5);
  }

  // Player Torchlight Aura
  const ppx = Math.round(p.vx * TILE + p.ox);
  const ppy = Math.round(p.vy * TILE + p.oy);
  const pAura = ctx.createRadialGradient(ppx + TILE / 2, ppy + TILE / 2, 8, ppx + TILE / 2, ppy + TILE / 2, TILE * 3.2);
  pAura.addColorStop(0, 'rgba(168, 85, 247, 0.22)');
  pAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = pAura;
  ctx.fillRect(ppx - TILE * 3, ppy - TILE * 3, TILE * 7, TILE * 7);

  // Player Pixel Sprite
  const pSprite = getPixelSprite(`${state.clsKey}_${frame}`, state.clsKey, 3);
  if (pSprite) {
    if (p.hitTimer > 0) ctx.globalAlpha = 0.6;
    ctx.drawImage(pSprite, ppx, ppy);
    ctx.globalAlpha = 1;
  }

  // Projectiles
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];
    const t = 1 - pr.life / pr.maxLife;
    const cx = pr.x + (pr.tx - pr.x) * t;
    const cy = pr.y + (pr.ty - pr.y) * t;
    ctx.fillStyle = pr.color;
    ctx.fillRect(cx - 5, cy - 5, 10, 10);
    spawnParticles(cx, cy, pr.color, 2, 1.2);
    pr.life--;
    if (pr.life <= 0) projectiles.splice(i, 1);
  }

  // Weapon Slash Arcs
  for (let i = slashes.length - 1; i >= 0; i--) {
    const sl = slashes[i];
    ctx.strokeStyle = sl.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(sl.x, sl.y, 18 + (15 - sl.life), sl.angle - 1.1, sl.angle + 1.1);
    ctx.stroke();
    sl.life--;
    if (sl.life <= 0) slashes.splice(i, 1);
  }

  // Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    ctx.globalAlpha = pt.life / pt.maxLife;
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.08;
    pt.life--;
    if (pt.life <= 0) particles.splice(i, 1);
  }
  ctx.globalAlpha = 1;

  // Floating Texts
  for (let i = floatTexts.length - 1; i >= 0; i--) {
    const f = floatTexts[i];
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#000';
    ctx.fillText(f.text, f.x + 1, f.y - (36 - f.life) * 0.65 + 1);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - (36 - f.life) * 0.65);
    f.life--;
    if (f.life <= 0) floatTexts.splice(i, 1);
  }

  ctx.restore();

  // Minimap
  const mmSize = 3;
  const mmX = W - MAP_W * mmSize - 8, mmY = 8;
  ctx.fillStyle = 'rgba(8, 10, 16, 0.78)';
  ctx.fillRect(mmX - 3, mmY - 3, MAP_W * mmSize + 6, MAP_H * mmSize + 6);
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      if (!state.dungeon.explored[y][x]) continue;
      const t = state.dungeon.map[y][x];
      if (t === T_WALL) continue;
      ctx.fillStyle = t === T_STAIRS ? '#facc15' : (t === T_SHOP ? '#38bdf8' : '#475569');
      ctx.fillRect(mmX + x * mmSize, mmY + y * mmSize, mmSize, mmSize);
    }
  }
  ctx.fillStyle = '#a855f7';
  ctx.fillRect(mmX + p.x * mmSize, mmY + p.y * mmSize, mmSize, mmSize);
}

// Swipe & Keyboard controls
let touchStartX = 0, touchStartY = 0;
canvas.addEventListener('touchstart', e => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
}, { passive: true });
canvas.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.hypot(dx, dy) > 26) {
    if (Math.abs(dx) > Math.abs(dy)) playerMove(dx > 0 ? 1 : -1, 0);
    else playerMove(0, dy > 0 ? 1 : -1);
  }
}, { passive: true });

window.addEventListener('keydown', e => {
  if (e.key === 'ArrowUp' || e.key === 'w') playerMove(0, -1);
  else if (e.key === 'ArrowDown' || e.key === 's') playerMove(0, 1);
  else if (e.key === 'ArrowLeft' || e.key === 'a') playerMove(-1, 0);
  else if (e.key === 'ArrowRight' || e.key === 'd') playerMove(1, 0);
  else if (e.key === ' ') playerWait();
});

window.onAndroidBack = function() {
  const openModal = document.querySelector('.modal.open:not(#title-modal):not(#gameover-modal)');
  if (openModal) { closeModals(); return true; }
  return false;
};

refreshTitleScreen();
resizeCanvas();
requestAnimationFrame(gameLoop);
