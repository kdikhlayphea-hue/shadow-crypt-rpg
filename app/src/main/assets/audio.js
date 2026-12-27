// Hybrid WAV + Chiptune Audio Engine
let soundEnabled = true;
let audioCtx = null;
let currentBgm = null;
let currentBgmName = '';

function ensureAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function playTone(freq, dur, type = 'square', vol = 0.05, slideTo = null) {
  if (!soundEnabled || freq <= 0) return;
  try {
    ensureAudio();
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch (e) {}
}

function playWavSfx(file, fallbackFn) {
  if (!soundEnabled) return;
  try {
    const a = new Audio('sfx/' + file);
    a.volume = 0.45;
    a.play().catch(() => fallbackFn && fallbackFn());
  } catch (e) {
    if (fallbackFn) fallbackFn();
  }
}

const SFX = {
  step: () => playTone(140, 0.035, 'triangle', 0.025, 90),
  hit: () => playWavSfx('sfx_slash.wav', () => playTone(220, 0.08, 'sawtooth', 0.06, 80)),
  crit: () => playWavSfx('sfx_crit.wav', () => playTone(420, 0.1, 'square', 0.07, 180)),
  fireball: () => playTone(520, 0.22, 'sawtooth', 0.06, 110),
  arrow: () => playTone(760, 0.09, 'triangle', 0.05, 240),
  heal: () => playWavSfx('sfx_heal.wav', () => playTone(520, 0.12, 'sine', 0.05)),
  coin: () => playWavSfx('sfx_coin.wav', () => playTone(988, 0.1, 'square', 0.04)),
  forge: () => playWavSfx('sfx_forge.wav', () => playTone(880, 0.18, 'triangle', 0.06)),
  levelup: () => [440, 554, 659, 880].forEach((n, i) => setTimeout(() => playTone(n, 0.14, 'triangle', 0.06), i * 80)),
  stairs: () => [330, 392, 494, 659].forEach((n, i) => setTimeout(() => playTone(n, 0.1, 'sine', 0.04), i * 65)),
  hurt: () => playTone(150, 0.14, 'sawtooth', 0.07, 55),
  dead: () => [220, 196, 174, 146].forEach((n, i) => setTimeout(() => playTone(n, 0.22, 'sawtooth', 0.06), i * 160))
};

function playBGMTrack(name) {
  if (currentBgmName === name) return;
  currentBgmName = name;
  if (currentBgm) {
    currentBgm.pause();
    currentBgm = null;
  }
  if (!soundEnabled || !name) return;
  try {
    const a = new Audio('sfx/' + name);
    a.loop = true;
    a.volume = 0.28;
    a.play().catch(() => {});
    currentBgm = a;
  } catch (e) {}
}

function startBGM(floor = 1, isBoss = false) {
  if (floor === 0) playBGMTrack('bgm_town.wav');
  else if (isBoss) playBGMTrack('bgm_boss.wav');
  else if (floor <= 3) playBGMTrack('bgm_crypt.wav');
  else if (floor <= 6) playBGMTrack('bgm_cavern.wav');
  else if (floor <= 9) playBGMTrack('bgm_inferno.wav');
  else playBGMTrack('bgm_void.wav');
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  const btn = document.getElementById('btn-sound');
  if (btn) btn.textContent = soundEnabled ? '🔊' : '🔇';
  if (!soundEnabled && currentBgm) {
    currentBgm.pause();
  } else if (soundEnabled && currentBgm) {
    currentBgm.play().catch(() => {});
  } else if (soundEnabled && currentBgmName) {
    const n = currentBgmName;
    currentBgmName = '';
    playBGMTrack(n);
  }
}
