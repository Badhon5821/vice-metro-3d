// VICE METRO 3D — Luxury Radio, V12 Engine, Helicopter Rotor & Weapon Audio
// Owner & Creator: Badhon (Bodiul Alam Badhon)

(function () {
  class ViceAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.masterGain = null;
      this.radioGain = null;
      this.sfxGain = null;

      this.engineOsc = null;
      this.engineSubOsc = null;
      this.engineGain = null;
      this.rotorPhase = 0;

      this.sirenOsc = null;
      this.sirenGain = null;
      this.sirenPhase = 0;

      this.stations = [
        { name: 'SUNSET LOUNGE FM', bpm: 108, root: 196, mode: 'lounge' },
        { name: 'METRO DRIVE FM', bpm: 122, root: 220, mode: 'drive' },
        { name: 'BADHON CLUB VIP', bpm: 128, root: 246.94, mode: 'club' },
        { name: 'RADIO OFF', bpm: 0, root: 0, mode: 'off' },
      ];
      this.stationIndex = 0;
      this.step = 0;
      this.radioTimer = null;
      this.running = false;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.65;
      this.masterGain.connect(this.ctx.destination);

      this.radioGain = this.ctx.createGain();
      this.radioGain.gain.value = 0.2;
      this.radioGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.58;
      this.sfxGain.connect(this.masterGain);

      // Rich dual-oscillator V12 engine / rotor synth
      this.engineOsc = this.ctx.createOscillator();
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 52;

      this.engineSubOsc = this.ctx.createOscillator();
      this.engineSubOsc.type = 'triangle';
      this.engineSubOsc.frequency.value = 26;

      const engineFilter = this.ctx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 290;

      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0;

      this.engineOsc.connect(engineFilter);
      this.engineSubOsc.connect(engineFilter);
      engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.sfxGain);
      this.engineOsc.start();
      this.engineSubOsc.start();

      // Police siren
      this.sirenOsc = this.ctx.createOscillator();
      this.sirenOsc.type = 'triangle';
      this.sirenOsc.frequency.value = 660;
      this.sirenGain = this.ctx.createGain();
      this.sirenGain.gain.value = 0;
      this.sirenOsc.connect(this.sirenGain);
      this.sirenGain.connect(this.sfxGain);
      this.sirenOsc.start();

      this.startRadioLoop();
    }

    setMuted(flag) {
      this.muted = flag;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(flag ? 0 : 0.65, this.ctx.currentTime, 0.04);
      }
    }

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    nextStation() {
      this.stationIndex = (this.stationIndex + 1) % this.stations.length;
      this.step = 0;
      this.startRadioLoop();
      this.playClick();
      return this.stations[this.stationIndex].name;
    }

    getStationName() {
      return this.stations[this.stationIndex].name;
    }

    startRadioLoop() {
      if (this.radioTimer) clearInterval(this.radioTimer);
      const st = this.stations[this.stationIndex];
      if (!st || st.mode === 'off') return;
      const stepMs = (60 / st.bpm / 2) * 1000;
      this.radioTimer = setInterval(() => {
        if (!this.ctx || this.muted || !this.running) return;
        this.playRadioStep(st, this.step++);
      }, stepMs);
    }

    setPlaying(active) {
      this.running = active;
      if (!active && this.ctx) {
        if (this.engineGain) this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
        if (this.sirenGain) this.sirenGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
    }

    playRadioStep(st, step) {
      const now = this.ctx.currentTime;
      const barStep = step % 16;

      const prog =
        st.mode === 'lounge'
          ? [0, 0, 3, 3, -2, -2, -2, -2, -4, -4, -4, -4, -5, -5, -2, -2]
          : st.mode === 'drive'
          ? [0, 0, 0, 0, -4, -4, -4, -4, -2, -2, -2, -2, -5, -5, -5, -5]
          : [0, 0, 7, 0, -2, -2, 5, -2, -4, -4, 3, -4, -5, -5, 2, -5];

      const semi = prog[Math.floor(step / 4) % prog.length];
      const bassFreq = st.root * 0.5 * Math.pow(2, semi / 12);

      const bassOsc = this.ctx.createOscillator();
      const bassFilter = this.ctx.createBiquadFilter();
      const bassGain = this.ctx.createGain();
      bassOsc.type = 'sawtooth';
      bassOsc.frequency.setValueAtTime(bassFreq, now);
      bassFilter.type = 'lowpass';
      bassFilter.frequency.setValueAtTime(barStep % 2 === 0 ? 520 : 340, now);
      bassGain.gain.setValueAtTime(0.18, now);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      bassOsc.connect(bassFilter);
      bassFilter.connect(bassGain);
      bassGain.connect(this.radioGain);
      bassOsc.start(now);
      bassOsc.stop(now + 0.2);

      if (barStep % 4 === 0) {
        const kOsc = this.ctx.createOscillator();
        const kGain = this.ctx.createGain();
        kOsc.type = 'sine';
        kOsc.frequency.setValueAtTime(125, now);
        kOsc.frequency.exponentialRampToValueAtTime(40, now + 0.12);
        kGain.gain.setValueAtTime(0.32, now);
        kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        kOsc.connect(kGain);
        kGain.connect(this.radioGain);
        kOsc.start(now);
        kOsc.stop(now + 0.15);
      }

      if (barStep === 4 || barStep === 12) {
        this.playNoiseHit(now, 0.1, 1500, 0.12, this.radioGain);
      }

      const arpScale = st.mode === 'club' ? [0, 3, 7, 10, 12, 10, 7, 3] : [0, 4, 7, 11, 12, 7, 4, 2];
      if (barStep % 2 === 0) {
        const arpSemi = semi + arpScale[barStep % arpScale.length];
        const arpFreq = st.root * 2 * Math.pow(2, arpSemi / 12);
        const lead = this.ctx.createOscillator();
        const lGain = this.ctx.createGain();
        lead.type = 'triangle';
        lead.frequency.setValueAtTime(arpFreq, now);
        lGain.gain.setValueAtTime(0.045, now);
        lGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        lead.connect(lGain);
        lGain.connect(this.radioGain);
        lead.start(now);
        lead.stop(now + 0.17);
      }
    }

    playNoiseHit(now, duration, filterFreq, volume, dest) {
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = filterFreq;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(volume, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + duration);
      src.connect(filt);
      filt.connect(g);
      g.connect(dest);
      src.start(now);
    }

    updateContinuous(dt, mode, speedAbs, wantedLevel, nitroActive) {
      if (!this.ctx || !this.running) return;
      const now = this.ctx.currentTime;

      if (mode === 'heli') {
        this.rotorPhase += dt * (28 + speedAbs * 0.4);
        const chop = 0.08 + Math.abs(Math.sin(this.rotorPhase)) * 0.1;
        this.engineOsc.frequency.setTargetAtTime(42 + speedAbs * 0.4, now, 0.05);
        this.engineSubOsc.frequency.setTargetAtTime(22, now, 0.05);
        this.engineGain.gain.setTargetAtTime(chop, now, 0.03);
      } else if (mode === 'car' || mode === 'bike') {
        const isBike = mode === 'bike';
        const baseFreq = isBike ? 76 : 48;
        const targetFreq = baseFreq + speedAbs * (isBike ? 4.4 : 2.9) + (nitroActive ? 42 : 0);
        this.engineOsc.frequency.setTargetAtTime(Math.min(targetFreq, 330), now, 0.06);
        this.engineSubOsc.frequency.setTargetAtTime(Math.min(targetFreq * 0.5, 165), now, 0.06);
        this.engineGain.gain.setTargetAtTime(0.11 + Math.min(speedAbs * 0.0028, 0.12), now, 0.08);
      } else {
        this.engineGain.gain.setTargetAtTime(0, now, 0.08);
      }

      if (wantedLevel > 0) {
        this.sirenPhase += dt * (2.6 + wantedLevel * 0.35);
        const wail = 640 + Math.sin(this.sirenPhase) * 240;
        this.sirenOsc.frequency.setTargetAtTime(wail, now, 0.04);
        this.sirenGain.gain.setTargetAtTime(0.065 + wantedLevel * 0.012, now, 0.1);
      } else {
        this.sirenGain.gain.setTargetAtTime(0, now, 0.1);
      }
    }

    playTone(freq, endFreq, dur, type = 'sine', vol = 0.25) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    playClick() {
      this.playTone(620, 880, 0.05, 'triangle', 0.14);
    }

    playHorn() {
      if (!this.ctx || this.muted) return;
      this.playTone(370, 370, 0.24, 'sawtooth', 0.16);
      this.playTone(466, 466, 0.24, 'sawtooth', 0.14);
    }

    playTrafficHorn(distance = 10) {
      if (!this.ctx || this.muted) return;
      const atten = Math.max(0.03, Math.min(1, 1 - distance / 42));
      const base = 330 + (Math.random() * 60 - 30);
      this.playTone(base, base, 0.22, 'sawtooth', 0.12 * atten);
      this.playTone(base * 1.25, base * 1.25, 0.22, 'sawtooth', 0.1 * atten);
    }

    playTireScreech(intensity = 0.7) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const vol = Math.min(0.16, 0.09 * intensity);
      this.playNoiseHit(now, 0.22, 2350, vol, this.sfxGain);
      this.playTone(980, 740, 0.18, 'triangle', vol * 0.55);
    }

    playImpactThud(intensity = 1) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      this.playNoiseHit(now, 0.14, 240, Math.min(0.36, 0.22 * intensity), this.sfxGain);
      this.playTone(135, 42, 0.16, 'sine', Math.min(0.34, 0.22 * intensity));
    }

    playExplosion() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      this.playNoiseHit(now, 0.78, 190, 0.55, this.sfxGain);
      this.playNoiseHit(now + 0.05, 0.55, 580, 0.34, this.sfxGain);
      this.playTone(95, 24, 0.65, 'sawtooth', 0.42);
    }

    playDoor() {
      this.playTone(165, 80, 0.11, 'triangle', 0.25);
    }

    playGunshot(heavy = false) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      this.playNoiseHit(now, heavy ? 0.14 : 0.09, heavy ? 700 : 1200, heavy ? 0.42 : 0.3, this.sfxGain);
      this.playTone(heavy ? 180 : 260, 48, heavy ? 0.12 : 0.08, 'sawtooth', heavy ? 0.28 : 0.2);
    }

    playPunch() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      this.playNoiseHit(now, 0.08, 350, 0.25, this.sfxGain);
      this.playTone(140, 52, 0.09, 'sine', 0.25);
    }

    playCrash(intensity = 1) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      this.playNoiseHit(now, 0.24, 340, Math.min(0.42, 0.2 * intensity), this.sfxGain);
      this.playTone(115, 36, 0.2, 'sawtooth', Math.min(0.32, 0.16 * intensity));
    }

    playCash() {
      this.playTone(880, 1174, 0.1, 'triangle', 0.2);
      setTimeout(() => this.playTone(1174, 1568, 0.16, 'triangle', 0.2), 75);
    }

    playJump() {
      this.playTone(200, 400, 0.11, 'sine', 0.15);
    }

    playMissionPassed() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        setTimeout(() => this.playTone(n, n, idx === 3 ? 0.45 : 0.15, 'triangle', 0.26), idx * 120);
      });
    }

    playPropertyBought() {
      const notes = [440, 554.37, 659.25, 880, 1108.73];
      notes.forEach((n, idx) => {
        setTimeout(() => this.playTone(n, n, 0.24, 'triangle', 0.2), idx * 95);
      });
    }

    playWasted() {
      this.playTone(190, 48, 0.75, 'sawtooth', 0.28);
    }
  }

  window.ViceAudio = new ViceAudio();
})();
