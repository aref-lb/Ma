// Stage 4: Full Dialogue, Shopping, Gifts, Handwritten Letters, Expressions, Props & Photo Booth
(function () {
  const DONUTS = [
    { id: 'chocolate', name: 'Chocolate Donut', desc: 'Rich dark cocoa glaze', color: 0x4f2c1c, hex: '#633824', sprinkles: false },
    { id: 'strawberry', name: 'Strawberry Donut', desc: 'Sweet berry icing', color: 0xe33d5f, hex: '#e33d5f', sprinkles: false },
    { id: 'pink', name: 'Pink-Glazed Donut', desc: 'Classic glossy rose glaze', color: 0xff9ec7, hex: '#ff9ec7', sprinkles: false },
    { id: 'sprinkle', name: 'Sprinkle Donut', desc: 'Vanilla glaze & rainbow sprinkles', color: 0xfff0d9, hex: '#ffe3b8', sprinkles: true }
  ];

  const STATIONERY = [
    { id: 'notebook', name: 'Notebooks', desc: 'Pastel linen-bound notebook', color: 0xff8fb8, icon: '📓' },
    { id: 'journal', name: 'Journals', desc: 'Cream keepsake travel journal', color: 0xdcb472, icon: '📔' },
    { id: 'pens', name: 'Pens', desc: 'Smooth brass Paris fountain pen', color: 0x2f4d7a, icon: '🖊️' },
    { id: 'pencils', name: 'Pencils', desc: 'Rosewood sketching pencil set', color: 0xf2c95c, icon: '✏️' },
    { id: 'stickers', name: 'Stickers', desc: 'Eiffel Tower & heart sticker pack', color: 0x82c99d, icon: '✨' },
    { id: 'card', name: 'Greeting Cards', desc: 'Gold-trimmed pressed card', color: 0xffd6e6, icon: '💌' }
  ];

  const COFFEE_MENU = [
    { id: 'cafelait', name: 'Creamy Milk Coffee', desc: 'Warm espresso with silky milk', icon: '☕' },
    { id: 'caramel', name: 'Caramel Latte', desc: 'Sweet Paris caramel swirl', icon: '🍮' },
    { id: 'cocoa', name: 'Hot Cocoa', desc: 'Rich velvety chocolate cup', icon: '🍫' }
  ];

  const BISTRO_MENU = [
    { id: 'soup', name: 'French Onion Soup & Cider', desc: 'Cozy classic by candlelight', icon: '🍲' },
    { id: 'pasta', name: 'Truffle Pasta & Cider', desc: 'Warm creamy dinner for two', icon: '🍝' },
    { id: 'brulee', name: 'Vanilla Custard & Sparkling Cider', desc: 'Caramelized sweet evening treat', icon: '🍨' }
  ];

  const LETTERS = [
    {
      id: 'note_1',
      title: 'Note 1 — Ordinary Days',
      text: "Some people make ordinary days feel special. You're one of those people, Madiha."
    },
    {
      id: 'note_2',
      title: 'Note 2 — Every Little Moment',
      text: 'If I could save one moment from today, it would be every little moment spent with you.'
    },
    {
      id: 'note_3',
      title: 'Note 3 — Enough With You',
      text: "I don't need a perfect day. A little time with you is enough to make it memorable."
    },
    {
      id: 'note_4',
      title: 'Note 4 — My Favourite Place',
      text: "Among all the places in this beautiful city, my favourite place is wherever you're standing."
    }
  ];

  const PHOTO_POSES = [
    { id: 'photo_cute', label: 'Cute Pose', icon: '🥰', sub: 'Soft tilt & rosy cheeks' },
    { id: 'photo_funny', label: 'Funny Pose', icon: '🤪', sub: 'Silly arms & big grin' },
    { id: 'photo_heart', label: 'Heart Pose', icon: '🫶', sub: 'Half-hearts together' },
    { id: 'photo_smile', label: 'Natural Smile', icon: '😊', sub: 'Warm side-by-side portrait' }
  ];

  function createInitialMemoryState() {
    const empty = {
      photos: [],
      letters: [],
      donuts: [],
      stationery: [],
      coffeeMoments: [],
      concertMemories: [],
      specialMoments: []
    };
    try {
      const raw = localStorage.getItem('arif_madiha_paris_memories_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...empty, ...parsed };
      }
    } catch (e) {}
    return empty;
  }

  window.MemoryState = createInitialMemoryState();

  function persistMemories() {
    try {
      localStorage.setItem('arif_madiha_paris_memories_v1', JSON.stringify(window.MemoryState));
    } catch (e) {
      if (window.MemoryState.photos.length > 3) {
        try {
          const slim = { ...window.MemoryState, photos: window.MemoryState.photos.slice(-3) };
          localStorage.setItem('arif_madiha_paris_memories_v1', JSON.stringify(slim));
        } catch (err) {}
      }
    }
  }

  function countMemories() {
    const m = window.MemoryState;
    return (
      m.photos.length +
      m.letters.length +
      m.donuts.length +
      m.stationery.length +
      m.coffeeMoments.length +
      m.concertMemories.length +
      m.specialMoments.length
    );
  }

  let audioCtx = null;
  function getAudio() {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) {}
    return audioCtx;
  }

  function playChime() {
    const ac = getAudio();
    if (!ac) return;
    const now = ac.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.08 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.45);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.5);
    });
  }

  function playShutter() {
    const ac = getAudio();
    if (!ac) return;
    const bufferSize = Math.floor(ac.sampleRate * 0.08);
    const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const gain = ac.createGain();
    gain.gain.value = 0.22;
    src.connect(gain);
    gain.connect(ac.destination);
    src.start();
  }

  function injectStylesAndDOM() {
    if (document.getElementById('stage4-styles')) return;
    const style = document.createElement('style');
    style.id = 'stage4-styles';
    style.textContent = `
      #s4-hud-wrap {
        position: fixed; top: 14px; right: 16px; z-index: 23;
        display: none; gap: 8px; align-items: center;
      }
      #s4-hud-wrap.show { display: flex; }
      .s4-pill-btn {
        padding: 7px 14px; border-radius: 999px; border: 1px solid rgba(255, 200, 224, 0.45);
        background: rgba(28, 16, 40, 0.8); color: #ffeaf3; cursor: pointer;
        font-family: system-ui, sans-serif; font-size: 0.78rem; font-weight: 600;
        backdrop-filter: blur(8px); transition: transform 0.15s ease, background 0.2s ease;
      }
      .s4-pill-btn:active { transform: scale(0.95); }
      .s4-pill-btn.pulse {
        border-color: #ff9ec7;
        box-shadow: 0 0 14px rgba(255, 126, 179, 0.55);
      }

      #s4-toast {
        position: fixed; top: 62px; left: 50%; transform: translateX(-50%) translateY(-10px);
        z-index: 60; opacity: 0; pointer-events: none; transition: opacity 0.3s ease, transform 0.3s ease;
        background: rgba(34, 18, 44, 0.94); border: 1px solid rgba(255, 196, 222, 0.55);
        color: #ffe8f2; padding: 9px 18px; border-radius: 999px;
        font-family: system-ui, sans-serif; font-size: 0.82rem; font-weight: 600;
        box-shadow: 0 10px 28px rgba(0,0,0,0.45); white-space: nowrap;
      }
      #s4-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

      #s4-flash {
        position: fixed; inset: 0; z-index: 70; pointer-events: none;
        background: #ffffff; opacity: 0; transition: opacity 0.28s ease-out;
      }
      #s4-flash.bang { opacity: 1; transition: none; }

      #s4-countdown {
        position: fixed; inset: 0; z-index: 65; pointer-events: none;
        display: none; align-items: center; justify-content: center;
        font-family: system-ui, sans-serif; font-size: 5rem; font-weight: 800;
        color: #fff; text-shadow: 0 4px 28px rgba(255, 80, 150, 0.85);
      }
      #s4-countdown.show { display: flex; }

      .s4-modal-backdrop {
        position: fixed; inset: 0; z-index: 55; display: none;
        align-items: center; justify-content: center; padding: 18px;
        background: rgba(14, 8, 22, 0.72); backdrop-filter: blur(8px);
      }
      .s4-modal-backdrop.show { display: flex; }
      .s4-modal {
        width: min(94vw, 500px); max-height: 86vh; overflow-y: auto;
        padding: 24px 22px; border-radius: 20px;
        background: linear-gradient(160deg, rgba(44, 24, 56, 0.96), rgba(24, 15, 34, 0.96));
        border: 1px solid rgba(255, 200, 224, 0.4);
        box-shadow: 0 24px 64px rgba(0,0,0,0.6); color: #fff;
      }
      .s4-modal h3 { font-family: Georgia, serif; font-size: 1.28rem; color: #ffe1ed; margin-bottom: 6px; }
      .s4-modal .s4-sub { font-size: 0.9rem; font-style: italic; color: #e8d3df; margin-bottom: 16px; line-height: 1.45; }
      .s4-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px; }
      @media (max-width: 400px) { .s4-grid { grid-template-columns: 1fr; } }
      .s4-item-card {
        padding: 12px; border-radius: 14px; text-align: left; cursor: pointer;
        background: rgba(255, 255, 255, 0.07); border: 1px solid rgba(255, 198, 222, 0.28);
        color: #fff; font-family: system-ui, sans-serif; transition: background 0.2s, border-color 0.2s, transform 0.12s;
      }
      .s4-item-card:hover, .s4-item-card.active {
        background: rgba(255, 126, 179, 0.25); border-color: #ff9ec7;
      }
      .s4-item-card:active { transform: scale(0.97); }
      .s4-swatch {
        display: inline-block; width: 16px; height: 16px; border-radius: 50%;
        vertical-align: middle; margin-right: 6px; border: 1px solid rgba(255,255,255,0.65);
      }
      .s4-item-title { font-weight: 700; font-size: 0.9rem; margin-bottom: 3px; }
      .s4-item-desc { font-size: 0.76rem; color: #e0cdd8; }
      .s4-actions { display: flex; justify-content: flex-end; gap: 10px; flex-wrap: wrap; }
      .s4-btn {
        padding: 9px 18px; border-radius: 999px; border: 1px solid rgba(255, 198, 222, 0.45);
        background: rgba(255, 255, 255, 0.1); color: #ffeaf3; cursor: pointer;
        font-family: system-ui, sans-serif; font-weight: 600; font-size: 0.84rem;
      }
      .s4-btn-primary {
        border: none; background: linear-gradient(135deg, #ff7eb3, #ff4d8d); color: #fff;
        box-shadow: 0 6px 18px rgba(255, 77, 141, 0.35);
      }

      .s4-parchment {
        background: linear-gradient(160deg, #fff8ec, #f7e6cf); color: #3d272e;
        padding: 22px 20px; border-radius: 14px; border: 1.5px solid #d4af7a;
        font-family: Georgia, serif; font-size: 1.04rem; line-height: 1.65; font-style: italic;
        margin: 12px 0 16px; box-shadow: inset 0 0 24px rgba(180, 130, 80, 0.14);
        position: relative;
      }
      .s4-seal {
        display: inline-block; width: 28px; height: 28px; line-height: 28px; text-align: center;
        border-radius: 50%; background: #c23656; color: #ffe8d6; font-size: 0.8rem;
        margin-right: 8px; vertical-align: middle; font-style: normal;
      }

      #s4-photo-dock {
        position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%); z-index: 52;
        width: min(94vw, 540px); padding: 14px 16px; border-radius: 18px; display: none;
        background: rgba(20, 14, 30, 0.9); border: 1px solid rgba(255, 198, 224, 0.45);
        backdrop-filter: blur(10px);
      }
      #s4-photo-dock.show { display: block; }
      #s4-photo-dock h4 { font-family: Georgia, serif; font-size: 0.98rem; color: #ffe1ed; margin-bottom: 8px; }
      .s4-pose-row { display: flex; gap: 7px; flex-wrap: wrap; margin-bottom: 11px; }
      .s4-pose-btn {
        flex: 1 1 auto; padding: 7px 10px; border-radius: 999px; cursor: pointer;
        border: 1px solid rgba(255, 198, 224, 0.35); background: rgba(255, 255, 255, 0.08);
        color: #fff; font-family: system-ui, sans-serif; font-size: 0.78rem; font-weight: 600;
      }
      .s4-pose-btn.active {
        background: rgba(255, 126, 179, 0.38); border-color: #ff9ec7;
      }

      .s4-polaroid {
        background: #fffdfb; padding: 12px 12px 24px; border-radius: 6px;
        box-shadow: 0 16px 42px rgba(0,0,0,0.55); max-width: 310px; margin: 0 auto 14px;
        color: #3a2630; text-align: center;
      }
      .s4-polaroid img { width: 100%; border-radius: 3px; display: block; }
      .s4-polaroid .cap { font-family: Georgia, serif; font-style: italic; font-size: 0.92rem; margin-top: 10px; }
      .s4-polaroid .meta { font-family: system-ui, sans-serif; font-size: 0.7rem; color: #8c6a78; margin-top: 3px; }
    `;
    document.head.appendChild(style);

    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div id="s4-hud-wrap">
        <button class="s4-pill-btn pulse" id="s4-letters-btn">💌 Letters (<span id="s4-letter-count">0</span>/4)</button>
        <div class="s4-pill-btn" id="s4-mem-badge" style="cursor:default;">✨ <span id="s4-mem-count">0</span></div>
      </div>
      <div id="s4-toast"></div>
      <div id="s4-flash"></div>
      <div id="s4-countdown">3</div>

      <div class="s4-modal-backdrop" id="s4-picker-modal">
        <div class="s4-modal">
          <h3 id="s4-picker-title"></h3>
          <p class="s4-sub" id="s4-picker-sub"></p>
          <div class="s4-grid" id="s4-picker-grid"></div>
          <div class="s4-actions">
            <button class="s4-btn" id="s4-picker-close">Close</button>
          </div>
        </div>
      </div>

      <div class="s4-modal-backdrop" id="s4-letter-modal">
        <div class="s4-modal">
          <h3>💌 Handwritten Letters from Arif</h3>
          <p class="s4-sub">"I wrote something for you. You can read it whenever you like."</p>
          <div id="s4-letter-list" class="s4-grid"></div>
          <div id="s4-letter-view" style="display:none;">
            <div class="s4-parchment">
              <div style="margin-bottom:8px; font-style:normal; font-family:system-ui,sans-serif; font-size:0.78rem; font-weight:700; color:#8f3a52;">
                <span class="s4-seal">A</span><span id="s4-letter-heading"></span>
              </div>
              <div id="s4-letter-body"></div>
              <div style="text-align:right; margin-top:12px; font-size:0.9rem; color:#6b3b4b;">— Arif</div>
            </div>
            <div class="s4-actions">
              <button class="s4-btn" id="s4-letter-back">All Notes</button>
              <button class="s4-btn s4-btn-primary" id="s4-letter-save">Save Letter</button>
            </div>
          </div>
          <div class="s4-actions" id="s4-letter-footer">
            <button class="s4-btn" id="s4-letter-close">Close</button>
          </div>
        </div>
      </div>

      <div id="s4-photo-dock">
        <h4>📸 Photo Booth Studio — Choose a Pose</h4>
        <div class="s4-pose-row" id="s4-pose-row"></div>
        <div class="s4-actions" style="justify-content:space-between;">
          <button class="s4-btn" id="s4-photo-exit">Done</button>
          <button class="s4-btn s4-btn-primary" id="s4-photo-snap">📸 Snap Photo</button>
        </div>
      </div>

      <div class="s4-modal-backdrop" id="s4-photo-preview">
        <div class="s4-modal" style="text-align:center;">
          <h3>Saved to Our Little Memories</h3>
          <p class="s4-sub">"This one's definitely going into our memory book."</p>
          <div class="s4-polaroid">
            <img id="s4-polaroid-img" alt="Paris Photo Booth Polaroid" />
            <div class="cap" id="s4-polaroid-cap"></div>
            <div class="meta">Arif &amp; Madiha • Paris</div>
          </div>
          <div class="s4-actions" style="justify-content:center;">
            <button class="s4-btn" id="s4-preview-again">Take Another</button>
            <button class="s4-btn s4-btn-primary" id="s4-preview-keep">Keep Exploring</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
  }

  function attachFacialFeatures(THREE, char) {
    if (char.userData.face) return;
    const head = char.userData.head;
    if (!head) return;

    if (char.userData.hair) {
      char.userData.hair.rotation.x = -0.44;
      char.userData.hair.position.set(0, 1.675, -0.02);
    }

    const face = new THREE.Group();
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1d1414 });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const browMat = new THREE.MeshBasicMaterial({ color: 0x261a18 });
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xff8fa8, transparent: true, opacity: 0.45 });
    const mouthMat = new THREE.MeshBasicMaterial({ color: 0xa64458 });

    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), eyeMat);
    leftEye.position.set(-0.08, -0.005, 0.228);
    const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), eyeMat);
    rightEye.position.set(0.08, -0.005, 0.228);

    const lGlint = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), glintMat);
    lGlint.position.set(-0.007, 0.008, 0.019); leftEye.add(lGlint);
    const rGlint = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), glintMat);
    rGlint.position.set(-0.007, 0.008, 0.019); rightEye.add(rGlint);

    const leftBrow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 0.01), browMat);
    leftBrow.position.set(-0.08, 0.04, 0.224);
    const rightBrow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 0.01), browMat);
    rightBrow.position.set(0.08, 0.04, 0.224);

    const leftBlush = new THREE.Mesh(new THREE.CircleGeometry(0.032, 10), blushMat);
    leftBlush.position.set(-0.125, -0.055, 0.205);
    leftBlush.rotation.y = -0.5;
    const rightBlush = new THREE.Mesh(new THREE.CircleGeometry(0.032, 10), blushMat);
    rightBlush.position.set(0.125, -0.055, 0.205);
    rightBlush.rotation.y = 0.5;

    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.0085, 6, 12, Math.PI), mouthMat);
    mouth.position.set(0, -0.072, 0.222);
    mouth.rotation.z = Math.PI;

    face.add(leftEye, rightEye, leftBrow, rightBrow, leftBlush, rightBlush, mouth);
    head.add(face);

    char.userData.face = { leftEye, rightEye, leftBrow, rightBrow, leftBlush, rightBlush, mouth, mood: 'smile' };
  }

  function setExpression(char, mood) {
    const f = char.userData.face;
    if (!f) return;
    f.mood = mood;
    f.leftEye.scale.set(1, 1, 1);
    f.rightEye.scale.set(1, 1, 1);
    f.leftBrow.rotation.z = 0;
    f.rightBrow.rotation.z = 0;
    f.leftBlush.material.opacity = 0.42;
    f.rightBlush.material.opacity = 0.42;
    f.mouth.scale.set(1, 1, 1);
    f.mouth.rotation.z = Math.PI;
    f.mouth.position.y = -0.072;

    if (mood === 'happy') {
      f.leftEye.scale.y = 0.42;
      f.rightEye.scale.y = 0.42;
      f.leftBlush.material.opacity = 0.72;
      f.rightBlush.material.opacity = 0.72;
      f.mouth.scale.set(1.25, 1.35, 1);
    } else if (mood === 'shy') {
      f.leftBrow.rotation.z = -0.18;
      f.rightBrow.rotation.z = 0.18;
      f.leftBlush.material.opacity = 0.85;
      f.rightBlush.material.opacity = 0.85;
      f.mouth.scale.set(0.8, 0.85, 1);
    } else if (mood === 'funny') {
      f.leftEye.scale.y = 1.25;
      f.rightEye.scale.y = 0.25;
      f.leftBrow.rotation.z = 0.25;
      f.rightBrow.rotation.z = -0.25;
      f.mouth.scale.set(1.3, 1.4, 1);
      f.mouth.rotation.z = Math.PI + 0.18;
    } else if (mood === 'sip') {
      f.leftEye.scale.y = 0.25;
      f.rightEye.scale.y = 0.25;
      f.mouth.scale.set(0.5, 0.65, 1);
    }
  }

  function makeDonutProp(THREE, colorHex, sprinkles) {
    const g = new THREE.Group();
    const dough = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.048, 8, 14),
      new THREE.MeshStandardMaterial({ color: 0xd99a5b, roughness: 0.8 })
    );
    dough.rotation.x = Math.PI / 2;
    const icing = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.05, 8, 14),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.3 })
    );
    icing.rotation.x = Math.PI / 2;
    icing.position.y = 0.015;
    icing.scale.set(0.98, 0.98, 0.72);
    g.add(dough, icing);
    if (sprinkles) {
      const cols = [0xff4d8d, 0xffe066, 0x5ce1e6, 0xffffff];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const sp = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.012, 0.012), new THREE.MeshBasicMaterial({ color: cols[i % 4] }));
        sp.position.set(Math.cos(a) * 0.11, 0.052, Math.sin(a) * 0.11);
        g.add(sp);
      }
    }
    return g;
  }

  function makeCupProp(THREE) {
    const g = new THREE.Group();
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.05, 0.15, 10),
      new THREE.MeshStandardMaterial({ color: 0xfff6ea, roughness: 0.35 })
    );
    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.064, 0.058, 0.06, 10),
      new THREE.MeshStandardMaterial({ color: 0xc28a5e, roughness: 0.85 })
    );
    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072, 0.072, 0.025, 10),
      new THREE.MeshStandardMaterial({ color: 0x3b2820 })
    );
    lid.position.y = 0.082;
    g.add(cup, sleeve, lid);
    return g;
  }

  function makeEnvelopeProp(THREE, opened) {
    const g = new THREE.Group();
    const paper = new THREE.Mesh(
      new THREE.BoxGeometry(opened ? 0.32 : 0.24, opened ? 0.22 : 0.16, 0.02),
      new THREE.MeshStandardMaterial({ color: 0xfff5e0, roughness: 0.7 })
    );
    const seal = new THREE.Mesh(
      new THREE.CircleGeometry(0.032, 10),
      new THREE.MeshBasicMaterial({ color: 0xc9385a })
    );
    seal.position.set(0, 0, 0.014);
    g.add(paper, seal);
    return g;
  }

  function makeGiftProp(THREE, colorHex) {
    const g = new THREE.Group();
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.16, 0.22),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 })
    );
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.17, 0.045),
      new THREE.MeshStandardMaterial({ color: 0xffe49e, metalness: 0.25 })
    );
    g.add(box, rib);
    return g;
  }

  function clearHeldProp(char) {
    if (char.userData.heldProp) {
      char.userData.heldProp.parent?.remove(char.userData.heldProp);
      char.userData.heldProp = null;
    }
  }

  function attachHeldProp(char, mesh, side = 'right') {
    clearHeldProp(char);
    const u = char.userData;
    const hand = side === 'left' ? u.leftHand : u.rightHand;
    if (hand) {
      mesh.position.set(0, -0.045, 0.07);
      hand.add(mesh);
    } else {
      const arm = side === 'left' ? u.leftArm : u.rightArm;
      mesh.position.set(0, -0.28, 0.08);
      arm.add(mesh);
    }
    u.heldProp = mesh;
  }

  const heartParticles = [];
  function createHeartMesh(THREE, scale = 1) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.06);
    shape.bezierCurveTo(0, 0.12, -0.1, 0.14, -0.1, 0.05);
    shape.bezierCurveTo(-0.1, -0.02, 0, -0.07, 0, -0.12);
    shape.bezierCurveTo(0, -0.07, 0.1, -0.02, 0.1, 0.05);
    shape.bezierCurveTo(0.1, 0.14, 0, 0.12, 0, 0.06);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false });
    const mat = new THREE.MeshBasicMaterial({ color: 0xff6fa6, transparent: true, opacity: 0.92 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.scale.setScalar(scale);
    return mesh;
  }

  function spawnHearts(THREE, parent, originPos, count = 4) {
    for (let i = 0; i < count; i++) {
      const h = createHeartMesh(THREE, 0.75 + Math.random() * 0.45);
      h.position.set(
        originPos.x + (Math.random() - 0.5) * 0.9,
        originPos.y + 2.02 + Math.random() * 0.25,
        originPos.z + (Math.random() - 0.5) * 0.6
      );
      parent.add(h);
      heartParticles.push({
        mesh: h,
        life: 0,
        maxLife: 1.5 + Math.random() * 0.6,
        vx: (Math.random() - 0.5) * 0.3,
        vy: 0.65 + Math.random() * 0.35
      });
    }
  }

  function drawRoundedCard(ctx, x, y, w, h, r) {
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

  let api = null;

  function init(ctx) {
    const { THREE, camera, renderer, madiha, arif, showDialogue, closeDialogue, getActiveInterior, isSeated, sitAtStation, standUp } = ctx;
    injectStylesAndDOM();

    attachFacialFeatures(THREE, madiha);
    attachFacialFeatures(THREE, arif);
    setExpression(madiha, 'smile');
    setExpression(arif, 'smile');

    const hudWrap = document.getElementById('s4-hud-wrap');
    const letterCountEl = document.getElementById('s4-letter-count');
    const memCountEl = document.getElementById('s4-mem-count');
    const lettersBtn = document.getElementById('s4-letters-btn');
    const toastEl = document.getElementById('s4-toast');
    const flashEl = document.getElementById('s4-flash');
    const countdownEl = document.getElementById('s4-countdown');

    const pickerModal = document.getElementById('s4-picker-modal');
    const pickerTitle = document.getElementById('s4-picker-title');
    const pickerSub = document.getElementById('s4-picker-sub');
    const pickerGrid = document.getElementById('s4-picker-grid');
    document.getElementById('s4-picker-close').onclick = () => pickerModal.classList.remove('show');

    const letterModal = document.getElementById('s4-letter-modal');
    const letterList = document.getElementById('s4-letter-list');
    const letterView = document.getElementById('s4-letter-view');
    const letterFooter = document.getElementById('s4-letter-footer');
    const letterHeading = document.getElementById('s4-letter-heading');
    const letterBody = document.getElementById('s4-letter-body');
    const letterSaveBtn = document.getElementById('s4-letter-save');

    const photoDock = document.getElementById('s4-photo-dock');
    const poseRow = document.getElementById('s4-pose-row');
    const photoPreview = document.getElementById('s4-photo-preview');
    const polaroidImg = document.getElementById('s4-polaroid-img');
    const polaroidCap = document.getElementById('s4-polaroid-cap');

    let photoModeActive = false;
    let selectedPose = PHOTO_POSES[0];
    let isCapturing = false;
    let currentOpenLetter = null;
    let toastTimer = null;

    function refreshBadges() {
      letterCountEl.textContent = String(window.MemoryState.letters.length);
      memCountEl.textContent = String(countMemories());
      if (window.MemoryState.letters.length >= 4) lettersBtn.classList.remove('pulse');
    }
    refreshBadges();

    function showToast(msg) {
      toastEl.textContent = msg;
      toastEl.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
    }

    function setActionPose(char, action, duration, mood) {
      const u = char.userData;
      u.actionPose = action;
      u.actionTimer = duration;
      u.actionElapsed = 0;
      if (mood) setExpression(char, mood);
    }

    function clearPhotoBoothPose() {
      photoModeActive = false;
      photoDock.classList.remove('show');
      madiha.userData.actionPose = null;
      arif.userData.actionPose = null;
      setExpression(madiha, 'smile');
      setExpression(arif, 'smile');
      if (isSeated()) {
        madiha.rotation.z = 0;
        arif.rotation.z = 0;
      }
    }

    function openLettersModal() {
      closeDialogue();
      const parent = getActiveInterior() ? getActiveInterior().group : madiha.parent;
      attachHeldProp(arif, makeEnvelopeProp(THREE, false));
      setActionPose(arif, 'give', 2.4, 'smile');
      attachHeldProp(madiha, makeEnvelopeProp(THREE, true));
      setActionPose(madiha, 'read', 4.0, 'shy');
      if (parent) spawnHearts(THREE, parent, madiha.position, 2);

      letterList.style.display = 'grid';
      letterView.style.display = 'none';
      letterFooter.style.display = 'flex';
      letterList.innerHTML = '';

      LETTERS.forEach((lt) => {
        const saved = window.MemoryState.letters.some((s) => s.id === lt.id);
        const card = document.createElement('button');
        card.className = 's4-item-card' + (saved ? ' active' : '');
        card.innerHTML = `
          <div class="s4-item-title">${saved ? '✓ ' : '✉️ '}${lt.title}</div>
          <div class="s4-item-desc">${saved ? 'Saved in Memories' : 'Tap to open & read'}</div>
        `;
        card.onclick = () => {
          currentOpenLetter = lt;
          letterList.style.display = 'none';
          letterFooter.style.display = 'none';
          letterView.style.display = 'block';
          letterHeading.textContent = lt.title;
          letterBody.textContent = `"${lt.text}"`;
          const isSaved = window.MemoryState.letters.some((s) => s.id === lt.id);
          letterSaveBtn.textContent = isSaved ? 'Saved in Memories ✓' : 'Save Letter';
          letterSaveBtn.disabled = false;
          setActionPose(madiha, 'read', 5.0, 'happy');
        };
        letterList.appendChild(card);
      });

      letterModal.classList.add('show');
    }

    lettersBtn.addEventListener('click', openLettersModal);
    document.getElementById('s4-letter-close').onclick = () => {
      letterModal.classList.remove('show');
      clearHeldProp(arif);
      clearHeldProp(madiha);
    };
    document.getElementById('s4-letter-back').onclick = () => {
      letterView.style.display = 'none';
      letterList.style.display = 'grid';
      letterFooter.style.display = 'flex';
    };
    letterSaveBtn.onclick = () => {
      if (!currentOpenLetter) return;
      if (!window.MemoryState.letters.some((s) => s.id === currentOpenLetter.id)) {
        window.MemoryState.letters.push({
          ...currentOpenLetter,
          savedAt: new Date().toLocaleDateString()
        });
        persistMemories();
        refreshBadges();
        playChime();
        showToast('💌 Letter saved to Our Little Memories!');
      } else {
        showToast('Already saved in your memories.');
      }
      letterSaveBtn.textContent = 'Saved in Memories ✓';
    };

    function openDonutPicker() {
      closeDialogue();
      pickerTitle.textContent = '🍩 Sweet Donut Shop';
      pickerSub.textContent = 'Arif: "Look at all these donuts. Choose your favourite!"';
      pickerGrid.innerHTML = '';

      DONUTS.forEach((d) => {
        const card = document.createElement('button');
        card.className = 's4-item-card';
        card.innerHTML = `
          <div class="s4-item-title"><span class="s4-swatch" style="background:${d.hex}"></span>${d.name}</div>
          <div class="s4-item-desc">${d.desc}</div>
        `;
        card.onclick = () => {
          pickerModal.classList.remove('show');
          const intr = getActiveInterior();
          attachHeldProp(arif, makeDonutProp(THREE, d.color, d.sprinkles));
          setActionPose(arif, 'buy', 1.4, 'smile');
          playChime();

          showDialogue('Arif', "Excellent choice. This one's yours.", [
            {
              label: 'Take a Bite 😋',
              onClick: () => {
                clearHeldProp(arif);
                attachHeldProp(madiha, makeDonutProp(THREE, d.color, d.sprinkles));
                setActionPose(madiha, 'eat', 3.8, 'happy');
                setExpression(arif, 'happy');
                if (intr) spawnHearts(THREE, intr.group, madiha.position, 4);

                window.MemoryState.donuts.push({
                  id: d.id,
                  name: d.name,
                  color: d.hex,
                  savedAt: new Date().toLocaleDateString()
                });
                persistMemories();
                refreshBadges();
                showToast(`🍩 ${d.name} added to Memories!`);

                showDialogue('Arif', `Look at that smile — I knew the ${d.name.toLowerCase()} would be a hit.`, [
                  { label: 'Write me a note?', onClick: openLettersModal },
                  { label: 'Keep Exploring', onClick: () => { clearHeldProp(madiha); closeDialogue(); } }
                ]);
              }
            }
          ]);
        };
        pickerGrid.appendChild(card);
      });
      pickerModal.classList.add('show');
    }

    function openStationeryPicker() {
      closeDialogue();
      pickerTitle.textContent = '📓 Stationery & Gifts';
      pickerSub.textContent = 'Arif: "Take your time. Choose something you really like."';
      pickerGrid.innerHTML = '';

      STATIONERY.forEach((item) => {
        const card = document.createElement('button');
        card.className = 's4-item-card';
        card.innerHTML = `
          <div class="s4-item-title">${item.icon} ${item.name}</div>
          <div class="s4-item-desc">${item.desc}</div>
        `;
        card.onclick = () => {
          pickerModal.classList.remove('show');
          const intr = getActiveInterior();
          attachHeldProp(arif, makeGiftProp(THREE, item.color));
          setActionPose(arif, 'give', 2.2, 'smile');
          playChime();

          showDialogue('Arif', "I'll get this one for you. It'll be a little memory from today.", [
            {
              label: 'Accept Gift 🎁',
              onClick: () => {
                clearHeldProp(arif);
                attachHeldProp(madiha, makeGiftProp(THREE, item.color));
                setActionPose(madiha, 'receive', 3.0, 'happy');
                if (intr) spawnHearts(THREE, intr.group, madiha.position, 4);

                window.MemoryState.stationery.push({
                  id: item.id,
                  name: item.name,
                  icon: item.icon,
                  savedAt: new Date().toLocaleDateString()
                });
                persistMemories();
                refreshBadges();
                showToast(`${item.icon} ${item.name} saved to Memories!`);

                showDialogue('Arif', 'I also wrote something small for you today — whenever you want to read it, tap the envelope icon.', [
                  { label: 'Read Letters 💌', onClick: () => { clearHeldProp(madiha); openLettersModal(); } },
                  { label: 'Keep Exploring', onClick: () => { clearHeldProp(madiha); closeDialogue(); } }
                ]);
              }
            }
          ]);
        };
        pickerGrid.appendChild(card);
      });
      pickerModal.classList.add('show');
    }

    function openMenuPicker(type) {
      closeDialogue();
      const isCoffee = type === 'coffee';
      pickerTitle.textContent = isCoffee ? '☕ Paris Coffee Shop' : '🕯️ Paris Restaurant';
      pickerSub.textContent = isCoffee
        ? 'Arif: "Shall we take a little break and enjoy some coffee?"'
        : 'Arif: "What should we share by candlelight tonight?"';
      pickerGrid.innerHTML = '';

      (isCoffee ? COFFEE_MENU : BISTRO_MENU).forEach((item) => {
        const card = document.createElement('button');
        card.className = 's4-item-card';
        card.innerHTML = `
          <div class="s4-item-title">${item.icon} ${item.name}</div>
          <div class="s4-item-desc">${item.desc}</div>
        `;
        card.onclick = () => {
          pickerModal.classList.remove('show');
          const intr = getActiveInterior();
          attachHeldProp(madiha, makeCupProp(THREE));
          attachHeldProp(arif, makeCupProp(THREE));
          setActionPose(madiha, 'drink', 3.6, 'sip');
          setActionPose(arif, 'drink', 3.6, 'sip');
          playChime();
          if (intr) spawnHearts(THREE, intr.group, madiha.position, 3);

          const entry = { name: item.name, icon: item.icon, place: isCoffee ? 'Paris Coffee Shop' : 'Paris Restaurant', savedAt: new Date().toLocaleDateString() };
          if (isCoffee) window.MemoryState.coffeeMoments.push(entry);
          else window.MemoryState.specialMoments.push(entry);
          persistMemories();
          refreshBadges();
          showToast(`${item.icon} Shared ${item.name}!`);

          const lines = isCoffee
            ? `Nothing beats warm ${item.name.toLowerCase()} in Paris with good company.`
            : "Here's to our little Paris evening, Madiha — cheers!";

          showDialogue('Arif', lines, [
            { label: 'Read a Letter 💌', onClick: () => { clearHeldProp(madiha); clearHeldProp(arif); openLettersModal(); } },
            { label: 'Stay & Enjoy', onClick: () => { clearHeldProp(madiha); clearHeldProp(arif); closeDialogue(); } }
          ]);
        };
        pickerGrid.appendChild(card);
      });
      pickerModal.classList.add('show');
    }

    function applyLiveBoothPose(poseObj) {
      selectedPose = poseObj;
      [...poseRow.children].forEach((b) => b.classList.toggle('active', b.dataset.poseId === poseObj.id));
      madiha.userData.actionPose = poseObj.id;
      madiha.userData.actionTimer = 999;
      arif.userData.actionPose = poseObj.id;
      arif.userData.actionTimer = 999;

      if (poseObj.id === 'photo_cute') { setExpression(madiha, 'shy'); setExpression(arif, 'smile'); }
      else if (poseObj.id === 'photo_funny') { setExpression(madiha, 'funny'); setExpression(arif, 'funny'); }
      else if (poseObj.id === 'photo_heart') { setExpression(madiha, 'happy'); setExpression(arif, 'happy'); }
      else { setExpression(madiha, 'smile'); setExpression(arif, 'smile'); }
    }

    function openPhotoBoothDock(station) {
      sitAtStation(station, true);
      closeDialogue();
      photoModeActive = true;
      poseRow.innerHTML = '';

      PHOTO_POSES.forEach((p) => {
        const b = document.createElement('button');
        b.className = 's4-pose-btn';
        b.dataset.poseId = p.id;
        b.textContent = `${p.icon} ${p.label}`;
        b.onclick = () => applyLiveBoothPose(p);
        poseRow.appendChild(b);
      });
      applyLiveBoothPose(PHOTO_POSES[0]);
      photoDock.classList.add('show');
    }

    function capturePolaroidSnapshot() {
      if (isCapturing) return;
      isCapturing = true;
      photoDock.classList.remove('show');
      const intr = getActiveInterior();
      if (intr && selectedPose.id === 'photo_heart') {
        spawnHearts(THREE, intr.group, new THREE.Vector3(0, 0.25, -2.35), 5);
      }

      let count = 3;
      countdownEl.textContent = String(count);
      countdownEl.classList.add('show');

      const tick = setInterval(() => {
        count -= 1;
        if (count > 0) {
          countdownEl.textContent = String(count);
          return;
        }
        clearInterval(tick);
        countdownEl.classList.remove('show');

        playShutter();
        flashEl.classList.add('bang');
        setTimeout(() => flashEl.classList.remove('bang'), 60);

        const hiddenMeshes = [];
        if (intr) {
          intr.group.children.forEach((ch) => {
            if (Math.abs(ch.position.z + 0.3) < 0.25 && ch.position.y < 2.2) {
              if (ch.visible) { ch.visible = false; hiddenMeshes.push(ch); }
            }
          });
        }
        const savedPos = camera.position.clone();
        const savedQuat = camera.quaternion.clone();
        const savedFov = camera.fov;

        const targetLook = new THREE.Vector3(0, 1.24, -2.35);
        camera.position.set(0, 1.44, 0.92);
        camera.fov = camera.aspect < 0.85 ? 58 : 48;
        camera.updateProjectionMatrix();
        camera.lookAt(targetLook);

        renderer.render(ctx.scene, camera);

        const out = document.createElement('canvas');
        out.width = 480;
        out.height = 560;
        const c2 = out.getContext('2d');
        c2.fillStyle = '#fffdfb';
        drawRoundedCard(c2, 0, 0, 480, 560, 10);
        c2.fill();

        const src = renderer.domElement;
        const pad = 22;
        const drawW = 480 - pad * 2;
        const drawH = 420;
        const srcAspect = src.width / src.height;
        const dstAspect = drawW / drawH;
        let sx = 0, sy = 0, sw = src.width, sh = src.height;
        if (srcAspect > dstAspect) {
          sw = src.height * dstAspect;
          sx = (src.width - sw) / 2;
        } else {
          sh = src.width / dstAspect;
          sy = (src.height - sh) / 2;
        }
        c2.drawImage(src, sx, sy, sw, sh, pad, pad, drawW, drawH);

        c2.fillStyle = '#3d2730';
        c2.font = 'italic 26px Georgia, serif';
        c2.textAlign = 'center';
        c2.fillText(`${selectedPose.label} — Paris`, 240, 486);
        c2.fillStyle = '#8e6b7a';
        c2.font = '15px system-ui, sans-serif';
        c2.fillText(`Arif & Madiha • ${new Date().toLocaleDateString()}`, 240, 520);

        const dataUrl = out.toDataURL('image/jpeg', 0.78);

        hiddenMeshes.forEach((m) => { m.visible = true; });
        camera.position.copy(savedPos);
        camera.quaternion.copy(savedQuat);
        camera.fov = savedFov;
        camera.updateProjectionMatrix();
        renderer.render(ctx.scene, camera);

        window.MemoryState.photos.push({
          pose: selectedPose.label,
          dataUrl,
          savedAt: new Date().toLocaleDateString()
        });
        persistMemories();
        refreshBadges();
        showToast('📸 Photo saved to Our Little Memories!');

        polaroidImg.src = dataUrl;
        polaroidCap.textContent = `${selectedPose.icon} ${selectedPose.label}`;
        photoPreview.classList.add('show');
        isCapturing = false;
      }, 650);
    }

    document.getElementById('s4-photo-snap').onclick = capturePolaroidSnapshot;
    document.getElementById('s4-photo-exit').onclick = () => {
      clearPhotoBoothPose();
      standUp();
    };
    document.getElementById('s4-preview-again').onclick = () => {
      photoPreview.classList.remove('show');
      photoDock.classList.add('show');
    };
    document.getElementById('s4-preview-keep').onclick = () => {
      photoPreview.classList.remove('show');
      clearPhotoBoothPose();
      standUp();
    };

    function handleStation(station, intr) {
      if (intr.id === 'donut') {
        showDialogue('Arif', 'Look at all these donuts. Choose your favourite!', [
          { label: 'Choose a Donut 🍩', onClick: openDonutPicker },
          { label: 'Close', onClick: closeDialogue }
        ]);
        return true;
      }

      if (intr.id === 'stationery') {
        if (station.id === 'stationery_counter') {
          showDialogue('Shopkeeper', 'Welcome to Stationery & Gifts! Choose anything from our shelves and Arif will wrap it up for you.', [
            { label: 'Browse Items 📓', onClick: openStationeryPicker },
            { label: 'Close', onClick: closeDialogue }
          ]);
        } else {
          showDialogue('Arif', 'Take your time. Choose something you really like.', [
            { label: 'Pick a Gift 🎁', onClick: openStationeryPicker },
            { label: 'Close', onClick: closeDialogue }
          ]);
        }
        return true;
      }

      if (intr.id === 'cafe') {
        if (station.isSeat) {
          sitAtStation(station, true);
          showDialogue('Arif', 'Shall we take a little break and enjoy some coffee?', [
            { label: 'Order Coffee ☕', onClick: () => openMenuPicker('coffee') },
            { label: 'Read Letters 💌', onClick: openLettersModal },
            { label: 'Stand Up', onClick: standUp }
          ]);
          return true;
        }
        showDialogue('Arif', 'Shall we take a little break and enjoy some coffee?', [
          { label: 'Order Coffee ☕', onClick: () => openMenuPicker('coffee') },
          { label: 'Close', onClick: closeDialogue }
        ]);
        return true;
      }

      if (intr.id === 'restaurant') {
        if (station.isSeat) {
          sitAtStation(station, true);
          showDialogue('Arif', 'This candlelit corner feels straight out of a movie. Want to order something warm?', [
            { label: 'Order Dinner 🕯️', onClick: () => openMenuPicker('bistro') },
            { label: 'Read Letters 💌', onClick: openLettersModal },
            { label: 'Stand Up', onClick: standUp }
          ]);
          return true;
        }
        showDialogue("Restaurant Host", 'Good evening! Pick either candlelit table whenever you are ready to dine.', [
          { label: 'See Menu 🍝', onClick: () => openMenuPicker('bistro') },
          { label: 'Close', onClick: closeDialogue }
        ]);
        return true;
      }

      if (intr.id === 'photobooth') {
        showDialogue('Arif', "We can't leave Paris without taking a picture together!", [
          { label: 'Step In & Pose 📸', onClick: () => openPhotoBoothDock(station) },
          { label: 'Close', onClick: closeDialogue }
        ]);
        return true;
      }

      return false;
    }

    function updateCharacterAction(char, dt, isMadiha) {
      const u = char.userData;
      const act = u.actionPose;
      if (!act) return;
      u.actionElapsed = (u.actionElapsed || 0) + dt;
      const t = u.actionElapsed;

      const hasE = Boolean(u.rightElbow && u.leftElbow);
      if (act === 'drink') {
        const sip = Math.max(0, Math.sin(t * 2.8));
        u.rightArm.rotation.x = -0.45 - sip * 0.45;
        u.rightArm.rotation.z = -0.18;
        if (hasE) { u.rightElbow.rotation.x = -0.85 - sip * 0.85; u.leftElbow.rotation.x = -0.35; }
        u.head.rotation.x = -sip * 0.14;
      } else if (act === 'eat') {
        const bite = Math.max(0, Math.sin(t * 3.6));
        u.rightArm.rotation.x = -0.48 - bite * 0.4;
        u.rightArm.rotation.z = -0.18;
        if (hasE) { u.rightElbow.rotation.x = -0.9 - bite * 0.82; u.leftElbow.rotation.x = -0.25; }
        u.head.rotation.x = bite * 0.08;
      } else if (act === 'buy') {
        u.rightArm.rotation.x = -0.78;
        u.leftArm.rotation.x = -0.25;
        if (hasE) { u.rightElbow.rotation.x = -0.55; u.leftElbow.rotation.x = -0.25; }
      } else if (act === 'give') {
        u.rightArm.rotation.x = -0.85;
        u.leftArm.rotation.x = -0.68;
        if (hasE) { u.rightElbow.rotation.x = -0.52; u.leftElbow.rotation.x = -0.48; }
      } else if (act === 'receive') {
        u.rightArm.rotation.x = -0.72 + Math.sin(t * 4) * 0.08;
        u.leftArm.rotation.x = -0.68 + Math.sin(t * 4) * 0.08;
        if (hasE) { u.rightElbow.rotation.x = -0.68; u.leftElbow.rotation.x = -0.68; }
      } else if (act === 'read') {
        u.rightArm.rotation.x = -0.62; u.leftArm.rotation.x = -0.62;
        u.rightArm.rotation.z = -0.16; u.leftArm.rotation.z = 0.16;
        if (hasE) { u.rightElbow.rotation.x = -0.92; u.leftElbow.rotation.x = -0.92; }
        u.head.rotation.x = 0.24;
      } else if (act === 'photo_cute') {
        u.leftArm.rotation.x = -0.55; u.rightArm.rotation.x = -0.55;
        u.leftArm.rotation.z = 0.20; u.rightArm.rotation.z = -0.20;
        if (hasE) { u.leftElbow.rotation.x = -1.55; u.rightElbow.rotation.x = -1.55; }
        char.rotation.z = isMadiha ? -0.09 : 0.09;
      } else if (act === 'photo_funny') {
        u.leftArm.rotation.z = -1.05 + Math.sin(t * 5) * 0.18;
        u.rightArm.rotation.z = 1.05 - Math.sin(t * 5) * 0.18;
        u.leftArm.rotation.x = -2.1; u.rightArm.rotation.x = -2.1;
        if (hasE) { u.leftElbow.rotation.x = -0.55; u.rightElbow.rotation.x = -0.55; }
        char.rotation.z = Math.sin(t * 3.5) * 0.1;
      } else if (act === 'photo_heart') {
        if (isMadiha) {
          u.rightArm.rotation.z = -0.36; u.rightArm.rotation.x = -2.45;
          u.leftArm.rotation.x = -0.35; u.leftArm.rotation.z = -0.08;
          if (hasE) { u.rightElbow.rotation.x = -0.82; u.rightElbow.rotation.z = -0.38; u.leftElbow.rotation.x = -0.5; u.leftElbow.rotation.z = 0; }
        } else {
          u.leftArm.rotation.z = 0.36; u.leftArm.rotation.x = -2.45;
          u.rightArm.rotation.x = -0.35; u.rightArm.rotation.z = 0.08;
          if (hasE) { u.leftElbow.rotation.x = -0.82; u.leftElbow.rotation.z = 0.38; u.rightElbow.rotation.x = -0.5; u.rightElbow.rotation.z = 0; }
        }
        char.rotation.z = isMadiha ? -0.05 : 0.05;
      } else if (act === 'photo_smile') {
        u.leftArm.rotation.x = -0.32; u.rightArm.rotation.x = -0.32;
        u.leftArm.rotation.z = 0; u.rightArm.rotation.z = 0;
        if (hasE) { u.leftElbow.rotation.x = -0.42; u.rightElbow.rotation.x = -0.42; u.leftElbow.rotation.z = 0; u.rightElbow.rotation.z = 0; }
        char.rotation.z = isMadiha ? -0.03 : 0.03;
      }

      if (u.actionTimer < 500) {
        u.actionTimer -= dt;
        if (u.actionTimer <= 0) {
          u.actionPose = null;
          u.head.rotation.x = 0;
          u.rightArm.rotation.z = 0;
          u.leftArm.rotation.z = 0;
          if (hasE) {
            u.rightElbow.rotation.set(isSeated() ? -0.85 : -0.08, 0, 0);
            u.leftElbow.rotation.set(isSeated() ? -0.85 : -0.08, 0, 0);
          }
          char.rotation.z = 0;
          setExpression(char, 'smile');
          if (!isSeated()) {
            u.rightArm.rotation.x = 0;
            u.leftArm.rotation.x = 0;
          } else {
            u.rightArm.rotation.x = -0.32;
            u.leftArm.rotation.x = -0.32;
          }
        }
      }
    }

    function update(dt) {
      updateCharacterAction(madiha, dt, true);
      updateCharacterAction(arif, dt, false);

      for (let i = heartParticles.length - 1; i >= 0; i--) {
        const p = heartParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.mesh.parent?.remove(p.mesh);
          heartParticles.splice(i, 1);
          continue;
        }
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.rotation.y += dt * 2.4;
        p.mesh.material.opacity = Math.max(0, 1 - p.life / p.maxLife);
      }
    }

    api = {
      handleStation,
      openLettersModal,
      update,
      showHUD: () => hudWrap.classList.add('show'),
      hideOnExit: () => {
        clearPhotoBoothPose();
        clearHeldProp(madiha);
        clearHeldProp(arif);
        pickerModal.classList.remove('show');
        letterModal.classList.remove('show');
        photoPreview.classList.remove('show');
      },
      isOverlayOpen: () =>
        pickerModal.classList.contains('show') ||
        letterModal.classList.contains('show') ||
        photoPreview.classList.contains('show') ||
        photoModeActive
    };
    return api;
  }

  window.Stage4System = { init };
})();
