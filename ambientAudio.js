// Phase 2: Surrounding Ambient Web Audio (Footsteps, Fountain Trickle, Breeze, Birdsong & Spatial NPC Chatter)
(function () {
  const AmbientAudio = {
    ctx: null,
    master: null,
    breezeGain: null,
    fountainGain: null,
    noiseBuffer: null,
    enabled: true,
    started: false,
    birdTimer: 0,
    chatterTimer: 0,
    lastStepPhase: 0,
    footstepAcc: 0,

    ensureContext() {
      try {
        if (!this.ctx) {
          this.ctx = new (window.AudioContext || window.webkitAudioContext)();
          this.master = this.ctx.createGain();
          this.master.gain.value = 0.0001;
          this.master.connect(this.ctx.destination);

          // Reusable 2s white noise buffer for wind, fountain water, footsteps & soft murmurs
          const len = this.ctx.sampleRate * 2;
          this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const data = this.noiseBuffer.getChannelData(0);
          for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        }
        if (this.ctx.state === 'suspended') this.ctx.resume();
      } catch (e) {}
      return this.ctx;
    },

    start() {
      const ac = this.ensureContext();
      if (!ac || this.started) return;
      this.started = true;

      // Soft Paris breeze loop
      const windSrc = ac.createBufferSource();
      windSrc.buffer = this.noiseBuffer;
      windSrc.loop = true;
      const windFilter = ac.createBiquadFilter();
      windFilter.type = 'lowpass';
      windFilter.frequency.value = 340;
      this.breezeGain = ac.createGain();
      this.breezeGain.gain.value = 0.028;
      windSrc.connect(windFilter);
      windFilter.connect(this.breezeGain);
      this.breezeGain.connect(this.master);
      windSrc.start();

      // Spatial fountain trickle loop (scaled dynamically by distance to fountain plaza at 0, -4)
      const waterSrc = ac.createBufferSource();
      waterSrc.buffer = this.noiseBuffer;
      waterSrc.loop = true;
      const waterFilter = ac.createBiquadFilter();
      waterFilter.type = 'bandpass';
      waterFilter.frequency.value = 1450;
      waterFilter.Q.value = 0.85;
      this.fountainGain = ac.createGain();
      this.fountainGain.gain.value = 0.001;
      waterSrc.connect(waterFilter);
      waterFilter.connect(this.fountainGain);
      this.fountainGain.connect(this.master);
      waterSrc.start();

      const now = ac.currentTime;
      this.master.gain.setValueAtTime(0.0001, now);
      this.master.gain.linearRampToValueAtTime(this.enabled ? 0.52 : 0.0001, now + 0.8);
    },

    toggle() {
      this.enabled = !this.enabled;
      const ac = this.ensureContext();
      if (ac && this.master) {
        const now = ac.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.linearRampToValueAtTime(this.enabled ? 0.52 : 0.0001, now + 0.18);
      }
      return this.enabled;
    },

    playFootstep(surface = 'cobble', isRunning = false) {
      if (!this.enabled || !this.ctx || !this.noiseBuffer) return;
      const ac = this.ctx;
      const now = ac.currentTime;
      const src = ac.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      const baseFreq = surface === 'wood' ? 520 : surface === 'tile' ? 1150 : 780;
      filter.frequency.value = baseFreq + (Math.random() - 0.5) * 180;
      filter.Q.value = surface === 'tile' ? 2.2 : 1.4;
      const gain = ac.createGain();
      const vol = isRunning ? 0.16 : 0.10;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (isRunning ? 0.085 : 0.07));
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start(now, Math.random() * 1.4, 0.1);
    },

    playBirdChirp(isNight = false) {
      if (!this.enabled || !this.ctx) return;
      const ac = this.ctx;
      const now = ac.currentTime;
      const notes = isNight ? 1 : 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < notes; i++) {
        const t = now + i * (isNight ? 0.25 : 0.11);
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        const f0 = isNight ? 3600 + Math.random() * 450 : 2100 + Math.random() * 1100;
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.exponentialRampToValueAtTime(
          isNight ? f0 * 0.98 : f0 * (1.18 + Math.random() * 0.2),
          t + 0.07
        );
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(isNight ? 0.018 : 0.042, t + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.1);
      }
    },

    playChatterMurmur(proximity = 0.6) {
      if (!this.enabled || !this.ctx || !this.noiseBuffer) return;
      const ac = this.ctx;
      const now = ac.currentTime;
      const syllables = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < syllables; i++) {
        const t = now + i * (0.09 + Math.random() * 0.05);
        const src = ac.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ac.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 480 + Math.random() * 360;
        filter.Q.value = 4.2;
        const gain = ac.createGain();
        const v = 0.065 * Math.min(1, Math.max(0.15, proximity));
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(v, t + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);
        src.start(t, Math.random() * 1.2, 0.12);
      }
    },

    update(dt, { madihaPos, speed, activeInterior, isNightMode, npcs }) {
      if (!this.started || !this.ctx) return;
      const now = this.ctx.currentTime;
      const isConcert = activeInterior && activeInterior.id === 'concert';
      const isStarlit = activeInterior && activeInterior.id === 'starlit';
      const isOutdoors = !activeInterior;

      // Breeze level
      if (this.breezeGain) {
        const targetWind = isConcert ? 0.002 : isStarlit ? 0.042 : isOutdoors ? 0.032 : 0.006;
        this.breezeGain.gain.setTargetAtTime(targetWind, now, 0.2);
      }

      // Spatial fountain water trickle at (0, -4) on boulevard
      if (this.fountainGain) {
        let targetWater = 0.0005;
        if (isOutdoors) {
          const dF = Math.hypot(madihaPos.x - 0, madihaPos.z + 4);
          targetWater = Math.max(0.001, 0.085 * Math.max(0, 1 - dF / 22));
        }
        this.fountainGain.gain.setTargetAtTime(targetWater, now, 0.15);
      }

      // Synced footstep sounds while Madiha walks or runs
      if (speed > 0.35 && !isConcert) {
        const isRunning = speed > 4.6;
        const stepInterval = isRunning ? 0.27 : 0.42;
        this.footstepAcc += dt;
        if (this.footstepAcc >= stepInterval) {
          this.footstepAcc = 0;
          let surf = 'cobble';
          if (activeInterior) {
            if (activeInterior.id === 'stationery') surf = 'wood';
            else if (activeInterior.id === 'donut' || activeInterior.id === 'restaurant' || activeInterior.id === 'cafe') surf = 'tile';
          }
          this.playFootstep(surf, isRunning);
        }
      } else {
        this.footstepAcc = Math.min(this.footstepAcc, 0.2);
      }

      // Daytime birdsong / nighttime soft cricket-chime outdoors or under the stars
      if (isOutdoors || isStarlit) {
        this.birdTimer -= dt;
        if (this.birdTimer <= 0) {
          this.playBirdChirp(isNightMode || isStarlit);
          this.birdTimer = isNightMode || isStarlit ? 2.6 + Math.random() * 2.8 : 2.1 + Math.random() * 3.4;
        }
      }

      // Spatial NPC chatter near chatting Parisian locals
      if (isOutdoors && npcs && npcs.length) {
        this.chatterTimer -= dt;
        if (this.chatterTimer <= 0) {
          let bestDist = 999;
          for (let i = 0; i < npcs.length; i++) {
            const n = npcs[i];
            if (!n.idle && !n.chatting) continue;
            const d = Math.hypot(madihaPos.x - n.mesh.position.x, madihaPos.z - n.mesh.position.z);
            if (d < bestDist) bestDist = d;
          }
          if (bestDist < 12) {
            this.playChatterMurmur(1 - bestDist / 12);
          }
          this.chatterTimer = 2.4 + Math.random() * 2.5;
        }
      }
    }
  };

  // Inject compact sound toggle button into HUD
  function injectToggle() {
    if (document.getElementById('p2-audio-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'p2-audio-btn';
    btn.textContent = '🎧 Sound ON';
    btn.style.cssText =
      'position:fixed;bottom:14px;left:16px;z-index:22;display:none;padding:6px 12px;border-radius:999px;' +
      'border:1px solid rgba(255,214,230,0.45);background:rgba(24,14,34,0.75);color:#ffeaf3;' +
      'font-family:system-ui,sans-serif;font-size:0.74rem;font-weight:600;cursor:pointer;backdrop-filter:blur(8px);';
    const media = window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    if (media) {
      btn.style.bottom = '150px';
      btn.style.left = '14px';
    }
    btn.onclick = () => {
      const on = AmbientAudio.toggle();
      btn.textContent = on ? '🎧 Sound ON' : '🔇 Sound OFF';
    };
    document.body.appendChild(btn);
  }

  window.AmbientAudio = {
    start: () => {
      injectToggle();
      const b = document.getElementById('p2-audio-btn');
      if (b) b.style.display = 'block';
      AmbientAudio.start();
    },
    update: (dt, state) => AmbientAudio.update(dt, state),
    toggle: () => AmbientAudio.toggle()
  };
})();
