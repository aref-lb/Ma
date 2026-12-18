// Stage 5: Karan Aujla Concert — Karan Aujla-Inspired Open-Air Paris Concert Experience
(function () {
  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function createDoorLabelTexture(text) {
    const canvas = document.createElement('canvas');
    canvas.width = 340;
    canvas.height = 72;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(30, 14, 52, 0.88)';
    drawRoundRect(ctx, 6, 6, 328, 60, 28);
    ctx.fill();
    ctx.strokeStyle = 'rgba(210, 148, 255, 0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#f8e6ff';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 170, 37);
    return new THREE.CanvasTexture(canvas);
  }

  function addCollider(colliders, cx, cz, w, d) {
    colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2 });
  }

  function countAllMemories() {
    const m = window.MemoryState;
    if (!m) return 0;
    return (
      (m.photos?.length || 0) +
      (m.letters?.length || 0) +
      (m.donuts?.length || 0) +
      (m.stationery?.length || 0) +
      (m.coffeeMoments?.length || 0) +
      (m.concertMemories?.length || 0) +
      (m.specialMoments?.length || 0)
    );
  }

  function saveConcertMemory(id, title, note) {
    if (!window.MemoryState) return;
    if (!Array.isArray(window.MemoryState.concertMemories)) {
      window.MemoryState.concertMemories = [];
    }
    const already = window.MemoryState.concertMemories.some((item) => item.id === id);
    if (!already) {
      window.MemoryState.concertMemories.push({
        id,
        title,
        note,
        savedAt: new Date().toLocaleDateString()
      });
      try {
        localStorage.setItem('arif_madiha_paris_memories_v1', JSON.stringify(window.MemoryState));
      } catch (e) {}
      const badge = document.getElementById('s4-mem-count');
      if (badge) badge.textContent = String(countAllMemories());
      showToast(`🎶 ${title} saved to Memories!`);
    }
  }

  const ConcertAudio = {
    ctx: null,
    master: null,
    timerId: null,
    playing: false,
    muted: false,
    step: 0,
    bpm: 104,
    beatPulse: 0,
    barIndex: 0,
    isChorus: false,
    noiseBuffer: null,

    ensureContext() {
      try {
        if (!this.ctx) {
          this.ctx = new (window.AudioContext || window.webkitAudioContext)();
          this.master = this.ctx.createGain();
          this.master.gain.value = 0.0001;
          this.master.connect(this.ctx.destination);

          const len = Math.floor(this.ctx.sampleRate * 1.4);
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
      if (!ac) return;
      this.playing = true;
      this.step = 0;
      const now = ac.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
      this.master.gain.linearRampToValueAtTime(this.muted ? 0.0001 : 0.28, now + 0.45);

      if (this.timerId) clearInterval(this.timerId);
      const stepMs = (60 / this.bpm / 4) * 1000;
      this.timerId = setInterval(() => this.tick(), stepMs);
    },

    stop() {
      this.playing = false;
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
      if (this.ctx && this.master) {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      }
    },

    toggleMute() {
      this.muted = !this.muted;
      if (this.ctx && this.master && this.playing) {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.linearRampToValueAtTime(this.muted ? 0.0001 : 0.28, now + 0.12);
      }
      return this.muted;
    },

    playKick(time, strength = 1) {
      const ac = this.ctx;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.16);
      gain.gain.setValueAtTime(0.75 * strength, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(time);
      osc.stop(time + 0.3);
    },

    playDholTom(time, pitch = 195, gainVal = 0.28) {
      const ac = this.ctx;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitch * 1.25, time);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.72, time + 0.11);
      gain.gain.setValueAtTime(gainVal, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(time);
      osc.stop(time + 0.16);
    },

    playClap(time) {
      if (!this.noiseBuffer) return;
      const ac = this.ctx;
      const src = ac.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      filter.Q.value = 1.4;
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.32, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start(time);
      src.stop(time + 0.12);
    },

    playHat(time, open = false) {
      if (!this.noiseBuffer) return;
      const ac = this.ctx;
      const src = ac.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 6800;
      const gain = ac.createGain();
      gain.gain.setValueAtTime(open ? 0.12 : 0.08, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + (open ? 0.11 : 0.04));
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start(time);
      src.stop(time + (open ? 0.12 : 0.05));
    },

    playPluck(time, freq, duration = 0.18, vol = 0.18) {
      const ac = this.ctx;
      const osc = ac.createOscillator();
      const filter = ac.createBiquadFilter();
      const gain = ac.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2400, time);
      filter.frequency.exponentialRampToValueAtTime(480, time + duration);
      gain.gain.setValueAtTime(vol, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      osc.start(time);
      osc.stop(time + duration + 0.02);
    },

    playBass(time, freq) {
      const ac = this.ctx;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(0.32, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.34);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(time);
      osc.stop(time + 0.36);
    },

    playCrowdCheer() {
      const ac = this.ensureContext();
      if (!ac || !this.noiseBuffer || this.muted) return;
      const now = ac.currentTime;
      const src = ac.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(920, now);
      filter.frequency.linearRampToValueAtTime(1450, now + 0.45);
      filter.frequency.linearRampToValueAtTime(780, now + 1.25);
      filter.Q.value = 0.85;
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start(now);
      src.stop(now + 1.35);
    },

    tick() {
      if (!this.playing || !this.ctx) return;
      const s = this.step % 16;
      this.barIndex = Math.floor(this.step / 16) % 8;
      this.isChorus = this.barIndex >= 4;
      const now = this.ctx.currentTime + 0.02;

      if (s === 0 || s === 6 || s === 8 || (this.isChorus && s === 14)) {
        this.playKick(now, s === 0 ? 1.05 : 0.85);
        this.beatPulse = Math.max(this.beatPulse, s === 0 ? 1.0 : 0.8);
      }

      if (s === 3 || s === 10 || s === 11) {
        this.playDholTom(now, s === 11 ? 235 : 185, this.isChorus ? 0.25 : 0.16);
      }

      if (s === 4 || s === 12) {
        this.playClap(now);
        this.beatPulse = Math.max(this.beatPulse, 0.72);
      }

      if (s % 2 === 0) this.playHat(now, s === 2 || s === 10);

      const bassNotes = [73.42, 73.42, 58.27, 65.41];
      const barRoot = bassNotes[this.barIndex % 4];
      if (s === 0 || s === 8) this.playBass(now, barRoot);

      const verseRiff = { 0: 293.66, 3: 349.23, 6: 392.0, 8: 440.0, 11: 392.0, 14: 349.23 };
      const chorusRiff = { 0: 587.33, 2: 523.25, 3: 440.0, 6: 523.25, 8: 587.33, 10: 659.25, 12: 587.33, 14: 440.0 };
      const riff = this.isChorus ? chorusRiff : verseRiff;
      if (riff[s]) {
        this.playPluck(now, riff[s], this.isChorus ? 0.22 : 0.16, this.isChorus ? 0.19 : 0.14);
      }

      this.step += 1;
    }
  };

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('s4-toast');
    if (el) {
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
    }
  }

  function injectConcertUI() {
    if (document.getElementById('s5-concert-styles')) return;
    const style = document.createElement('style');
    style.id = 's5-concert-styles';
    style.textContent = `
      #s5-toolbar {
        position: fixed; top: 54px; right: 16px; z-index: 23;
        display: none; flex-direction: column; gap: 6px; align-items: flex-end;
      }
      #s5-toolbar.show { display: flex; }
      .s5-row { display: flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
      .s5-btn {
        padding: 7px 12px; border-radius: 999px; cursor: pointer;
        border: 1px solid rgba(220, 160, 255, 0.5);
        background: rgba(24, 12, 42, 0.82); color: #f6e8ff;
        font-family: system-ui, sans-serif; font-size: 0.74rem; font-weight: 600;
        backdrop-filter: blur(8px); transition: transform 0.12s, background 0.2s, border-color 0.2s;
      }
      .s5-btn:active { transform: scale(0.95); }
      .s5-btn.active {
        background: linear-gradient(135deg, rgba(255, 88, 168, 0.9), rgba(154, 77, 255, 0.9));
        border-color: #ffd1ef; color: #fff;
        box-shadow: 0 0 14px rgba(255, 88, 168, 0.45);
      }
      @media (max-width: 520px) {
        #s5-toolbar { top: 52px; right: 10px; max-width: 58vw; }
        .s5-btn { padding: 6px 10px; font-size: 0.7rem; }
      }
    `;
    document.head.appendChild(style);

    const bar = document.createElement('div');
    bar.id = 's5-toolbar';
    bar.innerHTML = `
      <div class="s5-row">
        <button class="s5-btn" id="s5-btn-dance">🕺 Dance</button>
        <button class="s5-btn" id="s5-btn-enjoy">🎵 Enjoy</button>
        <button class="s5-btn" id="s5-btn-watch">✨ Watch</button>
      </div>
      <div class="s5-row">
        <button class="s5-btn" id="s5-btn-cheer">🎉 Cheer</button>
        <button class="s5-btn" id="s5-btn-audio">🔊 Music ON</button>
      </div>
    `;
    document.body.appendChild(bar);
  }

  function createLedScreenSystem(THREE) {
    const mainCanvas = document.createElement('canvas');
    mainCanvas.width = 512;
    mainCanvas.height = 256;
    const mCtx = mainCanvas.getContext('2d');
    const mainTex = new THREE.CanvasTexture(mainCanvas);

    const wingCanvas = document.createElement('canvas');
    wingCanvas.width = 160;
    wingCanvas.height = 256;
    const wCtx = wingCanvas.getContext('2d');
    const wingTex = new THREE.CanvasTexture(wingCanvas);

    // Pre-seed white starfield / sparkle dust particles matching concert reference
    const dust = [];
    for (let i = 0; i < 150; i++) {
      dust.push({
        x: Math.random() * 512,
        y: Math.random() * 256,
        r: 0.7 + Math.random() * 2.1,
        p: Math.random() * Math.PI * 2,
        s: 1.5 + Math.random() * 3.5
      });
    }

    let lastDraw = 0;
    function update(elapsed, pulse, isChorus) {
      if (elapsed - lastDraw < 0.05) return;
      lastDraw = elapsed;

      // Pitch-black stage LED wall with subtle radial silver-warm spotlight bloom
      const bg = mCtx.createRadialGradient(256, 128, 18, 256, 128, 290);
      bg.addColorStop(0, isChorus ? '#261d14' : '#18141c');
      bg.addColorStop(0.55, '#0b0b0f');
      bg.addColorStop(1, '#030305');
      mCtx.fillStyle = bg;
      mCtx.fillRect(0, 0, 512, 256);

      // Twinkling white confetti/starfield dust
      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        const alpha = 0.28 + Math.abs(Math.sin(elapsed * d.s + d.p)) * (0.65 + pulse * 0.35);
        mCtx.fillStyle = `rgba(255,252,245,${Math.min(1, alpha).toFixed(2)})`;
        mCtx.beginPath();
        mCtx.arc(d.x, (d.y + elapsed * 6 * (d.r > 1.8 ? 1.4 : 0.6)) % 256, d.r, 0, Math.PI * 2);
        mCtx.fill();
      }

      // Bold metallic gold cursive "Karan Aujla" signature logo centered
      mCtx.save();
      mCtx.translate(256, 122);
      mCtx.rotate(-0.07);
      const scale = 1 + pulse * 0.045;
      mCtx.scale(scale, scale);

      const goldGrad = mCtx.createLinearGradient(-160, -50, 160, 60);
      goldGrad.addColorStop(0, '#fff4cc');
      goldGrad.addColorStop(0.35, '#f2c15a');
      goldGrad.addColorStop(0.68, '#ffe9a8');
      goldGrad.addColorStop(1, '#c88c2e');

      mCtx.textAlign = 'center';
      mCtx.textBaseline = 'middle';
      mCtx.shadowColor = 'rgba(255, 198, 92, 0.72)';
      mCtx.shadowBlur = 18 + pulse * 14;
      mCtx.fillStyle = goldGrad;
      mCtx.strokeStyle = '#3d2408';
      mCtx.lineWidth = 4;

      mCtx.font = 'italic bold 72px Georgia, serif';
      mCtx.strokeText('Karan', -38, -26);
      mCtx.fillText('Karan', -38, -26);

      mCtx.font = 'italic bold 68px Georgia, serif';
      mCtx.strokeText('Aujla', 44, 34);
      mCtx.fillText('Aujla', 44, 34);

      mCtx.shadowBlur = 0;
      mCtx.restore();

      mainTex.needsUpdate = true;

      // Side wing LED panels: dark starfield + thin warm amber/white equalizer pulse
      wCtx.fillStyle = '#060609';
      wCtx.fillRect(0, 0, 160, 256);
      for (let i = 0; i < 40; i++) {
        const sy = (i * 23 + elapsed * 14) % 256;
        const sx = (i * 47) % 160;
        const a = 0.2 + Math.abs(Math.sin(elapsed * 3 + i)) * 0.65;
        wCtx.fillStyle = `rgba(255,248,232,${a.toFixed(2)})`;
        wCtx.fillRect(sx, sy, 2, 2);
      }
      for (let r = 0; r < 14; r++) {
        const lit = r < Math.floor(3 + (pulse * 7 + Math.sin(elapsed * 5 + r) * 3));
        wCtx.fillStyle = lit ? (r > 9 ? '#ffe08a' : r > 5 ? '#ffffff' : '#9ad5ff') : 'rgba(255,255,255,0.06)';
        wCtx.fillRect(18, 240 - r * 17, 124, 9);
      }
      wingTex.needsUpdate = true;
    }

    return { mainTex, wingTex, update };
  }

  function buildAudiencePool(THREE, arenaGroup) {
    const audience = [];
    const bodyGeo = new THREE.BoxGeometry(0.46, 0.64, 0.26);
    const headGeo = new THREE.SphereGeometry(0.2, 8, 8);
    const armGeo = new THREE.BoxGeometry(0.12, 0.46, 0.12);
    const stickGeo = new THREE.SphereGeometry(0.085, 6, 6);
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b995, roughness: 0.8 });

    const outfitColors = [0xff4d8d, 0x3a86ff, 0x8338ec, 0xffbe0b, 0x06d6a0, 0xfb5607, 0xe0e1dd, 0x4cc9f0];
    const lightColors = [0xff7eb3, 0x72efdd, 0xffe066, 0xc77dff, 0xffffff];

    const spots = [];
    for (let row = 0; row < 5; row++) {
      const z = -4.2 + row * 1.8;
      [-10.2, -8.5, -6.8, -5.0, 5.0, 6.8, 8.5, 10.2].forEach((x) => {
        spots.push({ x: x + (Math.random() - 0.5) * 0.5, z: z + (Math.random() - 0.5) * 0.4 });
      });
    }
    [-8.0, -6.4, -4.8, -3.2, -1.6, 0.0, 1.6, 3.2, 4.8, 6.4, 8.0].forEach((x, idx) => {
      spots.push({ x, z: 6.2 + (idx % 2) * 1.35 });
      spots.push({ x: x * 0.9, z: 8.6 + ((idx + 1) % 2) * 0.9 });
    });

    spots.forEach((sp, i) => {
      const fan = new THREE.Group();
      fan.position.set(sp.x, 0, sp.z);
      fan.rotation.y = Math.atan2(-sp.x, -12 - sp.z);

      const coatMat = new THREE.MeshStandardMaterial({ color: outfitColors[i % outfitColors.length], roughness: 0.7 });
      const body = new THREE.Mesh(bodyGeo, coatMat);
      body.position.y = 0.92;
      const head = new THREE.Mesh(headGeo, skinMat);
      head.position.y = 1.48;
      const lArm = new THREE.Mesh(armGeo, coatMat);
      lArm.position.set(-0.31, 1.05, 0);
      const rArm = new THREE.Mesh(armGeo, coatMat);
      rArm.position.set(0.31, 1.05, 0);

      const glow = new THREE.Mesh(
        stickGeo,
        new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xffffff : (i % 2 === 0 ? 0xffe09c : 0xcceeff) })
      );
      glow.position.set(0, -0.26, 0.06);
      rArm.add(glow);
      if (i % 2 === 0) {
        const phone = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.13, 0.02),
          new THREE.MeshBasicMaterial({ color: 0xfff8e8 })
        );
        phone.position.set(0, -0.27, 0.08);
        lArm.add(phone);
      }

      fan.add(body, head, lArm, rArm);
      fan.scale.setScalar(0.9 + (i % 4) * 0.05);
      arenaGroup.add(fan);

      audience.push({
        group: fan,
        lArm,
        rArm,
        phase: Math.random() * Math.PI * 2,
        baseScale: 0.9 + (i % 4) * 0.05
      });
    });

    return audience;
  }

  function buildStagePerformers(THREE, stageGroup) {
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x181320, roughness: 0.55 });
    const jacketMat = new THREE.MeshStandardMaterial({ color: 0xc91e2b, roughness: 0.32, metalness: 0.22 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xdca77e, roughness: 0.7 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.85, roughness: 0.2 });

    const singer = new THREE.Group();
    singer.position.set(0, 1.55, 1.9);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.34), jacketMat);
    torso.position.y = 1.12;
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 6, 14), goldMat);
    chain.position.set(0, 1.38, 0.17);
    chain.rotation.x = 0.25;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 14), skinMat);
    head.position.y = 1.78;
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.265, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      darkMat
    );
    hair.position.y = 1.81;
    const shades = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.08, 0.08),
      new THREE.MeshBasicMaterial({ color: 0x05050a })
    );
    shades.position.set(0, 1.79, 0.22);

    const lLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.74, 0.24), darkMat);
    lLeg.position.set(-0.16, 0.37, 0);
    const rLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.74, 0.24), darkMat);
    rLeg.position.set(0.16, 0.37, 0);

    const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.6, 0.16), darkMat);
    lArm.position.set(-0.4, 1.14, 0);
    const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.6, 0.16), darkMat);
    rArm.position.set(0.4, 1.14, 0);
    const mic = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.025, 0.22, 8),
      new THREE.MeshStandardMaterial({ color: 0xe6e8eb, metalness: 0.8 })
    );
    mic.position.set(0, -0.32, 0.1);
    mic.rotation.x = Math.PI / 2;
    rArm.add(mic);

    singer.add(torso, chain, head, hair, shades, lLeg, rLeg, lArm, rArm);
    stageGroup.add(singer);

    const booth = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.0, 1.0),
      new THREE.MeshStandardMaterial({ color: 0x221638, roughness: 0.4 })
    );
    booth.position.set(0, 2.05, -0.8);
    const deckGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.3, 0.72),
      new THREE.MeshBasicMaterial({ color: 0x4cc9f0 })
    );
    deckGlow.position.set(0, 2.15, -0.29);
    stageGroup.add(booth, deckGlow);

    const dj = new THREE.Group();
    dj.position.set(0, 1.55, -1.55);
    const djTorso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.7, 0.3), darkMat);
    djTorso.position.y = 1.05;
    const djHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), skinMat);
    djHead.position.y = 1.62;
    const djArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.14), darkMat);
    djArm.position.set(0.36, 1.15, 0.12);
    dj.add(djTorso, djHead, djArm);
    stageGroup.add(dj);

    // Floating "KARAN AUJLA" glowing name banner above performer on stage
    const nameCanvas = document.createElement('canvas');
    nameCanvas.width = 512; nameCanvas.height = 96;
    const nCtx = nameCanvas.getContext('2d');
    nCtx.fillStyle = 'rgba(20, 8, 38, 0.85)';
    nCtx.fillRect(0, 0, 512, 96);
    nCtx.strokeStyle = '#ffd166'; nCtx.lineWidth = 6; nCtx.strokeRect(4, 4, 504, 88);
    nCtx.fillStyle = '#ffd166'; nCtx.font = 'bold 42px system-ui, sans-serif';
    nCtx.textAlign = 'center'; nCtx.textBaseline = 'middle';
    nCtx.fillText('KARAN AUJLA', 256, 48);
    const nameSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(nameCanvas), transparent: true }));
    nameSprite.position.set(0, 3.95, 1.9);
    nameSprite.scale.set(4.2, 0.8, 1);
    stageGroup.add(nameSprite);

    // Floating crowd "GOAT!" chant badges around the stadium
    const goatCanvas = document.createElement('canvas');
    goatCanvas.width = 256; goatCanvas.height = 80;
    const gCtx = goatCanvas.getContext('2d');
    gCtx.fillStyle = 'rgba(255, 77, 141, 0.9)';
    gCtx.fillRect(0, 0, 256, 80);
    gCtx.fillStyle = '#fff5d6'; gCtx.font = 'bold 38px system-ui, sans-serif';
    gCtx.textAlign = 'center'; gCtx.textBaseline = 'middle';
    gCtx.fillText('GOAT! GOAT!', 128, 42);
    const goatTex = new THREE.CanvasTexture(goatCanvas);
    const goatBadges = [[-6.5, 2.9, -1.5], [6.5, 3.0, -1.0], [-4.5, 3.2, 6.2], [4.5, 3.1, 6.4]].map(([gx, gy, gz]) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: goatTex, transparent: true, opacity: 0.9 }));
      sp.position.set(gx, gy, gz);
      sp.scale.set(2.1, 0.66, 1);
      stageGroup.parent?.add(sp);
      return sp;
    });
    window.__goatBadges = goatBadges;

    return { singer, singerLArm: lArm, singerRArm: rArm, singerHead: head, djHead, djArm };
  }

  function init(ctx) {
    const { THREE, madiha, arif, showDialogue, closeDialogue } = ctx;
    injectConcertUI();

    const group = new THREE.Group();
    group.visible = false;
    const colliders = [];

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 38),
      new THREE.MeshStandardMaterial({ color: 0x161024, roughness: 0.85, metalness: 0.15 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    group.add(floor);

    const aisle = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 15.5),
      new THREE.MeshBasicMaterial({ color: 0x5c208c, transparent: true, opacity: 0.35 })
    );
    aisle.rotation.x = -Math.PI / 2;
    aisle.position.set(0, 0.02, 2.5);
    group.add(aisle);

    const danceRing = new THREE.Mesh(
      new THREE.RingGeometry(1.75, 2.05, 36),
      new THREE.MeshBasicMaterial({ color: 0xff69b4, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    danceRing.rotation.x = -Math.PI / 2;
    danceRing.position.set(0, 0.03, -2.2);
    group.add(danceRing);

    const danceInner = new THREE.Mesh(
      new THREE.CircleGeometry(1.72, 32),
      new THREE.MeshBasicMaterial({ color: 0x9d4edd, transparent: true, opacity: 0.22 })
    );
    danceInner.rotation.x = -Math.PI / 2;
    danceInner.position.set(0, 0.025, -2.2);
    group.add(danceInner);

    const exitMat = new THREE.Mesh(
      new THREE.RingGeometry(0.6, 0.82, 24),
      new THREE.MeshBasicMaterial({ color: 0xc77dff, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    exitMat.rotation.x = -Math.PI / 2;
    exitMat.position.set(0, 0.03, 9.8);
    group.add(exitMat);

    const archMat = new THREE.MeshStandardMaterial({ color: 0x261a3b, metalness: 0.5 });
    [-2.0, 2.0].forEach((ax) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.6, 0.35), archMat);
      p.position.set(ax, 1.8, 11.2);
      group.add(p);
    });
    const archTop = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 0.72),
      new THREE.MeshBasicMaterial({ map: createDoorLabelTexture('← EXIT TO PARIS') })
    );
    archTop.position.set(0, 3.4, 11.0);
    archTop.rotation.y = Math.PI;
    group.add(archTop);

    const starGeo = new THREE.BufferGeometry();
    const starVerts = [];
    for (let i = 0; i < 240; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      const r = 46;
      starVerts.push(
        Math.sin(phi) * Math.cos(theta) * r,
        Math.cos(phi) * r + 4,
        Math.sin(phi) * Math.sin(theta) * r
      );
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVerts, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xfff5fb, size: 0.42, transparent: true, opacity: 0.88 })
    );
    group.add(stars);

    const stageGroup = new THREE.Group();
    stageGroup.position.set(0, 0, -12);
    group.add(stageGroup);

    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(18.5, 1.55, 7.6),
      new THREE.MeshStandardMaterial({ color: 0x1e1829, roughness: 0.55, metalness: 0.3 })
    );
    deck.position.y = 0.775;
    stageGroup.add(deck);

    const neonTrimMat = new THREE.MeshBasicMaterial({ color: 0xffc86b });
    const trim = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.14, 0.18), neonTrimMat);
    trim.position.set(0, 1.5, 3.85);
    stageGroup.add(trim);

    const barricade = new THREE.Mesh(
      new THREE.BoxGeometry(15.5, 0.95, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x38324a, metalness: 0.6 })
    );
    barricade.position.set(0, 0.475, -6.2);
    group.add(barricade);
    addCollider(colliders, 0, -6.2, 16.0, 0.8);

    const trussMat = new THREE.MeshStandardMaterial({ color: 0x5c6075, metalness: 0.75, roughness: 0.35 });
    [-8.9, 8.9].forEach((tx) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 9.6, 0.45), trussMat);
      col.position.set(tx, 4.8, 3.1);
      stageGroup.add(col);
    });
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(18.4, 0.45, 0.45), trussMat);
    topBeam.position.set(0, 9.4, 3.1);
    stageGroup.add(topBeam);

    const leds = createLedScreenSystem(THREE);
    const mainScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(11.4, 5.4),
      new THREE.MeshBasicMaterial({ map: leds.mainTex })
    );
    mainScreen.position.set(0, 4.65, -2.6);
    stageGroup.add(mainScreen);

    [-7.35, 7.35].forEach((wx) => {
      const wing = new THREE.Mesh(
        new THREE.PlaneGeometry(2.7, 4.6),
        new THREE.MeshBasicMaterial({ map: leds.wingTex })
      );
      wing.position.set(wx, 4.5, -2.2);
      wing.rotation.y = wx < 0 ? 0.22 : -0.22;
      stageGroup.add(wing);
    });

    const wooferRings = [];
    const spkMat = new THREE.MeshStandardMaterial({ color: 0x16141f, roughness: 0.8 });
    [-8.2, 8.2].forEach((sx) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.7, 4.2, 1.5), spkMat);
      box.position.set(sx, 3.65, 2.5);
      stageGroup.add(box);
      [2.6, 3.7, 4.8].forEach((wy) => {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.48, 0.06, 8, 18),
          new THREE.MeshBasicMaterial({ color: 0xffd166 })
        );
        ring.position.set(sx, wy, 3.28);
        stageGroup.add(ring);
        wooferRings.push(ring);
      });
    });

    const performers = buildStagePerformers(THREE, stageGroup);

    const beamColors = [0xffe066, 0xffffff, 0xffd166, 0xffe885, 0xffffff, 0xffc857];
    const beams = [];
    const beamGeo = new THREE.ConeGeometry(2.4, 13.5, 14, 1, true);
    beamGeo.translate(0, -6.75, 0);

    [-7.2, -4.4, -1.6, 1.6, 4.4, 7.2].forEach((bx, idx) => {
      const pivot = new THREE.Group();
      pivot.position.set(bx, 9.25, 3.1);
      const cone = new THREE.Mesh(
        beamGeo,
        new THREE.MeshBasicMaterial({
          color: beamColors[idx % beamColors.length],
          transparent: true,
          opacity: 0.14,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        })
      );
      pivot.add(cone);
      stageGroup.add(pivot);
      beams.push({ pivot, cone, idx });
    });

    const washLight = new THREE.PointLight(0xffd6a0, 2.2, 26);
    washLight.position.set(0, 6.2, -7.2);
    const leftSpot = new THREE.PointLight(0x4cc9f0, 1.8, 22);
    leftSpot.position.set(-7.0, 5.5, -5.0);
    const rightSpot = new THREE.PointLight(0xffd166, 1.8, 22);
    rightSpot.position.set(7.0, 5.5, -5.0);
    group.add(washLight, leftSpot, rightSpot);

    const sparks = [];
    const sparkGeo = new THREE.SphereGeometry(0.09, 6, 6);
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0 });
    for (let i = 0; i < 36; i++) {
      const m = new THREE.Mesh(sparkGeo, sparkMat.clone());
      m.visible = false;
      stageGroup.add(m);
      sparks.push({ mesh: m, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0 });
    }

    function triggerPyro() {
      let spawned = 0;
      const origins = [-5.8, 5.8];
      for (let i = 0; i < sparks.length && spawned < 24; i++) {
        const s = sparks[i];
        if (s.life <= 0) {
          const ox = origins[spawned % 2];
          s.mesh.position.set(ox + (Math.random() - 0.5) * 0.4, 1.65, 3.6);
          s.vx = (Math.random() - 0.5) * 2.2;
          s.vy = 5.4 + Math.random() * 3.4;
          s.vz = 0.6 + Math.random() * 1.4;
          s.life = 1;
          s.maxLife = 0.8 + Math.random() * 0.5;
          s.mesh.material.color.setHex(spawned % 3 === 0 ? 0xff7eb3 : 0xffe066);
          s.mesh.material.opacity = 1;
          s.mesh.visible = true;
          spawned += 1;
        }
      }
    }

    const audience = buildAudiencePool(THREE, group);

    let isInside = false;
    let vibeMode = 'idle';
    let cheerTimer = 0;
    let lastChorusState = false;
    let dancePhase = 0;

    const toolbar = document.getElementById('s5-toolbar');
    const btnDance = document.getElementById('s5-btn-dance');
    const btnEnjoy = document.getElementById('s5-btn-enjoy');
    const btnWatch = document.getElementById('s5-btn-watch');
    const btnCheer = document.getElementById('s5-btn-cheer');
    const btnAudio = document.getElementById('s5-btn-audio');

    function setMoodFace(char, mood) {
      const f = char.userData.face;
      if (!f) return;
      if (mood === 'happy') {
        f.leftEye.scale.y = 0.42; f.rightEye.scale.y = 0.42;
        f.leftBlush.material.opacity = 0.72; f.rightBlush.material.opacity = 0.72;
        f.mouth.scale.set(1.25, 1.3, 1);
      } else {
        f.leftEye.scale.y = 1; f.rightEye.scale.y = 1;
        f.leftBlush.material.opacity = 0.42; f.rightBlush.material.opacity = 0.42;
        f.mouth.scale.set(1, 1, 1);
      }
    }

    function refreshToolbar() {
      btnDance.classList.toggle('active', vibeMode === 'dance');
      btnEnjoy.classList.toggle('active', vibeMode === 'enjoy');
      btnWatch.classList.toggle('active', vibeMode === 'watch');
      btnAudio.textContent = ConcertAudio.muted ? '🔇 Music OFF' : '🔊 Music ON';
    }

    function clearVibePoses() {
      vibeMode = 'idle';
      [madiha, arif].forEach((ch) => {
        const u = ch.userData;
        u.actionPose = null;
        u.leftLeg.rotation.x = 0; u.rightLeg.rotation.x = 0;
        if (u.leftKnee) u.leftKnee.rotation.x = 0;
        if (u.rightKnee) u.rightKnee.rotation.x = 0;
        if (u.leftElbow) u.leftElbow.rotation.set(0, 0, 0);
        if (u.rightElbow) u.rightElbow.rotation.set(0, 0, 0);
        if (u.body) u.body.position.y = 0;
        u.leftArm.rotation.set(0, 0, 0); u.rightArm.rotation.set(0, 0, 0);
        u.head.rotation.set(0, 0, 0);
        ch.rotation.z = 0;
        ch.position.y = 0;
        setMoodFace(ch, 'smile');
      });
      refreshToolbar();
    }

    function triggerCheer() {
      cheerTimer = 2.6;
      triggerPyro();
      ConcertAudio.playCrowdCheer();
      showToast('🐐 Crowd chants: GOAT! GOAT! KARAN AUJLA!!');
    }

    function activateVibe(nextMode, openDialogue = false) {
      ConcertAudio.ensureContext();
      vibeMode = nextMode;
      dancePhase = 0;

      madiha.position.set(-0.72, 0, -2.15);
      arif.position.set(0.72, 0, -2.15);

      if (nextMode === 'dance') {
        madiha.rotation.y = 0.45;
        arif.rotation.y = -0.45;
        madiha.userData.actionPose = 'concert_active';
        madiha.userData.actionTimer = 999;
        arif.userData.actionPose = 'concert_active';
        arif.userData.actionTimer = 999;
        setMoodFace(madiha, 'happy');
        setMoodFace(arif, 'happy');
        triggerCheer();
        saveConcertMemory('concert_dance', 'Danced Together at Karan Aujla Concert', 'Danced front-row under neon lights and sparks.');
        if (openDialogue) {
          showDialogue('Arif', "Now this is a night I'll never forget! Listen to that beat — Paris is glowing tonight!", [
            { label: 'Keep Dancing!', onClick: closeDialogue },
            { label: 'Just Enjoy the Music', onClick: () => activateVibe('enjoy', false) }
          ]);
        }
      } else if (nextMode === 'enjoy') {
        madiha.rotation.y = Math.PI - 0.18;
        arif.rotation.y = Math.PI + 0.18;
        madiha.userData.actionPose = 'concert_active';
        madiha.userData.actionTimer = 999;
        arif.userData.actionPose = 'concert_active';
        arif.userData.actionTimer = 999;
        setMoodFace(madiha, 'happy');
        setMoodFace(arif, 'happy');
        saveConcertMemory('concert_music', 'Enjoyed the Music at Karan Aujla Concert', 'Swayed gently together to the live Paris festival beat.');
        if (openDialogue) {
          showDialogue('Arif', 'Just soaking in this rhythm with you feels effortless, Madiha.', [
            { label: "Let's Dance!", onClick: () => activateVibe('dance', false) },
            { label: 'Stay Here', onClick: closeDialogue }
          ]);
        }
      } else if (nextMode === 'watch') {
        madiha.rotation.y = Math.PI;
        arif.rotation.y = Math.PI;
        madiha.userData.actionPose = 'concert_active';
        madiha.userData.actionTimer = 999;
        arif.userData.actionPose = 'concert_active';
        arif.userData.actionTimer = 999;
        setMoodFace(madiha, 'smile');
        setMoodFace(arif, 'smile');
        triggerPyro();
        saveConcertMemory('concert_stage', 'Watched the Stage Show', 'Stood side-by-side watching the LED walls and lights.');
        if (openDialogue) {
          showDialogue('Arif', 'Look up at those LED screens and spotlights — Paris really knows how to put on a show.', [
            { label: "Let's Dance!", onClick: () => activateVibe('dance', false) },
            { label: 'Admire the View', onClick: closeDialogue }
          ]);
        }
      }
      refreshToolbar();
    }

    function openConcertPrompt() {
      showDialogue('Arif', 'This place is amazing! Shall we dance?', [
        { label: "Let's dance!", onClick: () => activateVibe('dance', true) },
        { label: "Let's enjoy the music!", onClick: () => activateVibe('enjoy', true) },
        { label: "Let's watch the stage.", onClick: () => activateVibe('watch', true) }
      ]);
    }

    btnDance.onclick = () => activateVibe('dance', false);
    btnEnjoy.onclick = () => activateVibe('enjoy', false);
    btnWatch.onclick = () => activateVibe('watch', false);
    btnCheer.onclick = triggerCheer;
    btnAudio.onclick = () => {
      ConcertAudio.toggleMute();
      refreshToolbar();
    };

    const venue = {
      id: 'concert',
      name: 'Karan Aujla Live Stadium Concert',
      group,
      exitMat,
      colliders,
      bounds: { minX: -9.8, maxX: 9.8, minZ: -5.2, maxZ: 10.6 },
      camClamp: { minX: -12.8, maxX: 12.8, minZ: -5.4, maxZ: 14.5 },
      spawnMadiha: new THREE.Vector3(-0.75, 0, 5.2),
      spawnArif: new THREE.Vector3(0.75, 0, 5.2),
      exitSpawn: new THREE.Vector3(11.0, 0, -20.0),
      exitYaw: -Math.PI / 2,
      bgColor: 0x0b0718,
      fogNear: 28,
      fogFar: 92,
      shopkeeper: null,
      flames: [],
      stations: [
        {
          id: 'concert_dance_spot',
          label: 'Talk to Arif / Dance',
          x: 0, z: -2.2,
          message: 'This place is amazing! Shall we dance?'
        }
      ]
    };

    function addDoorMarker(parisGroup, doorMarkers) {
      const g = new THREE.Group();
      g.position.set(12.3, 0, -20.0);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.68, 0.92, 28),
        new THREE.MeshBasicMaterial({ color: 0xc77dff, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.08;

      const inner = new THREE.Mesh(
        new THREE.CircleGeometry(0.6, 24),
        new THREE.MeshBasicMaterial({ color: 0xff69b4, transparent: true, opacity: 0.25 })
      );
      inner.rotation.x = -Math.PI / 2;
      inner.position.y = 0.07;

      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: createDoorLabelTexture('Enter Karan Aujla Concert'), transparent: true })
      );
      sprite.position.y = 1.72;
      sprite.scale.set(2.85, 0.6, 1);

      g.add(ring, inner, sprite);
      parisGroup.add(g);

      doorMarkers.push({
        id: 'concert',
        label: 'Enter Karan Aujla Concert',
        x: 12.3,
        z: -20.0,
        color: 0xc77dff,
        group: g,
        ring,
        sprite,
        baseY: 1.72
      });
    }

    function update(dt, elapsed, isPlayerMoving) {
      if (!isInside) return;

      ConcertAudio.beatPulse = Math.max(0, ConcertAudio.beatPulse - dt * 3.1);
      const p = ConcertAudio.beatPulse;
      const chorus = ConcertAudio.isChorus;

      if (chorus && !lastChorusState) triggerPyro();
      lastChorusState = chorus;

      if (cheerTimer > 0) cheerTimer = Math.max(0, cheerTimer - dt);
      const cheerBoost = cheerTimer > 0 ? 1 : 0;

      leds.update(elapsed, p, chorus || cheerBoost > 0);
      danceRing.scale.setScalar(1 + p * 0.06);
      neonTrimMat.color.setHex(chorus ? 0xfff0c2 : 0xffb85c);

      wooferRings.forEach((r) => r.scale.setScalar(1 + p * 0.16));

      beams.forEach((b) => {
        const speed = chorus ? 2.4 : 1.3;
        b.pivot.rotation.z = Math.sin(elapsed * speed + b.idx * 1.1) * 0.52;
        b.pivot.rotation.x = 0.28 + Math.cos(elapsed * (speed * 0.8) + b.idx) * 0.22;
        b.cone.material.opacity = (chorus ? 0.18 : 0.11) + p * 0.09 + cheerBoost * 0.06;
      });
      washLight.color.setHex(chorus ? 0xffe4b8 : 0xd8eeff);
      washLight.intensity = 1.8 + p * 1.6 + cheerBoost * 0.9;
      leftSpot.intensity = 1.4 + Math.sin(elapsed * 4) * 0.6 + p * 0.8;
      rightSpot.intensity = 1.4 + Math.cos(elapsed * 4) * 0.6 + p * 0.8;

      performers.singer.position.y = 1.55 + p * 0.14;
      performers.singer.rotation.y = Math.sin(elapsed * 1.5) * 0.28;
      performers.singerLArm.rotation.x = -1.6 + Math.sin(elapsed * 5.2) * 0.45;
      performers.singerLArm.rotation.z = -0.35;
      performers.singerRArm.rotation.x = -1.9 + p * 0.22;
      performers.singerRArm.rotation.z = 0.22;
      performers.singerHead.rotation.x = Math.sin(elapsed * 6.5) * 0.12;
      performers.djHead.rotation.x = Math.sin(elapsed * 7.0) * 0.18;
      performers.djArm.rotation.x = -0.9 + Math.sin(elapsed * 5) * 0.35;
      if (window.__goatBadges) {
        window.__goatBadges.forEach((sp, gi) => {
          sp.position.y = 2.95 + Math.abs(Math.sin(elapsed * 4.5 + gi)) * (0.45 + cheerBoost * 0.45);
          sp.material.opacity = chorus || cheerBoost > 0 ? 0.95 : 0.45 + Math.abs(Math.sin(elapsed * 2 + gi)) * 0.4;
        });
      }

      audience.forEach((fan) => {
        const jumpHeight = (0.08 + (chorus ? 0.12 : 0) + cheerBoost * 0.2) * (0.45 + p * 0.75);
        fan.group.position.y = Math.abs(Math.sin(elapsed * 5.4 + fan.phase)) * jumpHeight;
        fan.rArm.rotation.x = -2.45 + Math.sin(elapsed * 6.5 + fan.phase) * 0.35;
        fan.rArm.rotation.z = 0.2 + Math.cos(elapsed * 3.8 + fan.phase) * 0.2;
        if (chorus || cheerBoost > 0) {
          fan.lArm.rotation.x = -2.35 + Math.cos(elapsed * 6.2 + fan.phase) * 0.4;
          fan.lArm.rotation.z = -0.22;
        } else {
          fan.lArm.rotation.x = -0.6 + Math.sin(elapsed * 3.4 + fan.phase) * 0.35;
          fan.lArm.rotation.z = 0;
        }
      });

      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        if (s.life <= 0) continue;
        s.life -= dt / s.maxLife;
        if (s.life <= 0) {
          s.mesh.visible = false;
          continue;
        }
        s.vy -= 9.2 * dt;
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y += s.vy * dt;
        s.mesh.position.z += s.vz * dt;
        s.mesh.material.opacity = Math.max(0, s.life);
      }

      if (isPlayerMoving && vibeMode !== 'idle') {
        clearVibePoses();
        return;
      }

      if (vibeMode !== 'idle') {
        dancePhase += dt * (vibeMode === 'dance' ? 6.8 : 3.2);
        [madiha, arif].forEach((ch, idx) => {
          const u = ch.userData;
          const off = idx === 0 ? 0 : Math.PI;
          const bounce = Math.abs(Math.sin(dancePhase));
          if (vibeMode === 'dance') {
            ch.position.y = bounce * 0.12 + p * 0.04;
            ch.rotation.z = Math.sin(dancePhase * 0.5 + off) * 0.07;
            u.leftLeg.rotation.x = -0.12 - bounce * 0.18 + Math.sin(dancePhase + off) * 0.24;
            u.rightLeg.rotation.x = -0.12 - bounce * 0.18 - Math.sin(dancePhase + off) * 0.24;
            if (u.leftKnee) u.leftKnee.rotation.x = 0.24 + bounce * 0.32;
            if (u.rightKnee) u.rightKnee.rotation.x = 0.24 + bounce * 0.32;
            u.leftArm.rotation.x = -1.9 + Math.sin(dancePhase + off) * 0.45;
            u.rightArm.rotation.x = -1.9 - Math.sin(dancePhase + off) * 0.45;
            u.leftArm.rotation.z = -0.28;
            u.rightArm.rotation.z = 0.28;
            if (u.leftElbow) u.leftElbow.rotation.x = -0.55 - Math.abs(Math.cos(dancePhase + off)) * 0.45;
            if (u.rightElbow) u.rightElbow.rotation.x = -0.55 - Math.abs(Math.sin(dancePhase + off)) * 0.45;
            u.head.rotation.x = -0.08 + Math.sin(dancePhase) * 0.07;
          } else if (vibeMode === 'enjoy') {
            ch.position.y = bounce * 0.04;
            ch.rotation.z = Math.sin(dancePhase * 0.6) * 0.05;
            u.leftArm.rotation.x = -0.35 + Math.sin(dancePhase) * 0.14;
            u.rightArm.rotation.x = -0.35 - Math.sin(dancePhase) * 0.14;
            if (u.leftElbow) u.leftElbow.rotation.x = -0.55;
            if (u.rightElbow) u.rightElbow.rotation.x = -0.55;
            if (u.leftKnee) u.leftKnee.rotation.x = 0.08 + bounce * 0.1;
            if (u.rightKnee) u.rightKnee.rotation.x = 0.08 + bounce * 0.1;
            u.leftLeg.rotation.x = -0.04 - bounce * 0.05; u.rightLeg.rotation.x = -0.04 - bounce * 0.05;
            u.head.rotation.x = -0.04 + Math.sin(dancePhase) * 0.08;
          } else if (vibeMode === 'watch') {
            ch.position.y = 0;
            ch.rotation.z = 0;
            u.leftArm.rotation.x = -0.12; u.rightArm.rotation.x = -0.12;
            u.leftArm.rotation.z = 0; u.rightArm.rotation.z = 0;
            if (u.leftElbow) u.leftElbow.rotation.x = -0.22;
            if (u.rightElbow) u.rightElbow.rotation.x = -0.22;
            if (u.leftKnee) u.leftKnee.rotation.x = 0;
            if (u.rightKnee) u.rightKnee.rotation.x = 0;
            u.leftLeg.rotation.x = 0; u.rightLeg.rotation.x = 0;
            u.head.rotation.x = -0.22;
          }
        });
      }
    }

    function applyCamera(camera, dt) {
      if (!isInside) return false;
      if (vibeMode === 'watch') {
        camera.position.lerp(new THREE.Vector3(0, 2.75, 4.4), Math.min(1, dt * 4));
        camera.lookAt(0, 3.6, -12.5);
        return true;
      }
      if (vibeMode === 'dance') {
        const angle = Math.sin(dancePhase * 0.08) * 0.5;
        camera.position.lerp(
          new THREE.Vector3(Math.sin(angle) * 5.2, 2.6, 2.9 + Math.cos(angle) * 0.9),
          Math.min(1, dt * 3.5)
        );
        camera.lookAt(0, 1.55, -5.2);
        return true;
      }
      return false;
    }

    return {
      venue,
      addDoorMarker,
      openConcertPrompt,
      onEnter: () => {
        isInside = true;
        vibeMode = 'idle';
        toolbar.classList.add('show');
        ConcertAudio.start();
        refreshToolbar();
        setTimeout(() => {
          if (isInside) openConcertPrompt();
        }, 540);
      },
      onExit: () => {
        isInside = false;
        clearVibePoses();
        toolbar.classList.remove('show');
        ConcertAudio.stop();
      },
      update,
      applyCamera
    };
  }

  window.Stage5Concert = { init };
})();
