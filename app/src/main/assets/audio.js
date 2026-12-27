// Retro Chiptune Audio & SFX Engine
let soundEnabled = true;
let bgmEnabled = true;
let audioCtx = null;
let bgmTimer = null;
let bgmStep = 0;

const BGM_NOTES = [
  220, 0, 261.63, 293.66, 329.63, 0, 293.66, 261.63,
  220, 0, 196.00, 220, 261.63, 0, 196.00, 164.81,
  174.61, 0, 220, 261.63, 293.66, 0, 261.63, 220,
  196.00, 0, 164.81, 196.00, 220, 0, 0, 0
];

function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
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
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    }
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch (e) {}
}

const SFX = {
  step: () => playTone(140, 0.035, 'triangle', 0.025, 90),
  hit: () => playTone(220, 0.08, 'sawtooth', 0.06, 80),
  crit: () => {
    playTone(420, 0.07, 'square', 0.07, 180);
    setTimeout(() => playTone(660, 0.1, 'sawtooth', 0.06, 220), 40);
  },
  fireball: () => playTone(520, 0.22, 'sawtooth', 0.06, 110),
  arrow: () => playTone(760, 0.09, 'triangle', 0.05, 240),
  heal: () => {
    playTone(440, 0.09, 'sine', 0.05);
    setTimeout(() => playTone(587, 0.12, 'sine', 0.05), 70);
  },
  coin: () => {
    playTone(988, 0.06, 'square', 0.04);
    setTimeout(() => playTone(1318, 0.12, 'square', 0.04), 55);
  },
  levelup: () => {
    [440, 554, 659, 880].forEach((n, i) => setTimeout(() => playTone(n, 0.14, 'triangle', 0.06), i * 80));
  },
  stairs: () => {
    [330, 392, 494, 659].forEach((n, i) => setTimeout(() => playTone(n, 0.1, 'sine', 0.04), i * 65));
  },
  hurt: () => playTone(150, 0.14, 'sawtooth', 0.07, 55),
  dead: () => {
    [220, 196, 174, 146].forEach((n, i) => setTimeout(() => playTone(n, 0.22, 'sawtooth', 0.06), i * 160));
  }
};

function startBGM() {
  if (bgmTimer) return;
  bgmTimer = setInterval(() => {
    if (!soundEnabled || !bgmEnabled) return;
    const note = BGM_NOTES[bgmStep % BGM_NOTES.length];
    bgmStep++;
    if (note > 0) {
      playTone(note * 0.5, 0.22, 'triangle', 0.018);
    }
  }, 280);
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  const btn = document.getElementById('btn-sound');
  if (btn) btn.textContent = soundEnabled ? '🔊' : '🔇';
}
