// Stage 6: Romantic Paris Night Walk, Under the Stars Location & Final Earrings Gift Scene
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

  function createLabelTexture(text, bg, border, fg) {
    const canvas = document.createElement('canvas');
    canvas.width = 340;
    canvas.height = 72;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bg;
    drawRoundRect(ctx, 6, 6, 328, 60, 28);
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = fg;
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 170, 37);
    return new THREE.CanvasTexture(canvas);
  }

  function createGlowTexture(innerRgba, midRgba) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, innerRgba);
    grad.addColorStop(0.45, midRgba);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(canvas);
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

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('s4-toast');
    if (el) {
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove('show'), 2900);
    }
  }

  function saveSpecialMemory(id, name, note, icon = '✨') {
    if (!window.MemoryState) return;
    if (!Array.isArray(window.MemoryState.specialMoments)) {
      window.MemoryState.specialMoments = [];
    }
    const exists = window.MemoryState.specialMoments.some((item) => item.id === id);
    if (!exists) {
      window.MemoryState.specialMoments.push({
        id,
        name,
        icon,
        place: 'Paris Under the Stars',
        note,
        savedAt: new Date().toLocaleDateString()
      });
      try {
        localStorage.setItem('arif_madiha_paris_memories_v1', JSON.stringify(window.MemoryState));
      } catch (e) {}
      const badge = document.getElementById('s4-mem-count');
      if (badge) badge.textContent = String(countAllMemories());
      showToast(`${icon} ${name} saved to Memories!`);
    }
  }

  const StarlitAudio = {
    ctx: null,
    master: null,
    timerId: null,
    playing: false,
    muted: false,
    step: 0,

    chords: [
      [174.61, 220.0, 261.63, 329.63],
      [220.0, 261.63, 329.63, 392.0],
      [146.83, 220.0, 261.63, 349.23],
      [130.81, 196.0, 246.94, 329.63]
    ],
    melody: [
      523.25, 0, 659.25, 0, 587.33, 523.25, 0, 440.0,
      523.25, 0, 783.99, 0, 659.25, 0, 587.33, 0,
      440.0, 0, 523.25, 0, 659.25, 587.33, 0, 523.25,
      493.88, 0, 523.25, 0, 392.0, 0, 0, 0
    ],

    ensureContext() {
      try {
        if (!this.ctx) {
          this.ctx = new (window.AudioContext || window.webkitAudioContext)();
          this.master = this.ctx.createGain();
          this.master.gain.value = 0.0001;
          this.master.connect(this.ctx.destination);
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
      this.master.gain.linearRampToValueAtTime(this.muted ? 0.0001 : 0.24, now + 1.0);

      if (this.timerId) clearInterval(this.timerId);
      this.tick();
      this.timerId = setInterval(() => this.tick(), 680);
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
        this.master.gain.linearRampToValueAtTime(0.0001, now + 0.55);
      }
    },

    toggleMute() {
      this.muted = !this.muted;
      if (this.ctx && this.master && this.playing) {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.linearRampToValueAtTime(this.muted ? 0.0001 : 0.24, now + 0.2);
      }
      return this.muted;
    },

    playPadChord(notes, duration) {
      const ac = this.ctx;
      const now = ac.currentTime;
      notes.forEach((freq) => {
        const osc = ac.createOscillator();
        const filter = ac.createBiquadFilter();
        const gain = ac.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        filter.type = 'lowpass';
        filter.frequency.value = 680;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.05, now + 1.2);
        gain.gain.linearRampToValueAtTime(0.04, now + duration - 1.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);
        osc.start(now);
        osc.stop(now + duration + 0.05);
      });
    },

    playMusicBoxNote(freq, delay = 0, vol = 0.14) {
      const ac = this.ctx;
      const t = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t);
      osc.stop(t + 2.3);
    },

    playSparkleChime(warm = true) {
      const ac = this.ensureContext();
      if (!ac || this.muted) return;
      const notes = warm ? [523.25, 659.25, 783.99, 1046.5] : [440.0, 523.25, 659.25];
      notes.forEach((f, i) => this.playMusicBoxNote(f, i * 0.13, warm ? 0.13 : 0.09));
    },

    tick() {
      if (!this.playing || !this.ctx) return;
      const s = this.step % 32;
      if (s % 8 === 0) {
        const chord = this.chords[Math.floor(s / 8)];
        this.playPadChord(chord, 5.6);
      }
      const note = this.melody[s];
      if (note > 0) {
        this.playMusicBoxNote(note, 0, 0.12);
        this.playMusicBoxNote(note, 0.36, 0.042);
      }
      this.step += 1;
    }
  };

  function injectStylesAndDOM() {
    if (document.getElementById('s6-styles')) return;
    const style = document.createElement('style');
    style.id = 's6-styles';
    style.textContent = `
      .s6-bar {
        position: fixed; top: 54px; right: 16px; z-index: 23;
        display: none; flex-direction: column; gap: 6px; align-items: flex-end;
      }
      .s6-bar.show { display: flex; }
      .s6-row { display: flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
      .s6-btn {
        padding: 7px 13px; border-radius: 999px; cursor: pointer;
        border: 1px solid rgba(255, 218, 178, 0.48);
        background: rgba(18, 22, 46, 0.84); color: #fff2df;
        font-family: system-ui, sans-serif; font-size: 0.75rem; font-weight: 600;
        backdrop-filter: blur(8px); transition: transform 0.12s, background 0.2s, border-color 0.2s;
      }
      .s6-btn:active { transform: scale(0.95); }
      .s6-btn.active {
        background: linear-gradient(135deg, rgba(114, 137, 218, 0.9), rgba(240, 148, 198, 0.9));
        border-color: #ffe8b8; color: #fff;
        box-shadow: 0 0 14px rgba(176, 152, 255, 0.48);
      }
      .s6-btn-gold {
        border-color: rgba(255, 224, 140, 0.78);
        background: linear-gradient(135deg, rgba(184, 128, 60, 0.86), rgba(145, 58, 96, 0.88));
        color: #fff8e6;
      }

      #s6-gift-card {
        position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%); z-index: 56;
        width: min(94vw, 540px); padding: 20px 22px; border-radius: 20px; display: none;
        background: linear-gradient(160deg, rgba(22, 18, 42, 0.92), rgba(38, 18, 36, 0.92));
        border: 1px solid rgba(255, 222, 168, 0.55);
        backdrop-filter: blur(12px);
        box-shadow: 0 22px 60px rgba(0, 0, 0, 0.65);
        text-align: center; color: #fff7ed;
      }
      #s6-gift-card.show { display: block; }
      #s6-gift-speaker {
        font-family: system-ui, sans-serif; font-size: 0.74rem; text-transform: uppercase;
        letter-spacing: 0.14em; color: #ffd98f; margin-bottom: 8px;
      }
      #s6-gift-text {
        font-family: Georgia, serif; font-size: 0.98rem; line-height: 1.6;
        color: #fff4ec; margin-bottom: 10px;
      }
      #s6-gift-sub {
        font-family: Georgia, serif; font-style: italic; font-size: 1.02rem;
        color: #ffe1a8; margin-bottom: 16px; line-height: 1.45;
      }
      #s6-gift-actions {
        display: flex; justify-content: center; gap: 12px; flex-wrap: wrap;
      }
      .s6-choice {
        padding: 11px 24px; border-radius: 999px; cursor: pointer;
        font-family: system-ui, sans-serif; font-weight: 700; font-size: 0.85rem; letter-spacing: 0.06em;
        transition: transform 0.14s ease, opacity 0.2s;
      }
      .s6-choice:active { transform: scale(0.96); }
      .s6-choice-accept {
        border: none;
        background: linear-gradient(135deg, #ffd17d, #ff85b3);
        color: #2b1224;
        box-shadow: 0 8px 22px rgba(255, 160, 180, 0.42);
      }
      .s6-choice-later {
        border: 1px solid rgba(255, 224, 210, 0.45);
        background: rgba(255, 255, 255, 0.1);
        color: #f8e8ee;
      }

      #s6-forever-banner {
        position: fixed; top: 18%; left: 50%; transform: translateX(-50%);
        z-index: 54; pointer-events: none; text-align: center;
        opacity: 0; transition: opacity 1s ease;
        padding: 12px 26px; border-radius: 999px;
        background: rgba(22, 14, 34, 0.62);
        border: 1px solid rgba(255, 224, 166, 0.55);
        font-family: Georgia, serif; font-style: italic; font-size: 1.18rem;
        color: #ffecc2; text-shadow: 0 2px 16px rgba(0, 0, 0, 0.85);
        max-width: 90vw;
      }
      #s6-forever-banner.show { opacity: 1; }

      @media (max-width: 520px) {
        .s6-bar { top: 52px; right: 10px; max-width: 58vw; }
        .s6-btn { padding: 6px 10px; font-size: 0.7rem; }
        #s6-gift-card { padding: 16px 16px; bottom: 14px; }
        #s6-gift-text { font-size: 0.9rem; }
      }
    `;
    document.head.appendChild(style);

    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="s6-bar" id="s6-boulevard-bar">
        <div class="s6-row">
          <button class="s6-btn" id="s6-btn-night">🌙 Night Walk</button>
          <button class="s6-btn s6-btn-gold" id="s6-btn-go-stars" style="display:none;">✨ Under the Stars</button>
        </div>
      </div>

      <div class="s6-bar" id="s6-starlit-bar">
        <div class="s6-row">
          <button class="s6-btn" id="s6-btn-sky">🌌 Look Up</button>
          <button class="s6-btn s6-btn-gold" id="s6-btn-gift">💍 Arif's Proposal Gift</button>
        </div>
        <div class="s6-row">
          <button class="s6-btn" id="s6-btn-music">🔊 Music ON</button>
        </div>
      </div>

      <div id="s6-forever-banner">Some memories deserve to last forever.</div>

      <div id="s6-gift-card">
        <div id="s6-gift-speaker">Arif</div>
        <div id="s6-gift-text"></div>
        <div id="s6-gift-sub"></div>
        <div id="s6-gift-actions"></div>
      </div>
    `;
    document.body.appendChild(wrap);
  }

  function buildBoulevardNightAssets(THREE, parisGroup) {
    const nightExtras = new THREE.Group();
    nightExtras.visible = false;

    const starGeo = new THREE.BufferGeometry();
    const starVerts = [];
    for (let i = 0; i < 240; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.43;
      const r = 74;
      starVerts.push(
        Math.sin(phi) * Math.cos(theta) * r,
        Math.cos(phi) * r + 10,
        Math.sin(phi) * Math.sin(theta) * r - 12
      );
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVerts, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xfff4f8, size: 0.72, transparent: true, opacity: 0.9 })
    );
    nightExtras.add(stars);

    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(4.2, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xfff5d8 })
    );
    moon.position.set(16, 40, -76);
    const moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture('rgba(255, 240, 198, 0.72)', 'rgba(180, 195, 255, 0.25)'),
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    moonHalo.position.copy(moon.position);
    moonHalo.scale.set(22, 22, 1);
    nightExtras.add(moon, moonHalo);

    const eSparkGeo = new THREE.BufferGeometry();
    const eVerts = [];
    for (let i = 0; i < 84; i++) {
      const h = 3 + Math.random() * 39;
      const t = h / 43;
      const halfSpan = (1 - t) * 4.4 + 0.35;
      const side = i % 4;
      let ex = 0, ez = 0;
      const u = (Math.random() - 0.5) * 2 * halfSpan;
      if (side === 0) { ex = u; ez = halfSpan; }
      else if (side === 1) { ex = u; ez = -halfSpan; }
      else if (side === 2) { ex = halfSpan; ez = u; }
      else { ex = -halfSpan; ez = u; }
      eVerts.push(ex, h, -56 + ez);
    }
    eSparkGeo.setAttribute('position', new THREE.Float32BufferAttribute(eVerts, 3));
    const eSparkMat = new THREE.PointsMaterial({ color: 0xffe08a, size: 0.72, transparent: true, opacity: 0.95 });
    const eiffelSparkles = new THREE.Points(eSparkGeo, eSparkMat);
    nightExtras.add(eiffelSparkles);

    const lampGlowTex = createGlowTexture('rgba(255, 228, 160, 0.85)', 'rgba(255, 178, 92, 0.26)');
    const lampZ = [22, 10, -14, -26, -38];
    lampZ.forEach((lz) => {
      [-7.4, 7.4].forEach((lx) => {
        const sp = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: lampGlowTex,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true
          })
        );
        sp.position.set(lx, 4.35, lz);
        sp.scale.set(4.8, 4.8, 1);
        nightExtras.add(sp);
      });
    });

    parisGroup.add(nightExtras);
    return { nightExtras, stars, eiffelSparkles, eSparkMat };
  }

  function buildJewelleryBox(THREE) {
    const box = new THREE.Group();
    const velvetMat = new THREE.MeshStandardMaterial({ color: 0x631530, roughness: 0.82, metalness: 0.08 });
    const cushionMat = new THREE.MeshStandardMaterial({ color: 0xfbf2e8, roughness: 0.65 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd778, metalness: 0.9, roughness: 0.18 });
    const pearlMat = new THREE.MeshStandardMaterial({
      color: 0xfff8f0,
      emissive: 0xffe5b0,
      emissiveIntensity: 0.35,
      metalness: 0.25,
      roughness: 0.12
    });

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.26), velvetMat);
    box.add(base);

    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.035, 0.21), cushionMat);
    cushion.position.y = 0.048;
    box.add(cushion);

    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.025, 0.025), goldMat);
    clasp.position.set(0, 0.045, 0.135);
    box.add(clasp);

    const earrings = new THREE.Group();
    [-0.068, 0.068].forEach((ex) => {
      const ear = new THREE.Group();
      ear.position.set(ex, 0.086, 0.0);

      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), goldMat);
      stud.position.set(0, 0.008, -0.04);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 8, 14), goldMat);
      ring.position.set(0, 0.004, -0.006);
      ring.rotation.x = Math.PI / 2;

      const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 1), pearlMat);
      drop.scale.set(0.85, 0.72, 1.25);
      drop.position.set(0, 0.006, 0.032);

      const gl = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createGlowTexture('rgba(255,255,255,0.95)', 'rgba(255,220,140,0.45)'),
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          transparent: true,
          opacity: 0
        })
      );
      gl.position.set(0, 0.025, 0.028);
      gl.scale.set(0.08, 0.08, 1);
      ear.add(stud, ring, drop, gl);
      earrings.add(ear);
    });
    box.add(earrings);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.055, -0.13);
    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.26), velvetMat);
    lidMesh.position.set(0, 0.035, 0.13);
    const lidTrim = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.015, 0.22), cushionMat);
    lidTrim.position.set(0, 0.004, 0.13);
    lidPivot.add(lidMesh, lidTrim);
    box.add(lidPivot);

    box.visible = false;
    return { box, lidPivot, earrings };
  }

  function buildStarlitTerrace(THREE) {
    const group = new THREE.Group();
    group.visible = false;
    const colliders = [];

    const deck = new THREE.Mesh(
      new THREE.CylinderGeometry(11.5, 12.2, 0.4, 32),
      new THREE.MeshStandardMaterial({ color: 0x3b3852, roughness: 0.82 })
    );
    deck.position.y = -0.2;
    deck.receiveShadow = true;
    group.add(deck);

    const centerInlay = new THREE.Mesh(
      new THREE.CircleGeometry(4.2, 32),
      new THREE.MeshStandardMaterial({ color: 0x4b4769, roughness: 0.65 })
    );
    centerInlay.rotation.x = -Math.PI / 2;
    centerInlay.position.set(0, 0.015, -1.5);
    group.add(centerInlay);

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x625e7d, roughness: 0.78 });
    for (let i = -5; i <= 5; i++) {
      const ang = (i / 6) * 1.15;
      const px = Math.sin(ang) * 9.8;
      const pz = -Math.cos(ang) * 9.2 + 1.0;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.95, 0.45), stoneMat);
      post.position.set(px, 0.475, pz);
      group.add(post);

      if (i < 5) {
        const nextAng = ((i + 1) / 6) * 1.15;
        const nx = Math.sin(nextAng) * 9.8;
        const nz = -Math.cos(nextAng) * 9.2 + 1.0;
        const midX = (px + nx) / 2;
        const midZ = (pz + nz) / 2;
        const len = Math.hypot(nx - px, nz - pz);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.16, 0.28), stoneMat);
        rail.position.set(midX, 0.9, midZ);
        rail.rotation.y = -Math.atan2(nz - pz, nx - px);
        group.add(rail);
      }
    }

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x4a353b, roughness: 0.8 });
    const archGroup = new THREE.Group();
    archGroup.position.set(0, 0, -4.6);
    [-2.5, 2.5].forEach((ax) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 3.8, 10), woodMat);
      col.position.set(ax, 1.9, 0);
      archGroup.add(col);
    });
    const topArch = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.11, 8, 28, Math.PI), woodMat);
    topArch.position.set(0, 3.8, 0);
    archGroup.add(topArch);

    const bulbGeo = new THREE.SphereGeometry(0.065, 8, 8);
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
    for (let i = 0; i <= 14; i++) {
      const ang = (i / 14) * Math.PI;
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(Math.cos(ang) * 2.5, 3.8 + Math.sin(ang) * 2.5, 0.12);
      archGroup.add(bulb);
    }
    group.add(archGroup);
    colliders.push({ minX: -2.8, maxX: -2.2, minZ: -4.9, maxZ: -4.3 });
    colliders.push({ minX: 2.2, maxX: 2.8, minZ: -4.9, maxZ: -4.3 });

    const giftRing = new THREE.Mesh(
      new THREE.RingGeometry(0.8, 1.05, 32),
      new THREE.MeshBasicMaterial({ color: 0xffe08a, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    giftRing.rotation.x = -Math.PI / 2;
    giftRing.position.set(0, 0.03, -1.6);
    group.add(giftRing);

    const river = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 80),
      new THREE.MeshStandardMaterial({ color: 0x101d3b, roughness: 0.18, metalness: 0.45 })
    );
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, -1.6, -46);
    group.add(river);

    const moonPathMat = new THREE.MeshBasicMaterial({ color: 0xffeec2, transparent: true, opacity: 0.35 });
    const moonStripes = [];
    for (let i = 0; i < 9; i++) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(2.8 + i * 0.9, 0.45), moonPathMat.clone());
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(1.5 + i * 0.55, -1.55, -16 - i * 4.6);
      group.add(stripe);
      moonStripes.push({ mesh: stripe, phase: i * 0.8 });
    }

    const cityMat = new THREE.MeshBasicMaterial({ color: 0x16132b });
    for (let i = -9; i <= 9; i++) {
      if (Math.abs(i) < 2) continue;
      const bw = 4.2 + Math.random() * 2.5;
      const bh = 3.5 + Math.random() * 7.5;
      const bld = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 4), cityMat);
      bld.position.set(i * 4.6, bh / 2 - 1.5, -50 - Math.random() * 6);
      group.add(bld);
    }

    const distTower = new THREE.Group();
    distTower.position.set(0, -1.5, -48);
    const tMat = new THREE.MeshBasicMaterial({ color: 0x3b2f3f });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(4.2, 26, 4), tMat);
    cone.position.y = 13;
    cone.rotation.y = Math.PI / 4;
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe7a0 }));
    beacon.position.y = 26.2;
    distTower.add(cone, beacon);

    const tSparkGeo = new THREE.BufferGeometry();
    const tVerts = [];
    for (let i = 0; i < 62; i++) {
      const h = 2 + Math.random() * 23;
      const rad = (1 - h / 26) * 3.2;
      const ang = Math.random() * Math.PI * 2;
      tVerts.push(Math.cos(ang) * rad, h, Math.sin(ang) * rad);
    }
    tSparkGeo.setAttribute('position', new THREE.Float32BufferAttribute(tVerts, 3));
    const distTowerSparkles = new THREE.Points(
      tSparkGeo,
      new THREE.PointsMaterial({ color: 0xffdf85, size: 0.52, transparent: true, opacity: 0.92 })
    );
    distTower.add(distTowerSparkles);
    group.add(distTower);

    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(5.6, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff8de })
    );
    moon.position.set(11, 24, -64);
    const moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture('rgba(255,244,204,0.78)', 'rgba(170,192,255,0.22)'),
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    moonHalo.position.copy(moon.position);
    moonHalo.scale.set(28, 28, 1);
    group.add(moon, moonHalo);

    const starGeo = new THREE.BufferGeometry();
    const starVerts = [];
    for (let i = 0; i < 350; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.48;
      const r = 68;
      starVerts.push(
        Math.sin(phi) * Math.cos(theta) * r,
        Math.cos(phi) * r + 4,
        Math.sin(phi) * Math.sin(theta) * r - 10
      );
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVerts, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xfff8fd, size: 0.56, transparent: true, opacity: 0.92 })
    );
    group.add(stars);

    const shootingStars = [];
    for (let i = 0; i < 2; i++) {
      const trailGeo = new THREE.BufferGeometry();
      trailGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -4.5, 1.8, 0], 3));
      const line = new THREE.Line(
        trailGeo,
        new THREE.LineBasicMaterial({ color: 0xfff5d6, transparent: true, opacity: 0 })
      );
      group.add(line);
      shootingStars.push({ line, timer: 2.5 + i * 5.0, active: false, life: 0, vx: 18, vy: -7 });
    }

    const fireflyCount = 38;
    const ffGeo = new THREE.BufferGeometry();
    const ffPos = new Float32Array(fireflyCount * 3);
    const ffSeeds = [];
    for (let i = 0; i < fireflyCount; i++) {
      ffPos[i * 3] = (Math.random() - 0.5) * 18;
      ffPos[i * 3 + 1] = 0.6 + Math.random() * 3.8;
      ffPos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 1;
      ffSeeds.push({ x0: ffPos[i * 3], y0: ffPos[i * 3 + 1], z0: ffPos[i * 3 + 2], p: Math.random() * Math.PI * 2 });
    }
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    const fireflies = new THREE.Points(
      ffGeo,
      new THREE.PointsMaterial({ color: 0xffe49e, size: 0.16, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    group.add(fireflies);

    const exitMat = new THREE.Mesh(
      new THREE.RingGeometry(0.62, 0.84, 24),
      new THREE.MeshBasicMaterial({ color: 0xb9ccff, side: THREE.DoubleSide, transparent: true, opacity: 0.82 })
    );
    exitMat.rotation.x = -Math.PI / 2;
    exitMat.position.set(0, 0.03, 7.6);
    group.add(exitMat);

    const exitSign = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createLabelTexture('← EXIT TO PARIS', 'rgba(18, 22, 46, 0.84)', 'rgba(185, 204, 255, 0.8)', '#f2f6ff'),
        transparent: true
      })
    );
    exitSign.position.set(0, 1.55, 8.2);
    exitSign.scale.set(2.5, 0.54, 1);
    group.add(exitSign);

    const moonLight = new THREE.PointLight(0xadc8ff, 1.25, 28);
    moonLight.position.set(8, 12, -10);
    const terraceLight = new THREE.PointLight(0xffcf99, 1.35, 18);
    terraceLight.position.set(0, 4.4, -3.5);
    const giftLight = new THREE.PointLight(0xffe08a, 0, 6);
    giftLight.position.set(0, 1.56, -1.45);
    group.add(moonLight, terraceLight, giftLight);

    const jewellery = buildJewelleryBox(THREE);
    jewellery.box.position.set(0, 1.24, -1.56);
    group.add(jewellery.box);

    const sparkles = [];
    const spGeo = new THREE.OctahedronGeometry(0.05, 0);
    for (let i = 0; i < 20; i++) {
      const m = new THREE.Mesh(
        spGeo,
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffe49e : 0xff9ec7, transparent: true, opacity: 0 })
      );
      m.visible = false;
      group.add(m);
      sparkles.push({ mesh: m, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0 });
    }

    return {
      group,
      colliders,
      exitMat,
      giftRing,
      stars,
      distTowerSparkles,
      moonStripes,
      shootingStars,
      fireflies,
      ffSeeds,
      jewellery,
      giftLight,
      sparkles
    };
  }

  function init(ctx) {
    const {
      THREE, scene, sunLight, hemiLight, parisGroup, madiha, arif,
      showDialogue, closeDialogue, openInteriorById, getActiveInterior, isPlayerMovingCheck
    } = ctx;

    injectStylesAndDOM();
    const blvdAssets = buildBoulevardNightAssets(THREE, parisGroup);
    const st = buildStarlitTerrace(THREE);

    const blvdBar = document.getElementById('s6-boulevard-bar');
    const starlitBar = document.getElementById('s6-starlit-bar');
    const btnNight = document.getElementById('s6-btn-night');
    const btnGoStars = document.getElementById('s6-btn-go-stars');
    const btnSky = document.getElementById('s6-btn-sky');
    const btnGift = document.getElementById('s6-btn-gift');
    const btnMusic = document.getElementById('s6-btn-music');
    const giftCard = document.getElementById('s6-gift-card');
    const giftText = document.getElementById('s6-gift-text');
    const giftSub = document.getElementById('s6-gift-sub');
    const giftActions = document.getElementById('s6-gift-actions');
    const foreverBanner = document.getElementById('s6-forever-banner');

    let isNightMode = false;
    let isInStarlit = false;
    let skyGazeActive = false;
    let giftMode = false;
    let boxTargetOpen = 0;
    let boxOpenAngle = 0;
    let nightIntroShown = false;

    function setMoodFace(char, mood) {
      const f = char.userData.face;
      if (!f) return;
      if (mood === 'happy') {
        f.leftEye.scale.y = 0.42; f.rightEye.scale.y = 0.42;
        f.leftBlush.material.opacity = 0.78; f.rightBlush.material.opacity = 0.78;
        f.mouth.scale.set(1.25, 1.35, 1);
      } else if (mood === 'shy') {
        f.leftEye.scale.y = 0.85; f.rightEye.scale.y = 0.85;
        f.leftBlush.material.opacity = 0.85; f.rightBlush.material.opacity = 0.85;
        f.mouth.scale.set(0.9, 0.95, 1);
      } else {
        f.leftEye.scale.y = 1; f.rightEye.scale.y = 1;
        f.leftBlush.material.opacity = 0.42; f.rightBlush.material.opacity = 0.42;
        f.mouth.scale.set(1, 1, 1);
      }
    }

    function spawnGiftSparkles(count = 16) {
      let spawned = 0;
      for (let i = 0; i < st.sparkles.length && spawned < count; i++) {
        const s = st.sparkles[i];
        if (s.life <= 0) {
          s.mesh.position.set((Math.random() - 0.5) * 0.9, 1.35 + Math.random() * 0.35, -1.5 + (Math.random() - 0.5) * 0.7);
          s.vx = (Math.random() - 0.5) * 0.9;
          s.vy = 0.7 + Math.random() * 1.1;
          s.vz = (Math.random() - 0.5) * 0.7;
          s.life = 1;
          s.maxLife = 1.6 + Math.random() * 0.8;
          s.mesh.material.opacity = 1;
          s.mesh.visible = true;
          spawned += 1;
        }
      }
    }

    function applyBoulevardAtmosphere(s = scene, sun = sunLight, hemi = hemiLight) {
      blvdAssets.nightExtras.visible = isNightMode;
      if (isNightMode) {
        s.background.setHex(0x101836);
        s.fog.color.setHex(0x101836);
        s.fog.near = 28;
        s.fog.far = 112;
        sun.color.setHex(0xb4cbff);
        sun.intensity = 0.52;
        hemi.color.setHex(0x526499);
        hemi.groundColor.setHex(0x5e4230);
        hemi.intensity = 0.78;
      } else {
        s.background.setHex(0x9ec5e8);
        s.fog.color.setHex(0x9ec5e8);
        s.fog.near = 35;
        s.fog.far = 130;
        sun.color.setHex(0xffe6cc);
        sun.intensity = 1.35;
        hemi.color.setHex(0xfff5e8);
        hemi.groundColor.setHex(0x5c4d63);
        hemi.intensity = 0.9;
      }
    }

    function showNightWalkDialogue() {
      showDialogue('Arif', 'The city looks completely different at night.', [
        {
          label: 'It looks magical...',
          onClick: () => {
            saveSpecialMemory('night_walk_paris', 'Paris Night Walk', 'Strolled down the glowing cobblestone boulevard under the Eiffel Tower.', '🌙');
            showDialogue('Arif', 'I wish moments like this could last a little longer.', [
              { label: 'Walk Under the Stars ✨', onClick: () => { closeDialogue(); openInteriorById('starlit'); } },
              { label: 'Keep Strolling', onClick: closeDialogue }
            ]);
          }
        },
        { label: 'Keep Strolling', onClick: closeDialogue }
      ]);
    }

    function refreshBars() {
      btnNight.textContent = isNightMode ? '☀️ Daylight' : '🌙 Night Walk';
      btnNight.classList.toggle('active', isNightMode);
      btnGoStars.style.display = isNightMode ? 'inline-block' : 'none';
      btnSky.classList.toggle('active', skyGazeActive);
      btnMusic.textContent = StarlitAudio.muted ? '🔇 Music OFF' : '🔊 Music ON';
    }

    btnNight.onclick = () => {
      if (getActiveInterior()) return;
      isNightMode = !isNightMode;
      applyBoulevardAtmosphere();
      refreshBars();
      if (isNightMode && !nightIntroShown) {
        nightIntroShown = true;
        showNightWalkDialogue();
      } else if (isNightMode) {
        showToast('🌙 Romantic Night Walk mode ON');
      } else {
        showToast('☀️ Returned to Paris Daytime');
      }
    };

    btnGoStars.onclick = () => {
      if (getActiveInterior()) return;
      openInteriorById('starlit');
    };

    function endGiftPresentation() {
      giftMode = false;
      boxTargetOpen = 0;
      st.jewellery.box.visible = false;
      st.giftLight.intensity = 0;
      giftCard.classList.remove('show');
      [madiha, arif].forEach((ch) => {
        const u = ch.userData;
        u.actionPose = null;
        u.leftArm.rotation.set(0, 0, 0);
        u.rightArm.rotation.set(0, 0, 0);
        if (u.leftElbow) u.leftElbow.rotation.set(0, 0, 0);
        if (u.rightElbow) u.rightElbow.rotation.set(0, 0, 0);
        u.head.rotation.set(0, 0, 0);
        setMoodFace(ch, 'smile');
      });
    }

    function startFinalGiftScene() {
      closeDialogue();
      skyGazeActive = false;
      giftMode = true;
      foreverBanner.classList.remove('show');

      arif.position.set(0, 0, -2.1);
      arif.rotation.y = 0;
      madiha.position.set(0, 0, -0.58);
      madiha.rotation.y = Math.PI;

      arif.userData.actionPose = 'gift_present';
      arif.userData.leftArm.rotation.set(-0.78, 0, 0.16);
      arif.userData.rightArm.rotation.set(-0.78, 0, -0.16);
      if (arif.userData.leftElbow) arif.userData.leftElbow.rotation.set(-0.62, 0, 0.18);
      if (arif.userData.rightElbow) arif.userData.rightElbow.rotation.set(-0.62, 0, -0.18);
      setMoodFace(arif, 'smile');

      madiha.userData.actionPose = 'gift_watch';
      madiha.userData.leftArm.rotation.set(-0.22, 0, 0);
      madiha.userData.rightArm.rotation.set(-0.22, 0, 0);
      if (madiha.userData.leftElbow) madiha.userData.leftElbow.rotation.set(-0.48, 0, 0);
      if (madiha.userData.rightElbow) madiha.userData.rightElbow.rotation.set(-0.48, 0, 0);
      setMoodFace(madiha, 'shy');

      st.jewellery.box.visible = true;
      boxOpenAngle = 0;
      boxTargetOpen = -1.95;
      st.giftLight.intensity = 1.45;
      StarlitAudio.playSparkleChime(true);
      spawnGiftSparkles(12);

      const aff = window.AffectionScore ?? 90;
      giftText.textContent =
        `"Madiha, after every little moment we shared today (${aff}% affection in my heart), I realized today wasn't about visiting beautiful places or doing extraordinary things. It was about making beautiful memories with you."`;
      giftSub.textContent = 'Will you accept this little gift and be mine — making this day and every day after even more special?';
      giftActions.innerHTML = '';

      const acceptBtn = document.createElement('button');
      acceptBtn.className = 's6-choice s6-choice-accept';
      acceptBtn.textContent = 'ACCEPT';
      acceptBtn.onclick = () => {
        setMoodFace(arif, 'happy');
        setMoodFace(madiha, 'happy');
        madiha.userData.leftArm.rotation.set(-0.65, 0, 0.14);
        madiha.userData.rightArm.rotation.set(-0.65, 0, -0.14);
        if (madiha.userData.leftElbow) madiha.userData.leftElbow.rotation.set(-0.78, 0, 0.15);
        if (madiha.userData.rightElbow) madiha.userData.rightElbow.rotation.set(-0.78, 0, -0.15);
        StarlitAudio.playSparkleChime(true);
        spawnGiftSparkles(20);
        foreverBanner.classList.add('show');

        saveSpecialMemory(
          'final_earrings_accepted',
          'The Earrings Gift Under the Stars',
          'Accepted the little velvet box under the moonlight. Some memories deserve to last forever.',
          '💎'
        );

        giftText.textContent = '"I\'m glad you like it. Let\'s keep this beautiful memory."';
        giftSub.textContent = 'Some memories deserve to last forever.';
        giftActions.innerHTML = '';

        const stayBtn = document.createElement('button');
        stayBtn.className = 's6-choice s6-choice-accept';
        stayBtn.textContent = 'Stay Under the Stars';
        stayBtn.onclick = () => {
          endGiftPresentation();
          skyGazeActive = true;
          refreshBars();
        };
        giftActions.appendChild(stayBtn);
      };

      const laterBtn = document.createElement('button');
      laterBtn.className = 's6-choice s6-choice-later';
      laterBtn.textContent = 'NOT NOW';
      laterBtn.onclick = () => {
        boxTargetOpen = 0;
        st.giftLight.intensity = 0.2;
        setMoodFace(arif, 'smile');
        setMoodFace(madiha, 'smile');
        StarlitAudio.playSparkleChime(false);

        saveSpecialMemory(
          'final_earrings_shared_day',
          'An Evening Shared Under the Stars',
          'Chose to simply share the quiet moonlight together — no rush, just a lovely day.',
          '🌙'
        );

        giftText.textContent = '"That\'s completely okay. I\'m just happy we got to share this day."';
        giftSub.textContent = '';
        giftActions.innerHTML = '';

        const okBtn = document.createElement('button');
        okBtn.className = 's6-choice s6-choice-later';
        okBtn.textContent = 'Stay Under the Stars';
        okBtn.onclick = () => {
          endGiftPresentation();
          foreverBanner.classList.remove('show');
          refreshBars();
        };
        giftActions.appendChild(okBtn);
      };

      giftActions.appendChild(acceptBtn);
      giftActions.appendChild(laterBtn);
      giftCard.classList.add('show');
    }

    function openStarlitPrompt() {
      skyGazeActive = false;
      refreshBars();
      showDialogue('Arif', 'Look up, Madiha. The sky is beautiful tonight.', [
        {
          label: 'Look Up at the Stars 🌌',
          onClick: () => {
            closeDialogue();
            skyGazeActive = true;
            refreshBars();
            saveSpecialMemory('under_the_stars', 'Looked Up at the Paris Stars', 'Watched shooting stars drift past the moon together.', '🌌');
            setTimeout(() => {
              if (isInStarlit && !giftMode) {
                showDialogue('Arif', 'Before tonight ends… I brought one little thing for you.', [
                  { label: "See Arif's Gift 🎁", onClick: startFinalGiftScene },
                  { label: 'Keep Watching Stars', onClick: closeDialogue }
                ]);
              }
            }, 3400);
          }
        },
        { label: "See Arif's Gift 🎁", onClick: startFinalGiftScene },
        { label: 'Explore Terrace', onClick: closeDialogue }
      ]);
    }

    btnSky.onclick = () => {
      skyGazeActive = !skyGazeActive;
      if (skyGazeActive) saveSpecialMemory('under_the_stars', 'Looked Up at the Paris Stars', 'Watched shooting stars drift past the moon together.', '🌌');
      refreshBars();
    };
    btnGift.onclick = startFinalGiftScene;
    btnMusic.onclick = () => {
      StarlitAudio.toggleMute();
      refreshBars();
    };

    const venue = {
      id: 'starlit',
      name: 'Under the Stars — Eiffel Overlook',
      group: st.group,
      exitMat: st.exitMat,
      colliders: st.colliders,
      bounds: { minX: -8.2, maxX: 8.2, minZ: -6.2, maxZ: 8.4 },
      camClamp: { minX: -10.5, maxX: 10.5, minZ: -6.5, maxZ: 12.0 },
      spawnMadiha: new THREE.Vector3(-0.7, 0, 4.2),
      spawnArif: new THREE.Vector3(0.7, 0, 4.2),
      exitSpawn: new THREE.Vector3(0, 0, -35.0),
      exitYaw: 0,
      bgColor: 0x0b1028,
      fogNear: 24,
      fogFar: 92,
      shopkeeper: null,
      flames: [],
      stations: [
        {
          id: 'starlit_gift_spot',
          label: 'Share a Moment with Arif',
          x: 0, z: -1.6,
          message: 'Look up, Madiha. The sky is beautiful tonight.'
        }
      ]
    };

    function addDoorMarker(pg, doorMarkers) {
      const g = new THREE.Group();
      g.position.set(0, 0, -37.0);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.68, 0.92, 28),
        new THREE.MeshBasicMaterial({ color: 0xffe08a, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.08;

      const inner = new THREE.Mesh(
        new THREE.CircleGeometry(0.6, 24),
        new THREE.MeshBasicMaterial({ color: 0x99b8ff, transparent: true, opacity: 0.25 })
      );
      inner.rotation.x = -Math.PI / 2;
      inner.position.y = 0.07;

      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createLabelTexture('Enter Under the Stars ✨', 'rgba(18, 22, 46, 0.88)', 'rgba(255, 224, 138, 0.9)', '#fff5d8'),
          transparent: true
        })
      );
      sprite.position.y = 1.72;
      sprite.scale.set(2.9, 0.6, 1);

      g.add(ring, inner, sprite);
      pg.add(g);

      doorMarkers.push({
        id: 'starlit',
        label: 'Visit Under the Stars ✨',
        x: 0, z: -37.0,
        color: 0xffe08a,
        group: g,
        ring,
        sprite,
        baseY: 1.72
      });
    }

    function update(dt, elapsed) {
      if (!isInStarlit && isNightMode) {
        blvdAssets.eSparkMat.opacity = 0.72 + Math.sin(elapsed * 9.5) * 0.22;
        blvdAssets.stars.material.opacity = 0.78 + Math.sin(elapsed * 2.2) * 0.14;
        return;
      }

      if (!isInStarlit) return;

      if (skyGazeActive && !giftMode && isPlayerMovingCheck()) {
        skyGazeActive = false;
        refreshBars();
      }

      st.giftRing.scale.setScalar(1 + Math.sin(elapsed * 2.6) * 0.07);
      st.stars.material.opacity = 0.78 + Math.sin(elapsed * 2.0) * 0.16;
      st.distTowerSparkles.material.opacity = 0.68 + Math.sin(elapsed * 8.5) * 0.28;

      st.moonStripes.forEach((ms) => {
        ms.mesh.material.opacity = 0.18 + Math.sin(elapsed * 2.2 + ms.phase) * 0.14;
      });

      const posAttr = st.fireflies.geometry.attributes.position;
      for (let i = 0; i < st.ffSeeds.length; i++) {
        const s = st.ffSeeds[i];
        posAttr.setXYZ(
          i,
          s.x0 + Math.sin(elapsed * 0.8 + s.p) * 0.45,
          s.y0 + Math.sin(elapsed * 1.1 + s.p * 1.3) * 0.35,
          s.z0 + Math.cos(elapsed * 0.7 + s.p) * 0.45
        );
      }
      posAttr.needsUpdate = true;

      st.shootingStars.forEach((ss) => {
        if (!ss.active) {
          ss.timer -= dt;
          if (ss.timer <= 0) {
            ss.active = true;
            ss.life = 0;
            ss.line.position.set(-28 - Math.random() * 12, 32 + Math.random() * 10, -54);
            ss.line.material.opacity = 0.9;
          }
        } else {
          ss.life += dt;
          ss.line.position.x += ss.vx * dt;
          ss.line.position.y += ss.vy * dt;
          ss.line.material.opacity = Math.max(0, 1 - ss.life / 1.45);
          if (ss.life >= 1.45) {
            ss.active = false;
            ss.timer = 6 + Math.random() * 5;
            ss.line.material.opacity = 0;
          }
        }
      });

      if (st.jewellery.box.visible) {
        boxOpenAngle += (boxTargetOpen - boxOpenAngle) * Math.min(1, dt * 4.2);
        st.jewellery.lidPivot.rotation.x = boxOpenAngle;
        st.jewellery.earrings.children.forEach((ear, idx) => {
          const gl = ear.children[3];
          if (gl) {
            gl.material.opacity = boxOpenAngle < -0.5 ? 0.5 + Math.sin(elapsed * 6.5 + idx * 2) * 0.45 : 0;
          }
        });
      }

      for (let i = 0; i < st.sparkles.length; i++) {
        const s = st.sparkles[i];
        if (s.life <= 0) continue;
        s.life -= dt / s.maxLife;
        if (s.life <= 0) {
          s.mesh.visible = false;
          continue;
        }
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y += s.vy * dt;
        s.mesh.position.z += s.vz * dt;
        s.mesh.rotation.y += dt * 3;
        s.mesh.material.opacity = Math.max(0, s.life);
      }
    }

    function applyCamera(camera, dt) {
      if (!isInStarlit) return false;
      if (giftMode) {
        camera.position.lerp(new THREE.Vector3(1.22, 1.48, -0.46), Math.min(1, dt * 3.8));
        camera.lookAt(0, 1.28, -1.76);
        return true;
      }
      if (skyGazeActive) {
        camera.position.lerp(new THREE.Vector3(0, 1.65, 3.8), Math.min(1, dt * 2.5));
        camera.lookAt(2.5, 11.5, -28);
        return true;
      }
      return false;
    }

    return {
      venue,
      addDoorMarker,
      applyBoulevardAtmosphere,
      openStarlitPrompt,
      onBoulevardVisibility: (show) => {
        blvdBar.classList.toggle('show', Boolean(show));
        if (show) refreshBars();
      },
      onEnter: () => {
        isInStarlit = true;
        isNightMode = true;
        skyGazeActive = false;
        giftMode = false;
        blvdBar.classList.remove('show');
        starlitBar.classList.add('show');
        foreverBanner.classList.remove('show');
        StarlitAudio.start();
        refreshBars();
        setTimeout(() => {
          if (isInStarlit) openStarlitPrompt();
        }, 560);
      },
      onExit: () => {
        isInStarlit = false;
        skyGazeActive = false;
        endGiftPresentation();
        foreverBanner.classList.remove('show');
        starlitBar.classList.remove('show');
        StarlitAudio.stop();
        refreshBars();
      },
      isOverlayOpen: () => giftMode,
      update,
      applyCamera
    };
  }

  window.Stage6NightFinale = { init };
})();
