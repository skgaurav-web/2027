/* Fireworks, Confetti Cannons, Ambient Sky & Web Audio Celebration SFX */
(function () {
  'use strict';

  const PALETTES = [
    ['#fff3b0', '#f7c948', '#f08c2e'],           // Champagne Gold
    ['#ffd1e3', '#ff6fa5', '#c83e88'],           // Rose Gold & Berry
    ['#e5d9ff', '#9f7aea', '#5a67d8'],           // Royal Violet
    ['#d7fff8', '#5ce1e6', '#38bdf8'],           // Aurora Cyan
    ['#fff6d6', '#ff9f43', '#ff5e57'],           // Sunset Coral
    ['#e8ffe9', '#4ade80', '#facc15'],           // Emerald Spark
  ];

  const CONFETTI_COLORS = [
    '#f7d060', '#fff0b3', '#ff6b9d', '#a78bfa',
    '#5ce1e6', '#4ade80', '#fb923c', '#ffffff',
  ];

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /* Lightweight synthesized celebration sound effects (no external audio files needed) */
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.noiseBuffer = null;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (!this.noiseBuffer && this.ctx) {
        const sr = this.ctx.sampleRate;
        const len = Math.floor(sr * 1.2);
        const buffer = this.ctx.createBuffer(1, len, sr);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buffer;
      }
      return this.ctx;
    }

    unlock() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        gain.gain.value = 0.0001;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.02);
      } catch (_) {}
    }

    setEnabled(val) {
      this.enabled = Boolean(val);
    }

    playTick(finalThree = false) {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = finalThree ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(finalThree ? 880 : 620, now);
      osc.frequency.exponentialRampToValueAtTime(finalThree ? 440 : 280, now + 0.08);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(finalThree ? 0.12 : 0.07, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    }

    playPop() {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;

      // Cork pop sine sweep
      const osc = ctx.createOscillator();
      const popGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.04);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.11);
      popGain.gain.setValueAtTime(0.0001, now);
      popGain.gain.linearRampToValueAtTime(0.18, now + 0.006);
      popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      osc.connect(popGain);
      popGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);

      // Confetti burst fizz
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(2200, now);
        filter.Q.value = 0.7;
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.0001, now);
        nGain.gain.linearRampToValueAtTime(0.12, now + 0.01);
        nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
        src.connect(filter);
        filter.connect(nGain);
        nGain.connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.26);
      }
    }

    playFireworkBoom(strength = 1) {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const bGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.34);
      bGain.gain.setValueAtTime(0.0001, now);
      bGain.gain.linearRampToValueAtTime(0.11 * Math.min(strength, 1.3), now + 0.015);
      bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
      osc.connect(bGain);
      bGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);

      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1500, now);
        filter.frequency.exponentialRampToValueAtTime(260, now + 0.55);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.0001, now);
        nGain.gain.linearRampToValueAtTime(0.08 * Math.min(strength, 1.2), now + 0.02);
        nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
        src.connect(filter);
        filter.connect(nGain);
        nGain.connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.65);
      }
    }

    playFanfare() {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1174.66]; // Cmaj9 sparkle
      notes.forEach((freq, i) => {
        const t = now + i * 0.075;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.09, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 1.2);
      });
    }

    playChime() {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const sparkleNotes = [1046.5, 1318.5, 1567.98, 2093.0];
      sparkleNotes.forEach((freq, i) => {
        const t = now + i * 0.045;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.055, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.52);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.55);
      });
    }
  }

  /* Visual Canvas Engine */
  class CelebrationFX {
    constructor(ambientCanvas, fxCanvas) {
      this.ambientCanvas = ambientCanvas;
      this.ambientCtx = ambientCanvas.getContext('2d');
      this.fxCanvas = fxCanvas;
      this.fxCtx = fxCanvas.getContext('2d');
      this.sfx = new SoundFX();

      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.stars = [];
      this.embers = [];
      this.snowflakes = [];
      this.trails = [];
      this.rockets = [];
      this.sparks = [];
      this.confetti = [];
      this.shockwaves = [];

      this.celebrating = false;
      this.ambientSparksEnabled = true;
      this.snowLevel = 'cozy'; // off | light | cozy | blizzard
      this.interactiveMode = true;
      this.windBoost = 0;
      this.pointer = { x: -9999, y: -9999, active: false };
      this.intensity = 'party'; // calm | party | grand
      this.nextRocketAt = 0;
      this.nextCannonAt = 0;
      this.lastTime = 0;
      this.rafId = null;

      this.handleResize();
      window.addEventListener('resize', () => this.handleResize());
      this.initAmbient();
      this.startLoop();
    }

    getIntensityConfig() {
      if (this.intensity === 'calm') {
        return { rocketMin: 900, rocketMax: 1650, cannonInterval: 7000, sparkCount: 54, confettiCount: 44 };
      }
      if (this.intensity === 'grand') {
        return { rocketMin: 240, rocketMax: 520, cannonInterval: 3400, sparkCount: 92, confettiCount: 86 };
      }
      return { rocketMin: 440, rocketMax: 920, cannonInterval: 4800, sparkCount: 72, confettiCount: 64 };
    }

    handleResize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      for (const canvas of [this.ambientCanvas, this.fxCanvas]) {
        canvas.width = Math.floor(this.width * this.dpr);
        canvas.height = Math.floor(this.height * this.dpr);
        canvas.style.width = `${this.width}px`;
        canvas.style.height = `${this.height}px`;
      }
      this.ambientCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.fxCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.initAmbient();
    }

    initAmbient() {
      const starCount = Math.min(180, Math.floor((this.width * this.height) / 9000));
      this.stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height * 0.85,
        r: rand(0.6, 1.9),
        phase: rand(0, Math.PI * 2),
        speed: rand(0.6, 1.9),
      }));

      const emberCount = Math.min(34, Math.floor(this.width / 42));
      this.embers = Array.from({ length: emberCount }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: rand(1.2, 3.2),
        vy: rand(-14, -4),
        vx: rand(-8, 8),
        alpha: rand(0.15, 0.55),
        hue: Math.random() > 0.35 ? '244, 203, 104' : '255, 130, 180',
      }));

      this.initSnow();
    }

    initSnow() {
      const counts = { off: 0, light: 65, cozy: 145, blizzard: 280 };
      const target = counts[this.snowLevel] || 0;
      this.snowflakes = Array.from({ length: target }, () => {
        const layer = Math.random() < 0.5 ? 0 : (Math.random() < 0.72 ? 1 : 2);
        return {
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          layer,
          r: layer === 0 ? rand(0.9, 1.8) : layer === 1 ? rand(1.8, 3.1) : rand(3.2, 5.2),
          vy: layer === 0 ? rand(22, 42) : layer === 1 ? rand(44, 78) : rand(68, 118),
          vx: rand(-16, 16),
          driftPhase: rand(0, Math.PI * 2),
          driftSpeed: rand(0.8, 2.2),
          alpha: layer === 0 ? rand(0.28, 0.55) : layer === 1 ? rand(0.5, 0.82) : rand(0.72, 0.96),
          crystal: layer === 2 && Math.random() > 0.45,
          rot: rand(0, Math.PI * 2),
          vRot: rand(-1.2, 1.2),
        };
      });
    }

    setSnowLevel(level) {
      if (['off', 'light', 'cozy', 'blizzard'].includes(level)) {
        this.snowLevel = level;
        this.initSnow();
      }
    }

    setInteractiveMode(val) {
      this.interactiveMode = Boolean(val);
    }

    setPointer(x, y, active = true) {
      this.pointer.x = x;
      this.pointer.y = y;
      this.pointer.active = active;
    }

    triggerSnowGust() {
      this.windBoost = 240;
      this.sfx.playChime();
      for (const f of this.snowflakes) {
        f.vx += rand(90, 220);
        f.vy += rand(-20, 40);
      }
    }

    emitTrail(x, y, strong = false) {
      if (!this.interactiveMode) return;
      const count = strong ? 3 : 1;
      for (let i = 0; i < count; i++) {
        this.trails.push({
          x: x + rand(-4, 4),
          y: y + rand(-4, 4),
          vx: rand(-34, 34),
          vy: rand(-48, 14),
          r: strong ? rand(1.8, 3.6) : rand(1.2, 2.4),
          life: strong ? rand(0.42, 0.72) : rand(0.28, 0.52),
          maxLife: 0.72,
          color: this.celebrating
            ? pick(['#fff3b0', '#ff7ba5', '#5ce1e6', '#a78bfa'])
            : pick(['#fff6cf', '#bfe6ff', '#f7d060']),
        });
      }
      if (this.trails.length > 260) {
        this.trails.splice(0, this.trails.length - 260);
      }
    }

    spawnSnowBurst(x, y, count = 42) {
      for (let i = 0; i < count; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(65, 290);
        this.trails.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          r: rand(1.8, 4.2),
          life: rand(0.65, 1.35),
          maxLife: 1.35,
          color: i % 3 === 0 ? '#ffe79e' : '#eef8ff',
        });
      }
    }

    popMiniSpark(x, y) {
      this.sfx.playChime();
      this.shockwaves.push({
        x,
        y,
        r: 4,
        maxR: 68,
        alpha: 0.72,
        color: '#d8f0ff',
      });
      this.spawnSnowBurst(x, y, 36);
    }

    setIntensity(level) {
      if (['calm', 'party', 'grand'].includes(level)) {
        this.intensity = level;
      }
    }

    setAmbientSparks(enabled) {
      this.ambientSparksEnabled = Boolean(enabled);
    }

    startCelebration() {
      const wasCelebrating = this.celebrating;
      this.celebrating = true;
      const now = performance.now();
      this.nextRocketAt = now + 150;
      this.nextCannonAt = now + 3800;

      if (!wasCelebrating) {
        this.grandOpening();
      }
    }

    stopCelebration() {
      this.celebrating = false;
    }

    grandOpening() {
      this.sfx.playFanfare();
      this.launchCannonSalvo();
      const delays = [0, 140, 290, 460, 680, 940];
      delays.forEach((delay, idx) => {
        setTimeout(() => {
          const x = this.width * (0.14 + (idx / Math.max(delays.length - 1, 1)) * 0.72) + rand(-36, 36);
          const y = rand(this.height * 0.16, this.height * 0.42);
          this.explode(x, y, idx === 2 ? 1.3 : 1.05);
        }, delay);
      });
    }

    launchRocket(targetX, targetY) {
      const x = targetX != null ? targetX + rand(-40, 40) : rand(this.width * 0.12, this.width * 0.88);
      const y = this.height + 10;
      const destY = targetY != null ? targetY : rand(this.height * 0.14, this.height * 0.44);
      const palette = pick(PALETTES);
      const travelTime = rand(0.55, 0.9);
      const vy = -(y - destY) / travelTime;
      const vx = rand(-45, 45);

      this.rockets.push({
        x,
        y,
        vx,
        vy,
        destY,
        palette,
        trail: [],
      });
    }

    explode(x, y, scale = 1) {
      const cfg = this.getIntensityConfig();
      const palette = pick(PALETTES);
      const styles = ['chrysanthemum', 'ring', 'willow', 'double'];
      const style = pick(styles);
      const count = Math.floor(cfg.sparkCount * scale);

      this.shockwaves.push({
        x,
        y,
        r: 4,
        maxR: rand(70, 130) * scale,
        alpha: 0.75,
        color: palette[0],
      });

      this.sfx.playFireworkBoom(scale);

      for (let i = 0; i < count; i++) {
        let angle;
        let speed;
        if (style === 'ring') {
          angle = (i / count) * Math.PI * 2 + rand(-0.04, 0.04);
          speed = rand(155, 195) * scale;
        } else if (style === 'double') {
          angle = (i / count) * Math.PI * 2 + rand(-0.06, 0.06);
          speed = (i % 2 === 0 ? rand(170, 250) : rand(75, 125)) * scale;
        } else if (style === 'willow') {
          angle = rand(0, Math.PI * 2);
          speed = rand(65, 210) * scale;
        } else {
          angle = rand(0, Math.PI * 2);
          speed = rand(60, 255) * scale;
        }

        const life = style === 'willow' ? rand(1.3, 2.2) : rand(0.85, 1.55);
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: style === 'willow' ? 0.962 : 0.955,
          gravity: style === 'willow' ? 130 : 185,
          alpha: 1,
          life,
          maxLife: life,
          size: rand(1.6, 3.2) * Math.min(scale, 1.25),
          color: i % 5 === 0 ? palette[0] : pick(palette),
          twinkle: Math.random() > 0.35,
        });
      }
    }

    spawnConfettiBurst(originX, originY, dirAngle, spread, count, speedMult = 1) {
      for (let i = 0; i < count; i++) {
        const angle = dirAngle + rand(-spread / 2, spread / 2);
        const speed = rand(260, 740) * speedMult;
        const isRibbon = Math.random() > 0.72;
        this.confetti.push({
          x: originX + rand(-10, 10),
          y: originY + rand(-10, 10),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          w: isRibbon ? rand(4, 6) : rand(6, 12),
          h: isRibbon ? rand(16, 26) : rand(4, 8),
          rotation: rand(0, Math.PI * 2),
          vRot: rand(-9, 9),
          tilt: rand(0, Math.PI * 2),
          vTilt: rand(4, 10),
          color: pick(CONFETTI_COLORS),
          alpha: 1,
          life: rand(2.6, 4.6),
          maxLife: 4.6,
          swayPhase: rand(0, Math.PI * 2),
        });
      }
    }

    launchCannonSalvo() {
      const cfg = this.getIntensityConfig();
      const half = Math.ceil(cfg.confettiCount * 0.75);
      this.sfx.playPop();
      this.spawnConfettiBurst(-8, this.height * 0.86, -Math.PI * 0.31, 0.56, half, 1.05);
      this.spawnConfettiBurst(this.width + 8, this.height * 0.86, -Math.PI * 0.69, 0.56, half, 1.05);
    }

    popBurst(clientX, clientY) {
      const x = clientX != null ? clientX : rand(this.width * 0.2, this.width * 0.8);
      const y = clientY != null ? clientY : rand(this.height * 0.22, this.height * 0.52);
      this.sfx.playPop();
      this.explode(x, y, 1.15);
      this.spawnConfettiBurst(x, y, -Math.PI / 2, Math.PI * 1.45, 34, 0.62);
    }

    startLoop() {
      this.lastTime = performance.now();
      const step = (now) => {
        const dt = Math.min((now - this.lastTime) / 1000, 0.05);
        this.lastTime = now;

        this.renderAmbient(now, dt);
        this.renderFX(now, dt);

        this.rafId = requestAnimationFrame(step);
      };
      this.rafId = requestAnimationFrame(step);
    }

    renderAmbient(now, dt) {
      const ctx = this.ambientCtx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Twinkling stars
      const t = now * 0.001;
      for (const s of this.stars) {
        const alpha = 0.25 + 0.58 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        ctx.fillStyle = `rgba(255, 248, 224, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft drifting champagne embers / bokeh
      if (this.ambientSparksEnabled || this.celebrating) {
        const speedMult = this.celebrating ? 2.4 : 1;
        for (const e of this.embers) {
          e.y += e.vy * speedMult * dt;
          e.x += e.vx * dt + Math.sin(t + e.r * 3) * 6 * dt;
          if (e.y < -12) {
            e.y = this.height + 12;
            e.x = Math.random() * this.width;
          }
          if (e.x < -12) e.x = this.width + 12;
          if (e.x > this.width + 12) e.x = -12;

          ctx.fillStyle = `rgba(${e.hue}, ${(e.alpha * (this.celebrating ? 1.45 : 0.85)).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Multi-layered interactive snowfall
      if (this.snowflakes.length > 0) {
        this.windBoost *= Math.pow(0.96, dt * 60);
        const baseWind = this.snowLevel === 'blizzard' ? 74 : this.snowLevel === 'cozy' ? 20 : 8;
        const px = this.pointer.x;
        const py = this.pointer.y;
        const canPush = this.interactiveMode && this.pointer.active;

        for (const f of this.snowflakes) {
          const sway = Math.sin(t * f.driftSpeed + f.driftPhase) * (16 + f.layer * 10);
          const layerFactor = 0.65 + f.layer * 0.32;
          f.x += (f.vx + baseWind * layerFactor + this.windBoost * layerFactor + sway) * dt;
          f.y += f.vy * (this.snowLevel === 'blizzard' ? 1.28 : 1) * dt;
          f.vx *= Math.pow(0.96, dt * 60);
          f.rot += f.vRot * dt;

          // Gentle interactive cursor wind push!
          if (canPush) {
            const dx = f.x - px;
            const dy = f.y - py;
            const distSq = dx * dx + dy * dy;
            if (distSq < 15625 && distSq > 1) {
              const dist = Math.sqrt(distSq);
              const force = ((125 - dist) / 125) * 195 * layerFactor;
              f.x += (dx / dist) * force * dt;
              f.y += (dy / dist) * force * dt;
            }
          }

          if (f.y > this.height + 16) {
            f.y = -14;
            f.x = Math.random() * this.width;
          }
          if (f.x > this.width + 20) f.x = -16;
          if (f.x < -20) f.x = this.width + 16;

          ctx.save();
          ctx.globalAlpha = f.alpha;
          if (f.crystal) {
            // Crisp 6-point winter star flake
            ctx.translate(f.x, f.y);
            ctx.rotate(f.rot);
            ctx.strokeStyle = this.celebrating ? 'rgba(255, 246, 224, 0.95)' : 'rgba(228, 244, 255, 0.95)';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            for (let a = 0; a < 3; a++) {
              const ang = (a * Math.PI) / 3;
              const cx = Math.cos(ang) * f.r;
              const cy = Math.sin(ang) * f.r;
              ctx.moveTo(-cx, -cy);
              ctx.lineTo(cx, cy);
            }
            ctx.stroke();
          } else {
            ctx.fillStyle = this.celebrating && f.layer === 2 ? '#fff4d6' : '#f2f8ff';
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
    }

    renderFX(now, dt) {
      const ctx = this.fxCtx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Auto spawn fireworks & confetti cannons while celebrating
      if (this.celebrating && !document.hidden) {
        const cfg = this.getIntensityConfig();
        if (now >= this.nextRocketAt) {
          this.launchRocket();
          if (this.intensity === 'grand' && Math.random() > 0.55) {
            this.launchRocket();
          }
          this.nextRocketAt = now + rand(cfg.rocketMin, cfg.rocketMax);
        }
        if (now >= this.nextCannonAt) {
          this.launchCannonSalvo();
          this.nextCannonAt = now + rand(cfg.cannonInterval * 0.85, cfg.cannonInterval * 1.25);
        }
      }

      // Shockwaves
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.r += (sw.maxR - sw.r) * 7 * dt;
        sw.alpha -= 1.8 * dt;
        if (sw.alpha <= 0.02) {
          this.shockwaves.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = sw.alpha * 0.35;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Rockets
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();

        r.x += r.vx * dt;
        r.y += r.vy * dt;

        // Draw glowing tail
        for (let j = 0; j < r.trail.length; j++) {
          const p = r.trail[j];
          const frac = (j + 1) / r.trail.length;
          ctx.save();
          ctx.globalAlpha = frac * 0.65;
          ctx.fillStyle = r.palette[0];
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.2 * frac, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (r.y <= r.destY) {
          this.explode(r.x, r.y, rand(0.88, 1.22));
          this.rockets.splice(i, 1);
        }
      }

      // Firework sparks
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        const dragFactor = Math.pow(s.drag, dt * 60);
        s.vx *= dragFactor;
        s.vy *= dragFactor;
        s.vy += s.gravity * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;

        if (s.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        const ratio = s.life / s.maxLife;
        const flicker = s.twinkle ? rand(0.55, 1) : 1;
        ctx.globalAlpha = Math.max(0, ratio * flicker);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (0.4 + 0.6 * ratio), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Confetti & streamers
      const t = now * 0.004;
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        const drag = Math.pow(0.96, dt * 60);
        c.vx *= drag;
        c.vy *= Math.pow(0.97, dt * 60);
        c.vy += 260 * dt;
        c.x += c.vx * dt + Math.sin(t + c.swayPhase) * 38 * dt;
        c.y += c.vy * dt;
        c.rotation += c.vRot * dt;
        c.tilt += c.vTilt * dt;
        c.life -= dt;

        if (c.life <= 0 || c.y > this.height + 40) {
          this.confetti.splice(i, 1);
          continue;
        }

        const fade = Math.min(1, c.life / 0.8);
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        ctx.scale(1, Math.cos(c.tilt));
        ctx.globalAlpha = fade * 0.94;
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      // Interactive cursor sparkle trails & globe shake snow bursts
      if (this.trails.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = this.trails.length - 1; i >= 0; i--) {
          const p = this.trails[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 45 * dt;
          p.life -= dt;
          if (p.life <= 0) {
            this.trails.splice(i, 1);
            continue;
          }
          const a = Math.max(0, p.life / p.maxLife);
          ctx.globalAlpha = a * 0.9;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * (0.45 + 0.55 * a), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  window.CelebrationFX = CelebrationFX;
})();
