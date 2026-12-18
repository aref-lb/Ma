// Story Missions — Exact Sequence: Restaurant -> Coffee Shop -> Donut Shop -> Stationery -> Photo Booth -> Karan Aujla Night Concert -> Stars Finale
(function () {
  const MISSIONS = [
    {
      id: 'restaurant',
      stepLabel: 'Mission 1',
      title: 'Paris Restaurant Dinner',
      desc: 'First, go to the Paris Restaurant on the right, sit together, and share a warm dinner!',
      targetDoorId: 'restaurant',
      doorPos: { x: 12.3, z: 12.0 },
      icon: '🍽️',
      affectionGain: 15,
      loveNote: 'Arif loves this! Dinner by candlelight with you. (+15% Love)',
      checkDone: () => (window.MemoryState?.specialMoments || []).some(
        (s) => s.place === 'Paris Restaurant' || s.place === 'Bistro Étoile'
      )
    },
    {
      id: 'coffee',
      stepLabel: 'Mission 2',
      title: 'Paris Coffee Shop',
      desc: 'Now head across the street to the Paris Coffee Shop and enjoy a warm cup together.',
      targetDoorId: 'cafe',
      doorPos: { x: -12.3, z: 12.0 },
      icon: '☕',
      affectionGain: 15,
      loveNote: 'Madiha loves warm coffee together! (+15% Love)',
      checkDone: () => (window.MemoryState?.coffeeMoments?.length || 0) > 0
    },
    {
      id: 'donut',
      stepLabel: 'Mission 3',
      title: 'Sweet Donut Shop',
      desc: 'Go to the Sweet Donut Shop on the left and pick your favourite donut!',
      targetDoorId: 'donut',
      doorPos: { x: -12.3, z: -4.0 },
      icon: '🍩',
      affectionGain: 15,
      loveNote: 'Sweetest smile in Paris! (+15% Love)',
      checkDone: () => (window.MemoryState?.donuts?.length || 0) > 0
    },
    {
      id: 'stationery',
      stepLabel: 'Mission 4',
      title: 'Stationery & Gifts',
      desc: 'Visit Stationery & Gifts and let Arif buy you a keepsake.',
      targetDoorId: 'stationery',
      doorPos: { x: -12.3, z: -20.0 },
      icon: '📓',
      affectionGain: 15,
      loveNote: 'Arif loves giving you gifts from today! (+15% Love)',
      checkDone: () => (window.MemoryState?.stationery?.length || 0) > 0
    },
    {
      id: 'photo',
      stepLabel: 'Mission 5',
      title: 'Photo Booth Studio',
      desc: 'Stop at the Photo Booth Studio on the right and snap a photo together!',
      targetDoorId: 'photobooth',
      doorPos: { x: 11.0, z: -1.6 },
      icon: '📸',
      affectionGain: 15,
      loveNote: 'Saved in Our Little Memories! (+15% Love)',
      checkDone: () => (window.MemoryState?.photos?.length || 0) > 0
    },
    {
      id: 'concert',
      stepLabel: 'Mission 6 (Night)',
      title: 'Karan Aujla Live Concert',
      desc: 'It is night! Follow the arrow to the Karan Aujla Concert Stadium & dance with the crowd!',
      targetDoorId: 'concert',
      doorPos: { x: 12.3, z: -20.0 },
      icon: '🎤',
      affectionGain: 15,
      loveNote: 'GOAT Night at Karan Aujla Concert! (+15% Love)',
      checkDone: () => (window.MemoryState?.concertMemories?.length || 0) > 0
    },
    {
      id: 'proposal',
      stepLabel: 'Final Mission',
      title: 'Under the Stars Proposal',
      desc: 'Go to the Eiffel Tower Walk → Under the Stars for Arif’s proposal gift!',
      targetDoorId: 'starlit',
      doorPos: { x: 0.0, z: -37.0 },
      icon: '💍',
      affectionGain: 10,
      loveNote: '100% Love — Forever in Paris!',
      checkDone: () => (window.MemoryState?.specialMoments || []).some(
        (s) => s.id === 'final_earrings_accepted' || s.id === 'final_earrings_shared_day'
      )
    }
  ];

  function injectUI() {
    if (document.getElementById('p3-mission-styles')) return;
    const style = document.createElement('style');
    style.id = 'p3-mission-styles';
    style.textContent = `
      #p3-mission-card {
        position: fixed; top: 96px; left: 16px; z-index: 21; display: none;
        width: min(72vw, 286px); padding: 11px 14px; border-radius: 14px;
        background: rgba(24, 15, 36, 0.88); border: 1px solid rgba(255, 214, 152, 0.55);
        backdrop-filter: blur(8px); color: #fff5ea;
        box-shadow: 0 10px 26px rgba(0,0,0,0.42);
      }
      #p3-mission-card.show { display: block; }
      #p3-m-kicker {
        font-family: system-ui, sans-serif; font-size: 0.66rem; font-weight: 700;
        text-transform: uppercase; letter-spacing: 0.1em; color: #ffd98f; margin-bottom: 3px;
        display: flex; justify-content: space-between;
      }
      #p3-m-title { font-family: Georgia, serif; font-size: 0.92rem; font-weight: 700; color: #ffe4ef; margin-bottom: 2px; }
      #p3-m-desc { font-family: system-ui, sans-serif; font-size: 0.72rem; color: #e2cfd9; line-height: 1.38; margin-bottom: 8px; }
      .aff-wrap { border-top: 1px solid rgba(255, 200, 224, 0.18); padding-top: 7px; }
      .aff-top {
        display: flex; justify-content: space-between; align-items: center;
        font-family: system-ui, sans-serif; font-size: 0.67rem; font-weight: 700;
        color: #ffb8d6; margin-bottom: 4px;
      }
      .aff-track { height: 7px; border-radius: 999px; background: rgba(255,255,255,0.12); overflow: hidden; }
      .aff-fill {
        height: 100%; width: 0%; border-radius: 999px;
        background: linear-gradient(90deg, #ff7eb3, #ff4d8d, #ffd166);
        transition: width 0.55s cubic-bezier(.22,1,.36,1);
      }
      #p3-list-btn {
        margin-top: 7px; width: 100%; padding: 4px 8px; border-radius: 8px;
        border: 1px solid rgba(255, 198, 222, 0.3); background: rgba(255,255,255,0.06);
        color: #ffe7f1; font-family: system-ui, sans-serif; font-size: 0.66rem; font-weight: 600;
        cursor: pointer;
      }
      #p3-checklist {
        display: none; margin-top: 6px; max-height: 170px; overflow-y: auto;
        font-family: system-ui, sans-serif; font-size: 0.68rem; line-height: 1.5;
      }
      #p3-checklist.open { display: block; }
      .p3-chk-item { display: flex; justify-content: space-between; gap: 6px; color: #cbb6c6; padding: 2px 0; }
      .p3-chk-item.done { color: #ffe8b8; text-decoration: line-through; }

      #p3-aff-pop {
        position: fixed; top: 42%; left: 50%; transform: translate(-50%, -50%) scale(0.85);
        z-index: 66; pointer-events: none; opacity: 0;
        padding: 13px 26px; border-radius: 999px;
        background: linear-gradient(135deg, rgba(255, 77, 141, 0.96), rgba(168, 72, 224, 0.96));
        border: 1.5px solid #ffe49e; color: #fff;
        font-family: system-ui, sans-serif; font-size: 0.94rem; font-weight: 700;
        box-shadow: 0 12px 32px rgba(255, 77, 141, 0.5);
        transition: opacity 0.35s ease, transform 0.35s ease;
        text-align: center; max-width: 90vw;
      }
      #p3-aff-pop.show { opacity: 1; transform: translate(-50%, -62%) scale(1); }

      @media (max-width: 560px) {
        #p3-mission-card { top: 88px; left: 10px; width: min(56vw, 220px); padding: 8px 11px; }
        #p3-m-title { font-size: 0.8rem; }
        #p3-m-desc { font-size: 0.66rem; }
      }
    `;
    document.head.appendChild(style);

    const card = document.createElement('div');
    card.id = 'p3-mission-card';
    card.innerHTML = `
      <div id="p3-m-kicker"><span id="p3-m-step">Mission 1/${MISSIONS.length}</span><span id="p3-m-dist"></span></div>
      <div id="p3-m-title"></div>
      <div id="p3-m-desc"></div>
      <div class="aff-wrap">
        <div class="aff-top"><span>❤️ Love / Affection</span><span id="p3-aff-pct">0%</span></div>
        <div class="aff-track"><div class="aff-fill" id="p3-aff-fill"></div></div>
      </div>
      <button id="p3-list-btn">View All Missions ▾</button>
      <div id="p3-checklist"></div>
    `;
    document.body.appendChild(card);

    const pop = document.createElement('div');
    pop.id = 'p3-aff-pop';
    document.body.appendChild(pop);
  }

  let popTimer = null;
  function showAffPop(text) {
    const el = document.getElementById('p3-aff-pop');
    if (!el) return;
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(popTimer);
    popTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function showToast(msg) {
    const el = document.getElementById('s4-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 3400);
  }

  function init(THREE, parisGroup) {
    injectUI();
    const card = document.getElementById('p3-mission-card');
    const stepEl = document.getElementById('p3-m-step');
    const distEl = document.getElementById('p3-m-dist');
    const titleEl = document.getElementById('p3-m-title');
    const descEl = document.getElementById('p3-m-desc');
    const affPctEl = document.getElementById('p3-aff-pct');
    const affFillEl = document.getElementById('p3-aff-fill');
    const listBtn = document.getElementById('p3-list-btn');
    const chkEl = document.getElementById('p3-checklist');

    listBtn.onclick = () => {
      const open = chkEl.classList.toggle('open');
      listBtn.textContent = open ? 'Hide Missions ▴' : 'View All Missions ▾';
    };

    const guideArrow = new THREE.Group();
    const arrowMat = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.94 });
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.56), arrowMat);
    shaft.position.z = -0.1;
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.48, 4), arrowMat);
    head.rotation.x = Math.PI / 2;
    head.position.z = 0.36;
    guideArrow.add(shaft, head);
    guideArrow.visible = false;
    parisGroup.add(guideArrow);

    const doorBeacon = new THREE.Group();
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.72, 6),
      new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.92 })
    );
    cone.rotation.x = Math.PI;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.88, 1.06, 28),
      new THREE.MeshBasicMaterial({ color: 0xffd166, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -2.72;
    doorBeacon.add(cone, ring);
    doorBeacon.visible = false;
    parisGroup.add(doorBeacon);

    let currentIdx = 0;
    let allDone = false;
    let checkTimer = 0;
    let completedIds = new Set();

    function calcAffection() {
      let total = 0;
      MISSIONS.forEach((m) => { if (m.checkDone()) total += m.affectionGain; });
      return Math.min(100, total);
    }

    function renderChecklist() {
      chkEl.innerHTML = '';
      MISSIONS.forEach((m) => {
        const done = m.checkDone();
        const row = document.createElement('div');
        row.className = 'p3-chk-item' + (done ? ' done' : '');
        row.innerHTML = `<span>${done ? '✓' : '○'} ${m.icon} ${m.title}</span><span>+${m.affectionGain}%</span>`;
        chkEl.appendChild(row);
      });
    }

    function syncCard() {
      const aff = calcAffection();
      window.AffectionScore = aff;
      affPctEl.textContent = `${aff}%`;
      affFillEl.style.width = `${aff}%`;
      renderChecklist();

      if (allDone) {
        stepEl.textContent = 'All Missions Complete!';
        distEl.textContent = '💍';
        titleEl.textContent = 'Forever in Paris';
        descEl.textContent = 'Open 📖 Memories anytime to relive your photos, letters & gifts.';
        guideArrow.visible = false;
        doorBeacon.visible = false;
        return;
      }
      const m = MISSIONS[currentIdx];
      stepEl.textContent = `${m.stepLabel} (${currentIdx + 1}/${MISSIONS.length})`;
      titleEl.textContent = `${m.icon} ${m.title}`;
      descEl.textContent = m.desc;
    }

    function advanceCompleted(silentInit = false) {
      let newlyCompleted = null;
      MISSIONS.forEach((m) => {
        if (m.checkDone() && !completedIds.has(m.id)) {
          completedIds.add(m.id);
          newlyCompleted = m;
        }
      });

      const firstUndone = MISSIONS.findIndex((m) => !m.checkDone());
      if (firstUndone === -1) {
        allDone = true;
        currentIdx = MISSIONS.length - 1;
      } else {
        allDone = false;
        currentIdx = firstUndone;
      }

      syncCard();

      if (!silentInit && newlyCompleted) {
        showAffPop(`❤️ ${newlyCompleted.loveNote}`);
        if (allDone) {
          showToast('💍 100% Love! A memory to last forever.');
        } else {
          showToast(`Next: ${MISSIONS[currentIdx].icon} ${MISSIONS[currentIdx].title}`);
        }
      }
    }

    function show() {
      advanceCompleted(true);
      card.classList.add('show');
    }

    function update(dt, elapsed, madihaPos, activeInterior) {
      if (!card.classList.contains('show')) return;
      checkTimer += dt;
      if (checkTimer > 0.55) {
        checkTimer = 0;
        advanceCompleted(false);
      }
      if (allDone || activeInterior) {
        guideArrow.visible = false;
        doorBeacon.visible = false;
        if (activeInterior) distEl.textContent = 'Inside';
        return;
      }
      const m = MISSIONS[currentIdx];
      if (!m || !m.doorPos) {
        guideArrow.visible = false;
        doorBeacon.visible = false;
        distEl.textContent = 'HUD ↗';
        return;
      }
      const dx = m.doorPos.x - madihaPos.x;
      const dz = m.doorPos.z - madihaPos.z;
      const dist = Math.hypot(dx, dz);
      distEl.textContent = `${Math.round(dist)}m`;

      doorBeacon.visible = true;
      doorBeacon.position.set(m.doorPos.x, 2.82 + Math.sin(elapsed * 4.2) * 0.25, m.doorPos.z);
      cone.rotation.y = elapsed * 2.2;
      ring.scale.setScalar(1 + Math.sin(elapsed * 3.8) * 0.12);

      if (dist > 3.0) {
        guideArrow.visible = true;
        const dirX = dx / dist;
        const dirZ = dz / dist;
        guideArrow.position.set(
          madihaPos.x + dirX * 1.75,
          0.32 + Math.sin(elapsed * 4.0) * 0.08,
          madihaPos.z + dirZ * 1.75
        );
        guideArrow.rotation.y = Math.atan2(dirX, dirZ);
      } else {
        guideArrow.visible = false;
      }
    }

    return { show, update, getAffection: calcAffection };
  }

  window.MissionSystem = { init };
})();
