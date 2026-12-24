let soundEnabled = true;
let audioCtx = null;

function initAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  document.getElementById('btn-sound').textContent = soundEnabled ? '🔊 Звук: ВКЛ' : '🔇 Звук: ВЫКЛ';
}

function createNoiseBuffer(duration) {
  const size = audioCtx.sampleRate * duration;
  const buffer = audioCtx.createBuffer(1, size, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

// Звук бега в доспехах: глухой шаг + металлический лязг лат
function playMarchSound() {
  if (!soundEnabled) return;
  initAudio();
  const now = audioCtx.currentTime;

  // 1. Топот сапога
  const stepOsc = audioCtx.createOscillator();
  const stepGain = audioCtx.createGain();
  stepOsc.type = 'sine';
  stepOsc.frequency.setValueAtTime(95 + Math.random() * 20, now);
  stepOsc.frequency.exponentialRampToValueAtTime(35, now + 0.07);
  stepGain.gain.setValueAtTime(0.08, now);
  stepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
  stepOsc.connect(stepGain);
  stepGain.connect(audioCtx.destination);
  stepOsc.start(now);
  stepOsc.stop(now + 0.07);

  // 2. Металлический лязг доспехов
  const clink = audioCtx.createBufferSource();
  clink.buffer = createNoiseBuffer(0.06);
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(2400 + Math.random() * 900, now);
  filter.Q.setValueAtTime(8, now);

  const clinkGain = audioCtx.createGain();
  clinkGain.gain.setValueAtTime(0.045, now + 0.01);
  clinkGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

  clink.connect(filter);
  filter.connect(clinkGain);
  clinkGain.connect(audioCtx.destination);
  clink.start(now + 0.01);
}

// Звук захвата замка: грохот обрушения каменной стены
function playCaptureSound() {
  if (!soundEnabled) return;
  initAudio();
  const now = audioCtx.currentTime;

  // Грохот падающих камней (фильтрованный шум)
  const rumble = audioCtx.createBufferSource();
  rumble.buffer = createNoiseBuffer(0.55);
  const lowpass = audioCtx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.setValueAtTime(320, now);
  lowpass.frequency.exponentialRampToValueAtTime(65, now + 0.55);

  const rumbleGain = audioCtx.createGain();
  rumbleGain.gain.setValueAtTime(0.32, now);
  rumbleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

  rumble.connect(lowpass);
  lowpass.connect(rumbleGain);
  rumbleGain.connect(audioCtx.destination);
  rumble.start(now);

  // Удар обломков о землю
  const impact = audioCtx.createOscillator();
  const impGain = audioCtx.createGain();
  impact.type = 'sawtooth';
  impact.frequency.setValueAtTime(85, now);
  impact.frequency.exponentialRampToValueAtTime(24, now + 0.35);
  impGain.gain.setValueAtTime(0.22, now);
  impGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
  impact.connect(impGain);
  impGain.connect(audioCtx.destination);
  impact.start(now);
  impact.stop(now + 0.35);
}
