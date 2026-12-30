/* Interactive Pure-Canvas 3D New Year Model: Snow Globe, Crystal Disco Ball & Golden Rings */
(function () {
  'use strict';

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  class Interactive3DModel {
    constructor(canvas, callbacks = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.cb = callbacks;

      this.style = 'snowglobe'; // snowglobe | disco | rings | off
      this.interactive = true;
      this.celebrating = false;

      // 3D rotation & smooth inertia
      this.rotY = 0.3;
      this.rotX = 0.14;
      this.velY = 0.32;
      this.velX = 0;
      this.zoom = 1;
      this.targetZoom = 1;

      // Shake / swirl physics
      this.shakeEnergy = 0;
      this.wobblePhase = 0;
      this.pointerDown = false;
      this.movedDistance = 0;
      this.lastX = 0;
      this.lastY = 0;

      // Internal 3D snow particles (for Snow Globe)
      this.globeSnow = Array.from({ length: 85 }, () => {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(rand(-0.92, 0.92));
        const r = Math.cbrt(Math.random()) * 0.88;
        return {
          x: r * Math.sin(phi) * Math.cos(theta),
          y: r * Math.cos(phi),
          z: r * Math.sin(phi) * Math.sin(theta),
          vy: rand(0.1, 0.28),
          size: rand(1.1, 2.7),
          phase: rand(0, Math.PI * 2),
          gold: Math.random() > 0.72,
        };
      });

      // Orbiting halo stars (for Snow Globe & Gold Rings)
      this.ringBeads = Array.from({ length: 18 }, (_, i) => ({
        angle: (i / 18) * Math.PI * 2,
        size: i % 3 === 0 ? 3.2 : 1.9,
        ring: i % 3,
      }));

      this.size = 200;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.lastTime = 0;
      this.rafId = null;

      this.resize();
      window.addEventListener('resize', () => this.resize());
      this.bindPointer();
      this.start();
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const s = Math.max(120, Math.round(rect.width || 190));
      this.size = s;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(s * this.dpr);
      this.canvas.height = Math.floor(s * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    setStyle(style) {
      if (['snowglobe', 'disco', 'rings', 'off'].includes(style)) {
        this.style = style;
      }
    }

    setInteractive(val) {
      this.interactive = Boolean(val);
    }

    setCelebrating(val) {
      this.celebrating = Boolean(val);
      if (this.celebrating) {
        this.shake(false);
      }
    }

    shake(emitCallback = true) {
      this.shakeEnergy = 1.6;
      this.velY += rand(-3.6, 3.6) || 2.8;
      this.velX += rand(-1.2, 1.2);
      // Toss internal globe snow upward
      for (const p of this.globeSnow) {
        p.y = Math.max(-0.85, p.y - rand(0.1, 0.55));
        p.phase += rand(-2, 2);
      }
      if (emitCallback && typeof this.cb.onShake === 'function') {
        const rect = this.canvas.getBoundingClientRect();
        this.cb.onShake(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    }

    bindPointer() {
      this.canvas.addEventListener('pointerdown', (e) => {
        if (!this.interactive || this.style === 'off') return;
        this.pointerDown = true;
        this.movedDistance = 0;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.canvas.setPointerCapture?.(e.pointerId);
        this.canvas.classList.add('dragging');
      });

      this.canvas.addEventListener('pointermove', (e) => {
        if (!this.pointerDown || !this.interactive) return;
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.movedDistance += Math.hypot(dx, dy);

        this.rotY += dx * 0.013;
        this.rotX = Math.max(-0.95, Math.min(0.95, this.rotX + dy * 0.011));
        this.velY = dx * 0.065;
        this.velX = dy * 0.05;

        // Vigorous dragging shakes the snow inside!
        if (Math.hypot(dx, dy) > 16) {
          this.shakeEnergy = Math.min(1.6, this.shakeEnergy + 0.14);
        }
      });

      const endDrag = (e) => {
        if (!this.pointerDown) return;
        this.pointerDown = false;
        this.canvas.classList.remove('dragging');
        if (this.movedDistance < 7) {
          this.shake(true);
        }
        try {
          this.canvas.releasePointerCapture?.(e.pointerId);
        } catch (_) {}
      };

      this.canvas.addEventListener('pointerup', endDrag);
      this.canvas.addEventListener('pointercancel', endDrag);

      this.canvas.addEventListener('wheel', (e) => {
        if (!this.interactive || this.style === 'off') return;
        // Let normal vertical scrolling scroll the page; hold Ctrl/Shift to zoom the 3D model
        if (!e.ctrlKey && !e.metaKey && !e.shiftKey) return;
        e.preventDefault();
        this.targetZoom = Math.max(0.76, Math.min(1.24, this.targetZoom - e.deltaY * 0.001));
      }, { passive: false });
    }

    project(x, y, z, radius, cx, cy) {
      // Rotate around Y then X
      const cosY = Math.cos(this.rotY);
      const sinY = Math.sin(this.rotY);
      const x1 = x * cosY + z * sinY;
      const z1 = -x * sinY + z * cosY;

      const cosX = Math.cos(this.rotX);
      const sinX = Math.sin(this.rotX);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      const perspective = 3.6;
      const scale = perspective / (perspective - z2);
      return {
        sx: cx + x1 * radius * scale,
        sy: cy + y2 * radius * scale,
        z: z2,
        scale,
        nx: x1,
        ny: y2,
        nz: z2,
      };
    }

    start() {
      this.lastTime = performance.now();
      const loop = (now) => {
        const dt = Math.min((now - this.lastTime) / 1000, 0.05);
        this.lastTime = now;
        this.update(dt);
        this.render(now * 0.001);
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    update(dt) {
      if (this.style === 'off') return;

      const idleSpin = this.celebrating ? 0.92 : 0.34;
      if (!this.pointerDown) {
        this.rotY += this.velY * dt;
        this.rotX += this.velX * dt;
        this.velY += (idleSpin - this.velY) * Math.min(1, dt * 1.9);
        this.velX *= Math.pow(0.92, dt * 60);
        this.rotX += (0.14 - this.rotX) * Math.min(1, dt * 0.65);
      }

      this.zoom += (this.targetZoom - this.zoom) * Math.min(1, dt * 8);
      if (this.shakeEnergy > 0.01) {
        this.shakeEnergy *= Math.pow(0.965, dt * 60);
        this.wobblePhase += dt * 28;
      } else {
        this.shakeEnergy = 0;
      }

      // Update internal snow globe particles
      for (const p of this.globeSnow) {
        const swirl = this.shakeEnergy * 2.1 + (this.celebrating ? 0.55 : 0.12);
        const angle = Math.atan2(p.z, p.x) + dt * swirl;
        const horizR = Math.hypot(p.x, p.z);
        p.x = Math.cos(angle) * horizR;
        p.z = Math.sin(angle) * horizR;

        if (this.shakeEnergy > 0.25) {
          p.y += Math.sin(p.phase + this.wobblePhase * 0.15) * this.shakeEnergy * 0.7 * dt;
        } else {
          p.y += p.vy * dt;
        }

        const maxR = 0.87;
        const dist = Math.hypot(p.x, p.y, p.z);
        if (dist > maxR || p.y > 0.8) {
          p.y = rand(-0.82, -0.3);
          const nr = rand(0.08, 0.72);
          const na = rand(0, Math.PI * 2);
          p.x = Math.cos(na) * nr;
          p.z = Math.sin(na) * nr;
        }
      }
    }

    render(t) {
      const ctx = this.ctx;
      const s = this.size;
      ctx.clearRect(0, 0, s, s);
      if (this.style === 'off') return;

      const wobbleX = Math.sin(this.wobblePhase) * this.shakeEnergy * 4.5;
      const wobbleY = Math.cos(this.wobblePhase * 1.3) * this.shakeEnergy * 2.2;
      const cx = s / 2 + wobbleX;
      const cy = s / 2 + wobbleY - (this.style === 'snowglobe' ? s * 0.03 : 0);
      const radius = s * 0.34 * this.zoom;

      // Ambient halo behind the model
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 1.48);
      if (this.celebrating) {
        halo.addColorStop(0, 'rgba(255, 224, 130, 0.36)');
        halo.addColorStop(0.45, 'rgba(255, 110, 165, 0.22)');
        halo.addColorStop(1, 'rgba(139, 92, 246, 0)');
      } else {
        halo.addColorStop(0, 'rgba(244, 203, 104, 0.22)');
        halo.addColorStop(0.55, 'rgba(110, 168, 255, 0.1)');
        halo.addColorStop(1, 'rgba(10, 14, 30, 0)');
      }
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.48, 0, Math.PI * 2);
      ctx.fill();

      if (this.style === 'snowglobe') {
        this.renderSnowGlobe(ctx, cx, cy, radius, t);
      } else if (this.style === 'disco') {
        this.renderDiscoBall(ctx, cx, cy, radius, t);
      } else if (this.style === 'rings') {
        this.renderGoldRings(ctx, cx, cy, radius, t);
      }
    }

    renderSnowGlobe(ctx, cx, cy, R, t) {
      // Ornate golden pedestal base behind lower rim
      const baseY = cy + R * 0.86;
      const baseGrad = ctx.createLinearGradient(cx - R * 0.65, baseY, cx + R * 0.65, baseY);
      baseGrad.addColorStop(0, '#785012');
      baseGrad.addColorStop(0.32, '#f8d77a');
      baseGrad.addColorStop(0.55, '#fff0b8');
      baseGrad.addColorStop(0.78, '#c98e27');
      baseGrad.addColorStop(1, '#5e3c0c');

      ctx.save();
      ctx.fillStyle = baseGrad;
      ctx.beginPath();
      ctx.moveTo(cx - R * 0.48, baseY - R * 0.08);
      ctx.lineTo(cx + R * 0.48, baseY - R * 0.08);
      ctx.quadraticCurveTo(cx + R * 0.64, baseY + R * 0.22, cx + R * 0.62, baseY + R * 0.27);
      ctx.quadraticCurveTo(cx, baseY + R * 0.36, cx - R * 0.62, baseY + R * 0.27);
      ctx.quadraticCurveTo(cx - R * 0.64, baseY + R * 0.22, cx - R * 0.48, baseY - R * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 240, 180, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Back half of subtle latitude/longitude crystal arcs
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      // Inner midnight glass sphere gradient
      const glassBg = ctx.createRadialGradient(cx - R * 0.32, cy - R * 0.36, R * 0.08, cx, cy, R);
      if (this.celebrating) {
        glassBg.addColorStop(0, 'rgba(255, 245, 210, 0.24)');
        glassBg.addColorStop(0.5, 'rgba(92, 46, 132, 0.38)');
        glassBg.addColorStop(1, 'rgba(18, 12, 38, 0.8)');
      } else {
        glassBg.addColorStop(0, 'rgba(185, 224, 255, 0.22)');
        glassBg.addColorStop(0.52, 'rgba(24, 42, 92, 0.44)');
        glassBg.addColorStop(1, 'rgba(6, 10, 26, 0.82)');
      }
      ctx.fillStyle = glassBg;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      // Soft snowy ground mound inside globe
      const moundGrad = ctx.createLinearGradient(cx, cy + R * 0.56, cx, cy + R);
      moundGrad.addColorStop(0, 'rgba(240, 248, 255, 0.86)');
      moundGrad.addColorStop(1, 'rgba(148, 184, 224, 0.72)');
      ctx.fillStyle = moundGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy + R * 0.88, R * 0.96, R * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();

      // Back snow particles
      const projected = this.globeSnow.map((p) => ({
        ...this.project(p.x, p.y, p.z, R, cx, cy),
        size: p.size,
        gold: p.gold,
      })).sort((a, b) => a.z - b.z);

      for (const pt of projected) {
        if (pt.z >= 0) continue;
        ctx.fillStyle = pt.gold && this.celebrating
          ? `rgba(255, 218, 102, ${(0.45 + 0.35 * (pt.z + 1)).toFixed(2)})`
          : `rgba(255, 255, 255, ${(0.42 + 0.35 * (pt.z + 1)).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, pt.size * pt.scale * 0.82, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating glowing 3D centerpiece star + subtle year core
      const core = this.project(0, -0.02, 0, R, cx, cy);
      ctx.save();
      ctx.translate(core.sx, core.sy);
      ctx.font = `700 ${Math.round(R * 0.39)}px "Cinzel", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = this.celebrating ? 'rgba(255, 130, 180, 0.95)' : 'rgba(244, 203, 104, 0.88)';
      ctx.shadowBlur = 18 + Math.sin(t * 3) * 5;
      ctx.fillStyle = '#fff6cf';
      ctx.fillText('2027', 0, 2);
      ctx.restore();

      // Front snow particles
      for (const pt of projected) {
        if (pt.z < 0) continue;
        ctx.fillStyle = pt.gold
          ? `rgba(255, 224, 120, ${(0.68 + 0.25 * pt.z).toFixed(2)})`
          : `rgba(255, 255, 255, ${(0.68 + 0.28 * pt.z).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, pt.size * pt.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      // Glossy specular glass reflection crescent
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = Math.max(2, R * 0.055);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.82, Math.PI * 1.12, Math.PI * 1.44);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.86, Math.PI * 0.16, Math.PI * 0.34);
      ctx.stroke();
      ctx.restore();

      // Outer crystal Fresnel rim
      const rim = ctx.createRadialGradient(cx, cy, R * 0.8, cx, cy, R);
      rim.addColorStop(0, 'rgba(255, 255, 255, 0)');
      rim.addColorStop(0.85, this.celebrating ? 'rgba(255, 195, 120, 0.3)' : 'rgba(180, 220, 255, 0.24)');
      rim.addColorStop(1, this.celebrating ? 'rgba(255, 232, 160, 0.72)' : 'rgba(220, 240, 255, 0.62)');
      ctx.strokeStyle = rim;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
    }

    renderDiscoBall(ctx, cx, cy, R, t) {
      // Top hanging wire
      ctx.strokeStyle = 'rgba(244, 203, 104, 0.48)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, cy - R);
      ctx.stroke();

      // Party light beams radiating when celebrating
      if (this.celebrating) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 6; i++) {
          const ang = t * 0.9 + (i * Math.PI) / 3;
          const beamX = cx + Math.cos(ang) * R * 1.45;
          const beamY = cy + Math.sin(ang) * R * 1.25;
          const bg = ctx.createRadialGradient(beamX, beamY, 0, beamX, beamY, R * 0.42);
          bg.addColorStop(0, i % 2 === 0 ? 'rgba(255, 215, 105, 0.28)' : 'rgba(255, 110, 175, 0.26)');
          bg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(beamX, beamY, R * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Base dark mirror core
      ctx.fillStyle = '#0d1124';
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      // Reflective 3D mirror facets
      const latSteps = 10;
      const lonSteps = 18;
      const facets = [];

      for (let i = 0; i < latSteps; i++) {
        const lat = -Math.PI * 0.46 + (i / (latSteps - 1)) * Math.PI * 0.92;
        const cosLat = Math.cos(lat);
        const sinLat = Math.sin(lat);
        const tileCount = Math.max(6, Math.round(lonSteps * cosLat));

        for (let j = 0; j < tileCount; j++) {
          const lon = (j / tileCount) * Math.PI * 2;
          const x = cosLat * Math.cos(lon);
          const y = sinLat;
          const z = cosLat * Math.sin(lon);
          const p = this.project(x, y, z, R, cx, cy);
          if (p.nz < -0.08) continue;
          facets.push({ p, i, j });
        }
      }

      facets.sort((a, b) => a.p.z - b.p.z);

      for (const f of facets) {
        const { p, i, j } = f;
        // Directional specular highlight
        const light = Math.max(0.08, p.nx * -0.45 + p.ny * -0.5 + p.nz * 0.74);
        const glint = Math.pow(Math.max(0, p.nz * 0.8 + Math.sin(t * 5 + i * 2 + j * 3) * 0.25), 5);
        const hue = this.celebrating
          ? (i * 28 + j * 22 + t * 48) % 360
          : (42 + (j % 3) * 18);
        const sat = this.celebrating ? 82 : 52;
        const lum = Math.min(96, 18 + light * 56 + glint * 48);

        const size = Math.max(4, R * 0.145 * p.scale * (0.65 + p.nz * 0.35));
        ctx.fillStyle = `hsl(${hue.toFixed(0)}, ${sat}%, ${lum.toFixed(0)}%)`;
        ctx.fillRect(p.sx - size / 2, p.sy - size / 2, size * 0.92, size * 0.92);
      }

      // Crisp specular highlight dot
      const spec = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.32, 0, cx - R * 0.3, cy - R * 0.32, R * 0.38);
      spec.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
      spec.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = spec;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
    }

    renderGoldRings(ctx, cx, cy, R, t) {
      const rings = [
        { tiltX: 0.35, tiltZ: 0.2, r: 1.0, speed: 1, color: '#f7d060' },
        { tiltX: -0.7, tiltZ: 0.5, r: 0.82, speed: -1.35, color: this.celebrating ? '#ff7ba5' : '#9ed5ff' },
        { tiltX: 1.15, tiltZ: -0.35, r: 0.65, speed: 1.7, color: '#fff2b8' },
      ];

      // Draw each orbiting ring in 3D space
      for (const ring of rings) {
        const pts = [];
        const steps = 64;
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * Math.PI * 2 + t * 0.3 * ring.speed;
          const x0 = Math.cos(a) * ring.r;
          const y0 = Math.sin(a) * ring.r * Math.cos(ring.tiltX);
          const z0 = Math.sin(a) * ring.r * Math.sin(ring.tiltX);

          // Apply tiltZ
          const rx = x0 * Math.cos(ring.tiltZ) - y0 * Math.sin(ring.tiltZ);
          const ry = x0 * Math.sin(ring.tiltZ) + y0 * Math.cos(ring.tiltZ);
          pts.push(this.project(rx, ry, z0, R, cx, cy));
        }

        ctx.save();
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 2.4;
        ctx.shadowColor = ring.color;
        ctx.shadowBlur = 12;
        ctx.globalAlpha = 0.82;
        ctx.beginPath();
        pts.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        });
        ctx.stroke();
        ctx.restore();
      }

      // Glowing orbiting star beads
      for (const bead of this.ringBeads) {
        const ring = rings[bead.ring];
        const a = bead.angle + t * 0.9 * ring.speed;
        const x0 = Math.cos(a) * ring.r;
        const y0 = Math.sin(a) * ring.r * Math.cos(ring.tiltX);
        const z0 = Math.sin(a) * ring.r * Math.sin(ring.tiltX);
        const rx = x0 * Math.cos(ring.tiltZ) - y0 * Math.sin(ring.tiltZ);
        const ry = x0 * Math.sin(ring.tiltZ) + y0 * Math.cos(ring.tiltZ);
        const p = this.project(rx, ry, z0, R, cx, cy);

        ctx.save();
        ctx.fillStyle = '#fff9df';
        ctx.shadowColor = ring.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, bead.size * p.scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Radiant core orb
      const coreGrad = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, R * 0.28);
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.55, '#f7d060');
      coreGrad.addColorStop(1, 'rgba(244, 150, 50, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  window.Interactive3DModel = Interactive3DModel;
})();
