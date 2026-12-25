let audioCtx = null;

function initAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function createNoiseBuffer(duration) {
  const size = Math.floor(audioCtx.sampleRate * duration);
  const buffer = audioCtx.createBuffer(1, size, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function playMarchSound() {
  initAudio();
  const now = audioCtx.currentTime;

  const foot = audioCtx.createOscillator();
  const footGain = audioCtx.createGain();
  foot.type = 'sine';
  foot.frequency.setValueAtTime(105 + Math.random() * 20, now);
  foot.frequency.exponentialRampToValueAtTime(32, now + 0.065);
  footGain.gain.setValueAtTime(0.09, now);
  footGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
  foot.connect(footGain);
  footGain.connect(audioCtx.destination);
  foot.start(now);
  foot.stop(now + 0.065);

  const grit = audioCtx.createBufferSource();
  grit.buffer = createNoiseBuffer(0.05);
  const gritFilter = audioCtx.createBiquadFilter();
  gritFilter.type = 'lowpass';
  gritFilter.frequency.setValueAtTime(650, now);
  const gritGain = audioCtx.createGain();
  gritGain.gain.setValueAtTime(0.04, now);
  gritGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  grit.connect(gritFilter);
  gritFilter.connect(gritGain);
  gritGain.connect(audioCtx.destination);
  grit.start(now);

  const armor = audioCtx.createOscillator();
  const armorGain = audioCtx.createGain();
  armor.type = 'triangle';
  const baseMetal = 1650 + Math.random() * 550;
  armor.frequency.setValueAtTime(baseMetal, now + 0.01);
  armor.frequency.exponentialRampToValueAtTime(baseMetal * 0.72, now + 0.055);
  armorGain.gain.setValueAtTime(0.025, now + 0.01);
  armorGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
  armor.connect(armorGain);
  armorGain.connect(audioCtx.destination);
  armor.start(now + 0.01);
  armor.stop(now + 0.055);
}

function playCaptureSound() {
  initAudio();
  const now = audioCtx.currentTime;

  const fanfare = new Array(
    { freq: 261.63, time: 0.00, dur: 0.11 },
    { freq: 329.63, time: 0.12, dur: 0.11 },
    { freq: 392.00, time: 0.24, dur: 0.11 },
    { freq: 523.25, time: 0.36, dur: 0.38 }
  );

  fanfare.forEach(note => {
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(note.freq, now + note.time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, now + note.time);
    filter.frequency.exponentialRampToValueAtTime(2100, now + note.time + 0.04);
    filter.frequency.exponentialRampToValueAtTime(1200, now + note.time + note.dur);

    gain.gain.setValueAtTime(0.001, now + note.time);
    gain.gain.linearRampToValueAtTime(0.11, now + note.time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + note.time + note.dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now + note.time);
    osc.stop(now + note.time + note.dur);
  });
}
