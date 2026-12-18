// Phase 4: Open-World Paris Realism — Haussmann Architecture Details, Flying Birds, Plaza Pigeons, Flowerbeds, Café Life & NPC Interactions
(function () {
  function createChatDotSprite(THREE) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(255, 250, 244, 0.92)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(12, 8, 104, 44, 22);
    else ctx.rect(12, 8, 104, 44);
    ctx.fill();
    ctx.strokeStyle = 'rgba(180, 140, 160, 0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
    [40, 64, 88].forEach((x) => {
      ctx.fillStyle = '#8e5a72';
      ctx.beginPath();
      ctx.arc(x, 30, 5.5, 0, Math.PI * 2);
      ctx.fill();
    });
    return new THREE.CanvasTexture(c);
  }

  function createBird(THREE, colorHex, scale = 1) {
    const bird = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide });
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.48, 5), mat);
    body.rotation.x = Math.PI / 2;
    bird.add(body);

    const wingGeo = new THREE.BoxGeometry(0.55, 0.03, 0.22);
    const lWing = new THREE.Mesh(wingGeo, mat);
    lWing.position.set(-0.27, 0.02, 0.0);
    const rWing = new THREE.Mesh(wingGeo, mat);
    rWing.position.set(0.27, 0.02, 0.0);
    bird.add(lWing, rWing);

    bird.scale.setScalar(scale);
    return { bird, lWing, rWing };
  }

  function buildFlowerPlanter(THREE, x, z, colors) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.36, 0.52, 10),
      new THREE.MeshStandardMaterial({ color: 0xb06d54, roughness: 0.85 })
    );
    pot.position.y = 0.26;
    const foliage = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x4d804c, roughness: 0.9 })
    );
    foliage.scale.set(1.15, 0.65, 1.15);
    foliage.position.y = 0.58;
    g.add(pot, foliage);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 6, 6),
        new THREE.MeshBasicMaterial({ color: colors[i % colors.length] })
      );
      bloom.position.set(Math.cos(a) * 0.28, 0.72 + (i % 2) * 0.09, Math.sin(a) * 0.28);
      g.add(bloom);
    }
    return g;
  }

  function init(THREE, parisGroup, worldData) {
    const extra = new THREE.Group();
    parisGroup.add(extra);

    // 1. Overhead Sky Birds soaring peacefully in graceful ellipses
    const skyBirds = [];
    for (let i = 0; i < 10; i++) {
      const b = createBird(THREE, i % 4 === 0 ? 0xd9dce2 : 0xfafbfc, 0.95 + Math.random() * 0.4);
      extra.add(b.bird);
      skyBirds.push({
        ...b,
        cx: (Math.random() - 0.5) * 14,
        cz: -14 + (Math.random() - 0.5) * 28,
        rx: 12 + Math.random() * 14,
        rz: 10 + Math.random() * 18,
        yBase: 14 + Math.random() * 11,
        speed: 0.28 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
        flapPhase: Math.random() * 10
      });
    }

    // 2. Plaza Pigeons pecking & hopping around Fountain Plaza
    const pigeons = [];
    const pigeonSpots = [[-3.2, -1.8], [3.6, -2.5], [2.4, -7.2], [-2.8, -6.9], [4.1, -0.5]];
    pigeonSpots.forEach(([px, pz], i) => {
      const p = new THREE.Group();
      p.position.set(px, 0, pz);
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0x7b8291, roughness: 0.8 })
      );
      body.scale.set(0.85, 0.85, 1.35);
      body.position.y = 0.14;
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 7, 7),
        new THREE.MeshStandardMaterial({ color: 0x5c6a7a, roughness: 0.7 })
      );
      head.position.set(0, 0.26, 0.13);
      p.add(body, head);
      extra.add(p);
      pigeons.push({ group: p, head, baseX: px, baseZ: pz, phase: i * 1.4 });
    });

    // 3. Realistic Haussmann Roof Chimneys, Dormer Windows & Window Shutters
    const roofDetailMat = new THREE.MeshStandardMaterial({ color: 0xd9cdb8, roughness: 0.88 });
    const chimPotMat = new THREE.MeshStandardMaterial({ color: 0xb07259, roughness: 0.85 });
    const shutterMat = new THREE.MeshStandardMaterial({ color: 0x455f6e, roughness: 0.72 });
    const bldCoords = [
      { x: -19, z: 12, f: 1 }, { x: -19, z: -4, f: 1 }, { x: -19, z: -20, f: 1 },
      { x: 19, z: 12, f: -1 }, { x: 19, z: -4, f: -1 }, { x: 19, z: -20, f: -1 },
      { x: -19, z: 26, f: 1 }, { x: 19, z: 26, f: -1 }, { x: -19, z: -34, f: 1 }, { x: 19, z: -34, f: -1 }
    ];
    bldCoords.forEach((b, idx) => {
      const h = (idx >= 6 && idx <= 7) ? 10.5 : (idx >= 8 ? 10.8 : 11.5);
      // Terracotta Parisian chimney stack on mansard roof
      const chim = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.0, 2.6), roofDetailMat);
      chim.position.set(b.x, h + 2.4, b.z + (idx % 2 === 0 ? -1.8 : 1.8));
      extra.add(chim);
      [-0.75, 0, 0.75].forEach((oz) => {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.65, 8), chimPotMat);
        pot.position.set(b.x, h + 3.65, b.z + (idx % 2 === 0 ? -1.8 : 1.8) + oz);
        extra.add(pot);
      });

      // Decorative blue-slate shutters flanking upper floor windows
      const frontX = b.x + b.f * 5.06;
      [5.4, 8.6].forEach((fy) => {
        [-2.8, 0, 2.8].forEach((fz) => {
          [-0.86, 0.86].forEach((sz) => {
            const sh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.8, 0.42), shutterMat);
            sh.position.set(frontX, fy, b.z + fz + sz);
            extra.add(sh);
          });
        });
      });

      // Roof dormer windows
      [-2.5, 2.5].forEach((dz) => {
        const dormer = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.3, 1.15), roofDetailMat);
        dormer.position.set(b.x + b.f * 4.5, h + 0.85, b.z + dz);
        extra.add(dormer);
      });
    });

    // 4. Flower Planters lining the Boulevard & Fountain Plaza
    const flowerPalette = [0xff7eb3, 0xffd166, 0xffb3d1, 0xffffff, 0xc77dff];
    [[-12.6, 15.8], [-12.6, 8.2], [-12.6, -0.2], [-12.6, -7.8], [12.6, 15.8], [12.6, 8.2], [12.6, -7.8], [12.6, -15.8], [-5.8, -11.5], [5.8, -11.5]].forEach(([fx, fz]) => {
      extra.add(buildFlowerPlanter(THREE, fx, fz, flowerPalette));
    });

    // 5. Classic Parisian Green Kiosk & Hanging Café String-Light Poles on Promenade
    const kioskMat = new THREE.MeshStandardMaterial({ color: 0x264c3d, roughness: 0.7 });
    const kiosk = new THREE.Group();
    kiosk.position.set(-7.6, 0, 23.5);
    const kBase = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.22, 2.6, 10), kioskMat);
    kBase.position.y = 1.3;
    const kRoof = new THREE.Mesh(new THREE.ConeGeometry(1.48, 1.35, 10), kioskMat);
    kRoof.position.y = 3.25;
    kiosk.add(kBase, kRoof);
    extra.add(kiosk);
    worldData.colliders.push({ minX: -8.9, maxX: -6.3, minZ: 22.2, maxZ: 24.8 });

    // 6. Floating Chat Indicators & Living NPC-to-NPC Interactions
    const chatTex = createChatDotSprite(THREE);
    const chatPairs = [];
    if (worldData.npcs && worldData.npcs.length >= 12) {
      // Idle chatting locals (indices 8,9 and 10,11) get gentle speech dots & animated gestures
      [[8, 9], [10, 11]].forEach(([a, b], idx) => {
        const na = worldData.npcs[a];
        const nb = worldData.npcs[b];
        if (!na || !nb) return;
        na.chatting = true; nb.chatting = true;
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: chatTex, transparent: true, opacity: 0.85 }));
        sp.position.set(
          (na.mesh.position.x + nb.mesh.position.x) / 2,
          2.35,
          (na.mesh.position.z + nb.mesh.position.z) / 2
        );
        sp.scale.set(0.75, 0.38, 1);
        extra.add(sp);
        chatPairs.push({ a: na, b: nb, sprite: sp, phase: idx * 2.1 });
      });
    }

    // 7. Ornate Dark-Green Cast-Iron Paris Street Signpost & Vintage Poster Stand (from reference photos)
    const signPostGroup = new THREE.Group();
    signPostGroup.position.set(-7.3, 0, -31.5);
    const greenIronMat = new THREE.MeshStandardMaterial({ color: 0x1e3830, roughness: 0.48, metalness: 0.45 });
    const spPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 3.8, 10), greenIronMat);
    spPole.position.y = 1.9;
    signPostGroup.add(spPole);

    const plaqueCanvas = document.createElement('canvas');
    plaqueCanvas.width = 256; plaqueCanvas.height = 128;
    const pCtx = plaqueCanvas.getContext('2d');
    pCtx.fillStyle = '#1b352d';
    pCtx.fillRect(0, 0, 256, 128);
    pCtx.strokeStyle = '#d4e2dd'; pCtx.lineWidth = 6; pCtx.strokeRect(8, 8, 240, 112);
    pCtx.fillStyle = '#f5f8f6'; pCtx.font = 'bold 26px Georgia, serif';
    pCtx.textAlign = 'center'; pCtx.textBaseline = 'middle';
    pCtx.fillText('PARIS AVENUE', 128, 48);
    pCtx.font = 'bold 20px Georgia, serif';
    pCtx.fillText('EIFFEL TOWER WALK', 128, 84);
    const plaqueTex = new THREE.CanvasTexture(plaqueCanvas);
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(1.65, 0.82, 0.1),
      new THREE.MeshBasicMaterial({ map: plaqueTex })
    );
    plaque.position.set(0, 3.6, 0);
    signPostGroup.add(plaque);
    extra.add(signPostGroup);

    // Vintage Paris Art & Souvenir Poster Stand near Photo Booth Studio
    const posterCanvas = document.createElement('canvas');
    posterCanvas.width = 256; posterCanvas.height = 192;
    const pstCtx = posterCanvas.getContext('2d');
    pstCtx.fillStyle = '#f2ece1'; pstCtx.fillRect(0, 0, 256, 192);
    pstCtx.fillStyle = '#1f232c'; pstCtx.font = 'bold 34px Georgia, serif';
    pstCtx.textAlign = 'center'; pstCtx.fillText('I LOVE PARIS', 128, 54);
    pstCtx.fillStyle = '#c43a56'; pstCtx.font = 'bold 28px Georgia, serif';
    pstCtx.fillText('♥   PARIS 75   ♥', 128, 102);
    pstCtx.fillStyle = '#383d4a'; pstCtx.font = 'italic 20px Georgia, serif';
    pstCtx.fillText('Souvenirs & Prints', 128, 148);
    const posterStand = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 1.35, 0.14),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(posterCanvas) })
    );
    posterStand.position.set(11.8, 1.05, 3.8);
    posterStand.rotation.y = -Math.PI / 2;
    extra.add(posterStand);

    // 8. Multi-Arrow Directional Street Signpost in English (inspired by 52123.jpg)
    const dirPost = new THREE.Group();
    dirPost.position.set(7.3, 0, 1.5);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x454a52, roughness: 0.5, metalness: 0.55 });
    const dPole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 3.6, 10), poleMat);
    dPole.position.y = 1.8;
    dirPost.add(dPole);

    const arrowLabels = [
      { text: '→ PARIS RESTAURANT', y: 3.35, ry: 0.15, bg: '#222b36' },
      { text: '← PARIS COFFEE SHOP', y: 3.00, ry: -0.25, bg: '#1e352d' },
      { text: '↑ KARAN AUJLA CONCERT', y: 2.65, ry: Math.PI / 2, bg: '#3b241c' },
      { text: '↑ EIFFEL TOWER WALK', y: 2.30, ry: Math.PI / 2, bg: '#242938' }
    ];
    arrowLabels.forEach((al) => {
      const c = document.createElement('canvas');
      c.width = 320; c.height = 56;
      const ctx = c.getContext('2d');
      ctx.fillStyle = al.bg; ctx.fillRect(0, 0, 320, 56);
      ctx.strokeStyle = '#d8e0e6'; ctx.lineWidth = 4; ctx.strokeRect(3, 3, 314, 50);
      ctx.fillStyle = '#f8f9fa'; ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(al.text, 160, 28);
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 0.3, 0.06),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })
      );
      blade.position.set(0, al.y, 0);
      blade.rotation.y = al.ry;
      dirPost.add(blade);
    });
    extra.add(dirPost);

    // 9. Illuminated Rooftop/Facade Billboard: "Arif loves Madiha" (beautiful glowing font)
    const bbCanvas = document.createElement('canvas');
    bbCanvas.width = 768; bbCanvas.height = 256;
    const bbCtx = bbCanvas.getContext('2d');

    // Rich dark midnight-plum backdrop with warm rose-gold border
    const bbGrad = bbCtx.createLinearGradient(0, 0, 768, 256);
    bbGrad.addColorStop(0, '#2a1236');
    bbGrad.addColorStop(0.5, '#471a42');
    bbGrad.addColorStop(1, '#221030');
    bbCtx.fillStyle = bbGrad;
    bbCtx.fillRect(0, 0, 768, 256);

    bbCtx.strokeStyle = '#ffd18c';
    bbCtx.lineWidth = 10;
    bbCtx.strokeRect(12, 12, 744, 232);
    bbCtx.strokeStyle = '#ff9ec7';
    bbCtx.lineWidth = 3;
    bbCtx.strokeRect(24, 24, 720, 208);

    // Subtle twinkling corner hearts/stars
    bbCtx.fillStyle = '#ffd996';
    bbCtx.font = '30px Georgia, serif';
    bbCtx.textAlign = 'center';
    bbCtx.fillText('✦', 58, 62); bbCtx.fillText('✦', 710, 62);
    bbCtx.fillText('✦', 58, 206); bbCtx.fillText('✦', 710, 206);

    // Main glowing script text: "Arif loves Madiha"
    const textGrad = bbCtx.createLinearGradient(120, 80, 648, 176);
    textGrad.addColorStop(0, '#fff2d6');
    textGrad.addColorStop(0.5, '#ffb3d1');
    textGrad.addColorStop(1, '#ffe099');
    bbCtx.fillStyle = textGrad;
    bbCtx.shadowColor = 'rgba(255, 110, 175, 0.85)';
    bbCtx.shadowBlur = 24;
    bbCtx.font = 'italic bold 74px Georgia, serif';
    bbCtx.textAlign = 'center';
    bbCtx.textBaseline = 'middle';
    bbCtx.fillText('Arif loves Madiha', 384, 128);
    bbCtx.shadowBlur = 0;

    // Small romantic subtitle
    bbCtx.fillStyle = '#f5dce8';
    bbCtx.font = 'italic 24px Georgia, serif';
    bbCtx.fillText('♥   Paris Forever   ♥', 384, 198);

    const bbTex = new THREE.CanvasTexture(bbCanvas);
    bbTex.anisotropy = 4;

    const bbGroup = new THREE.Group();
    // Mounted prominently on the upper building facade overlooking Paris Main Street
    bbGroup.position.set(-13.82, 7.3, -4.0);
    bbGroup.rotation.y = Math.PI / 2;

    const bbFrame = new THREE.Mesh(
      new THREE.BoxGeometry(8.8, 3.0, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x2b2030, metalness: 0.65, roughness: 0.35 })
    );
    const bbFace = new THREE.Mesh(
      new THREE.PlaneGeometry(8.4, 2.7),
      new THREE.MeshBasicMaterial({ map: bbTex })
    );
    bbFace.position.z = 0.16;
    bbGroup.add(bbFrame, bbFace);
    extra.add(bbGroup);

    function update(dt, elapsed, madihaPos) {
      // Soar & flap sky birds
      skyBirds.forEach((b) => {
        const t = elapsed * b.speed + b.phase;
        const x = b.cx + Math.cos(t) * b.rx;
        const z = b.cz + Math.sin(t) * b.rz;
        const y = b.yBase + Math.sin(t * 2) * 1.4;
        const dx = -Math.sin(t) * b.rx;
        const dz = Math.cos(t) * b.rz;
        b.bird.position.set(x, y, z);
        b.bird.rotation.y = Math.atan2(dx, dz);
        const flap = Math.sin(elapsed * 9.5 + b.flapPhase) * 0.55;
        b.lWing.rotation.z = flap;
        b.rWing.rotation.z = -flap;
      });

      // Plaza pigeons pecking / subtly hopping away if Madiha walks close
      pigeons.forEach((p) => {
        const d = Math.hypot(madihaPos.x - p.group.position.x, madihaPos.z - p.group.position.z);
        if (d < 2.2) {
          p.group.position.y = Math.abs(Math.sin(elapsed * 11 + p.phase)) * 0.25;
        } else {
          p.group.position.y *= 0.85;
          p.head.rotation.x = Math.sin(elapsed * 5.2 + p.phase) > 0.5 ? 0.55 : 0;
        }
      });

      // Living NPC-to-NPC chatting gestures & pulsing bubbles
      chatPairs.forEach((cp) => {
        const turnA = Math.atan2(cp.b.mesh.position.x - cp.a.mesh.position.x, cp.b.mesh.position.z - cp.a.mesh.position.z);
        const turnB = Math.atan2(cp.a.mesh.position.x - cp.b.mesh.position.x, cp.a.mesh.position.z - cp.b.mesh.position.z);
        cp.a.mesh.rotation.y = turnA;
        cp.b.mesh.rotation.y = turnB;
        const talk = Math.sin(elapsed * 2.2 + cp.phase);
        cp.a.mesh.userData.rightArm.rotation.x = talk > 0 ? -0.55 - Math.sin(elapsed * 6) * 0.22 : -0.1;
        cp.b.mesh.userData.rightArm.rotation.x = talk <= 0 ? -0.55 - Math.cos(elapsed * 6) * 0.22 : -0.1;
        cp.b.mesh.userData.head.rotation.x = Math.sin(elapsed * 3.5 + cp.phase) * 0.1;
        cp.sprite.position.y = 2.38 + Math.sin(elapsed * 3.0 + cp.phase) * 0.08;
        cp.sprite.material.opacity = 0.55 + Math.abs(Math.sin(elapsed * 1.4 + cp.phase)) * 0.42;
      });
    }

    return { update };
  }

  window.LivingParis = { init };
})();
