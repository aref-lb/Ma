// Phase 1 Upgrade: Realistic Kashmir-to-Paris Commercial Airliner & 4-Act Cinematic
(function () {
  function createGlowTexture(THREE, inner, mid) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, inner);
    g.addColorStop(0.45, mid);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function createWindowStripTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f8f8fb';
    ctx.fillRect(0, 0, 512, 64);
    // Rose-gold & plum romantic airline livery stripe
    ctx.fillStyle = '#c85886';
    ctx.fillRect(0, 44, 512, 8);
    ctx.fillStyle = '#33244a';
    ctx.fillRect(0, 52, 512, 12);
    // Warm lit passenger windows
    for (let i = 0; i < 18; i++) {
      const x = 30 + i * 25;
      ctx.fillStyle = '#ffebbd';
      ctx.fillRect(x, 22, 12, 15);
      ctx.strokeStyle = '#d4d8e2';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, 22, 12, 15);
    }
    const tex = new THREE.CanvasTexture(c);
    return tex;
  }

  function createRunwayTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#3a3d45';
    ctx.fillRect(0, 0, 512, 128);
    // Side edge lines
    ctx.fillStyle = '#e8ecf2';
    ctx.fillRect(0, 6, 512, 5);
    ctx.fillRect(0, 117, 512, 5);
    // Dashed centerline
    ctx.fillStyle = '#f2f4f8';
    for (let x = 26; x < 490; x += 48) {
      ctx.fillRect(x, 60, 26, 8);
    }
    // Threshold piano keys
    for (let y = 18; y <= 98; y += 16) {
      ctx.fillRect(10, y, 24, 9);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function buildRealisticAirliner(THREE) {
    const plane = new THREE.Group();

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xfbfcfe, roughness: 0.24, metalness: 0.18 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xc95284, roughness: 0.3, metalness: 0.25 });
    const darkTrim = new THREE.MeshStandardMaterial({ color: 0x2c223b, roughness: 0.4, metalness: 0.3 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xd0d6df, roughness: 0.22, metalness: 0.78 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x16243d, roughness: 0.08, metalness: 0.65 });
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xeff2f8, roughness: 0.32, metalness: 0.22 });

    // Main cabin fuselage along +X axis (forward = +X!)
    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.64, 7.6, 20), bodyMat);
    fuselage.rotation.z = Math.PI / 2;
    plane.add(fuselage);

    // Painted livery & glowing window strips along both sides
    const winTex = createWindowStripTexture(THREE);
    const winMat = new THREE.MeshBasicMaterial({ map: winTex });
    [-0.655, 0.655].forEach((sz) => {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 0.56), winMat);
      strip.position.set(0.1, 0.1, sz);
      if (sz < 0) strip.rotation.y = Math.PI;
      plane.add(strip);
    });

    // Tapered nose cone & radome tip
    const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.66, 1.95, 20), bodyMat);
    nose.rotation.z = -Math.PI / 2;
    nose.position.x = 4.75;
    const radome = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10), bodyMat);
    radome.scale.set(1.3, 0.95, 0.95);
    radome.position.x = 5.75;
    plane.add(nose, radome);

    // Cockpit wrap-around windshield
    const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.32, 0.86), glassMat);
    cockpit.position.set(4.15, 0.32, 0);
    cockpit.rotation.z = -0.34;
    plane.add(cockpit);

    // Tapered tail cone
    const tailCone = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.14, 2.8, 20), bodyMat);
    tailCone.rotation.z = -Math.PI / 2;
    tailCone.position.x = -5.15;
    plane.add(tailCone);

    // Swept main wings with subtle dihedral angle & upturned winglets
    const fanSpinners = [];
    const wingShape = new THREE.Shape();
    wingShape.moveTo(1.2, 0);
    wingShape.lineTo(-1.3, 0);
    wingShape.lineTo(-2.7, 5.2);
    wingShape.lineTo(-1.95, 5.35);
    wingShape.lineTo(0.15, 0.7);
    wingShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.12, bevelEnabled: false });

    [-1, 1].forEach((side) => {
      const wingHolder = new THREE.Group();
      wingHolder.position.set(0.35, -0.18, side * 0.56);
      wingHolder.rotation.x = side > 0 ? Math.PI / 2 - 0.08 : Math.PI / 2 + 0.08;
      const wMesh = new THREE.Mesh(wingGeo, wingMat);
      if (side < 0) wMesh.scale.y = -1;
      wingHolder.add(wMesh);

      // Upturned blended winglet
      const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 0.06), stripeMat);
      winglet.position.set(-2.22, 5.3 * side, -0.35);
      winglet.rotation.x = side * Math.PI / 2;
      winglet.rotation.z = -0.25;
      wingHolder.add(winglet);
      plane.add(wingHolder);

      // Under-wing turbofan engine nacelle + spinning fan blades
      const eng = new THREE.Group();
      eng.position.set(0.55, -0.68, side * 2.25);
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.38, 0.16), metalMat);
      pylon.position.set(-0.1, 0.34, 0);
      const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.33, 1.55, 16), bodyMat);
      cowl.rotation.z = Math.PI / 2;
      const intake = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.04, 8, 16), metalMat);
      intake.rotation.y = Math.PI / 2;
      intake.position.x = 0.78;
      const core = new THREE.Mesh(new THREE.CircleGeometry(0.32, 12), new THREE.MeshBasicMaterial({ color: 0x16161c }));
      core.rotation.y = Math.PI / 2;
      core.position.x = 0.76;
      const spinner = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.25, 8),
        new THREE.MeshBasicMaterial({ color: 0xe6e8f0 })
      );
      spinner.rotation.z = -Math.PI / 2;
      spinner.position.x = 0.72;
      fanSpinners.push(spinner);
      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.4, 12), darkTrim);
      exhaust.rotation.z = Math.PI / 2;
      exhaust.position.x = -0.88;
      eng.add(pylon, cowl, intake, core, spinner, exhaust);
      plane.add(eng);
    });

    // Horizontal tail stabilizers
    const hShape = new THREE.Shape();
    hShape.moveTo(0.6, 0); hShape.lineTo(-0.5, 0); hShape.lineTo(-1.1, 2.25); hShape.lineTo(-0.6, 2.3);
    hShape.closePath();
    const hGeo = new THREE.ExtrudeGeometry(hShape, { depth: 0.08, bevelEnabled: false });
    [-1, 1].forEach((side) => {
      const hs = new THREE.Mesh(hGeo, wingMat);
      hs.position.set(-5.3, 0.14, side * 0.2);
      hs.rotation.x = side > 0 ? Math.PI / 2 - 0.06 : Math.PI / 2 + 0.06;
      if (side < 0) hs.scale.y = -1;
      plane.add(hs);
    });

    // Swept vertical tail fin with rose-plum livery
    const vShape = new THREE.Shape();
    vShape.moveTo(1.1, 0);
    vShape.lineTo(-0.7, 0);
    vShape.lineTo(-1.6, 2.35);
    vShape.lineTo(-0.85, 2.35);
    vShape.closePath();
    const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(vShape, { depth: 0.12, bevelEnabled: false }), stripeMat);
    fin.position.set(-4.85, 0.35, -0.06);
    plane.add(fin);

    // Navigation & anti-collision strobe lights
    const navTexR = createGlowTexture(THREE, 'rgba(255,60,70,1)', 'rgba(255,40,60,0.35)');
    const navTexG = createGlowTexture(THREE, 'rgba(60,255,140,1)', 'rgba(40,220,120,0.35)');
    const strobeTex = createGlowTexture(THREE, 'rgba(255,255,255,1)', 'rgba(255,220,190,0.4)');

    const navLeft = new THREE.Sprite(new THREE.SpriteMaterial({ map: navTexR, blending: THREE.AdditiveBlending, depthWrite: false }));
    navLeft.position.set(-1.95, 0.35, -5.8); navLeft.scale.set(0.95, 0.95, 1);
    const navRight = new THREE.Sprite(new THREE.SpriteMaterial({ map: navTexG, blending: THREE.AdditiveBlending, depthWrite: false }));
    navRight.position.set(-1.95, 0.35, 5.8); navRight.scale.set(0.95, 0.95, 1);
    const beaconTop = new THREE.Sprite(new THREE.SpriteMaterial({ map: navTexR, blending: THREE.AdditiveBlending, depthWrite: false }));
    beaconTop.position.set(0.5, 0.92, 0); beaconTop.scale.set(0.9, 0.9, 1);
    const tailStrobe = new THREE.Sprite(new THREE.SpriteMaterial({ map: strobeTex, blending: THREE.AdditiveBlending, depthWrite: false }));
    tailStrobe.position.set(-6.5, 0.25, 0); tailStrobe.scale.set(1.2, 1.2, 1);
    plane.add(navLeft, navRight, beaconTop, tailStrobe);

    // Retractable tricycle landing gear
    const gearGroup = new THREE.Group();
    const strutMat = new THREE.MeshStandardMaterial({ color: 0x7a8090, metalness: 0.6 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1f, roughness: 0.9 });
    [[3.6, 0], [-0.45, -1.1], [-0.45, 1.1]].forEach(([gx, gz]) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.85, 8), strutMat);
      strut.position.set(gx, -0.95, gz);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 12), tireMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(gx, -1.36, gz);
      gearGroup.add(strut, wheel);
    });
    plane.add(gearGroup);

    // Engine heat/exhaust glow halos
    const exTex = createGlowTexture(THREE, 'rgba(255,220,165,0.9)', 'rgba(255,140,85,0.3)');
    const glows = [-2.25, 2.25].map((ez) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: exTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55 }));
      sp.position.set(-0.65, -0.68, ez);
      sp.scale.set(0.95, 0.95, 1);
      plane.add(sp);
      return sp;
    });

    return { plane, gearGroup, fanSpinners, beaconTop, tailStrobe, glows };
  }

  function init(THREE, scene) {
    // Inject Skip Intro button cleanly
    if (!document.getElementById('cine-skip-btn')) {
      const skip = document.createElement('button');
      skip.id = 'cine-skip-btn';
      skip.textContent = 'Skip Intro ›';
      skip.style.cssText =
        'position:fixed;top:16px;right:16px;z-index:42;display:none;padding:8px 16px;border-radius:999px;' +
        'border:1px solid rgba(255,224,238,0.55);background:rgba(20,12,30,0.6);color:#fff0f6;' +
        'font-family:system-ui,sans-serif;font-size:0.78rem;font-weight:600;cursor:pointer;backdrop-filter:blur(8px);';
      document.body.appendChild(skip);
    }
    const skipBtn = document.getElementById('cine-skip-btn');

    const group = new THREE.Group();
    scene.add(group);

    // Kashmir Valley floor & reflective Dal-style lake
    const valley = new THREE.Mesh(
      new THREE.PlaneGeometry(280, 280),
      new THREE.MeshStandardMaterial({ color: 0x3b6346, roughness: 0.95 })
    );
    valley.rotation.x = -Math.PI / 2;
    valley.position.y = -0.15;
    group.add(valley);

    const lake = new THREE.Mesh(
      new THREE.CircleGeometry(36, 36),
      new THREE.MeshStandardMaterial({ color: 0x3e7fa3, roughness: 0.16, metalness: 0.45 })
    );
    lake.rotation.x = -Math.PI / 2;
    lake.scale.set(1.5, 0.72, 1);
    lake.position.set(-14, -0.04, -36);
    group.add(lake);

    // Paved Srinagar-style runway lined with warm amber/white lights
    const runway = new THREE.Mesh(
      new THREE.PlaneGeometry(92, 11.5),
      new THREE.MeshStandardMaterial({ map: createRunwayTexture(THREE), roughness: 0.85 })
    );
    runway.rotation.x = -Math.PI / 2;
    runway.position.set(10, 0.01, 4);
    group.add(runway);

    const rLampGeo = new THREE.SphereGeometry(0.18, 6, 6);
    const rLampMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
    for (let rx = -32; rx <= 52; rx += 12) {
      [-5.9, 5.9].forEach((rz) => {
        const l = new THREE.Mesh(rLampGeo, rLampMat);
        l.position.set(rx, 0.18, 4 + rz);
        group.add(l);
      });
    }

    // Layered Snow-Capped Himalayan Peaks
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x4b636b, roughness: 0.95 });
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xedf2f8, roughness: 0.88 });
    for (let i = 0; i < 28; i++) {
      const h = 16 + Math.random() * 28;
      const r = 10 + Math.random() * 9;
      const angle = (i / 28) * Math.PI * 1.4 - Math.PI * 0.7;
      const dist = 62 + Math.random() * 44;
      const px = Math.sin(angle) * dist + 10;
      const pz = -Math.cos(angle) * dist - 14;

      const peak = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), rockMat);
      peak.position.set(px, h / 2 - 0.5, pz);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.44, h * 0.42, 7), snowMat);
      cap.position.set(px, h * 0.79 - 0.5, pz);
      group.add(peak, cap);
    }

    // Pine & Chinar tree clusters around valley
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4d3426, roughness: 0.9 });
    const pineMat = new THREE.MeshStandardMaterial({ color: 0x264a35, roughness: 0.9 });
    const chinarMat = new THREE.MeshStandardMaterial({ color: 0x9c522c, roughness: 0.85 });
    for (let i = 0; i < 40; i++) {
      const tx = -55 + Math.random() * 125;
      const tz = Math.random() > 0.5 ? (14 + Math.random() * 28) : (-12 - Math.random() * 16);
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.4, 5), trunkMat);
      t.position.set(tx, 0.7, tz);
      const isChinar = i % 6 === 0;
      const top = new THREE.Mesh(
        isChinar ? new THREE.SphereGeometry(1.7, 7, 7) : new THREE.ConeGeometry(1.3, 4.4, 6),
        isChinar ? chinarMat : pineMat
      );
      top.position.set(tx, isChinar ? 2.6 : 3.1, tz);
      group.add(t, top);
    }

    // Multi-layered sunlit cumulus cloud deck (used during climb & cruise)
    const cloudGroup = new THREE.Group();
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xfff8f2, roughness: 1 });
    for (let i = 0; i < 42; i++) {
      const cluster = new THREE.Group();
      const puffs = 3 + (i % 2);
      for (let p = 0; p < puffs; p++) {
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(3.2 + Math.random() * 2.8, 10, 8), cloudMat);
        mesh.scale.set(1.55, 0.58, 1.2);
        mesh.position.set((p - 1) * 3.1, (Math.random() - 0.5) * 1.1, (Math.random() - 0.5) * 2.2);
        cluster.add(mesh);
      }
      cluster.position.set(-40 + Math.random() * 180, 14 + Math.random() * 18, -50 + Math.random() * 90);
      cloudGroup.add(cluster);
    }
    group.add(cloudGroup);

    // Rising golden sun sprite for warm atmospheric glow
    const sunSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture(THREE, 'rgba(255,244,200,0.95)', 'rgba(255,172,120,0.35)'),
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    sunSprite.position.set(110, 26, -85);
    sunSprite.scale.set(42, 42, 1);
    group.add(sunSprite);

    // Detailed Airliner
    const airliner = buildRealisticAirliner(THREE);
    airliner.plane.position.set(-28, 1.56, 4);
    group.add(airliner.plane);

    // Pooled twin condensation contrail sprites
    const contrails = [];
    const trailTex = createGlowTexture(THREE, 'rgba(255,250,248,0.68)', 'rgba(255,235,232,0.18)');
    for (let i = 0; i < 64; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: trailTex, transparent: true, opacity: 0, depthWrite: false }));
      sp.visible = false;
      group.add(sp);
      contrails.push({ sp, life: 0, maxLife: 1.4 });
    }
    let trailAcc = 0;
    let trailIdx = 0;

    let skipped = false;
    skipBtn.onclick = () => { skipped = true; };

    function emitContrail(engineOffsetZ) {
      const worldPt = new THREE.Vector3(-1.3, -0.68, engineOffsetZ).applyMatrix4(airliner.plane.matrixWorld);
      const slot = contrails[trailIdx % contrails.length];
      trailIdx += 1;
      slot.sp.position.copy(worldPt);
      slot.sp.scale.set(1.1, 1.1, 1);
      slot.sp.material.opacity = 0.62;
      slot.sp.visible = true;
      slot.life = 0;
    }

    function computeFlightPose(time) {
      // Returns smooth { x, y, z, yaw, pitch, roll, gear } across Acts 1-4
      if (time < 3.6) {
        // Parked & taxiing gently onto runway centerline
        const u = time / 3.6;
        return { x: -30 + u * 6, y: 1.56, z: 4, yaw: 0, pitch: 0, roll: 0, gear: 1, thrust: 0.35 + u * 0.25 };
      }
      if (time < 8.8) {
        // Realistic takeoff roll: accelerate -> Vr rotate -> liftoff -> retract gear!
        const t = (time - 3.6) / 5.2;
        const x = -24 + Math.pow(t, 2.05) * 96;
        let y = 1.56;
        let pitch = 0;
        if (t > 0.44) {
          const r = (t - 0.44) / 0.56;
          pitch = Math.min(0.26, Math.sin(r * Math.PI * 0.65) * 0.28);
          y = 1.56 + Math.pow(r, 1.85) * 20.5;
        } else if (t > 0.34) {
          // Nosewheel gently rotates up just before main wheels leave the asphalt
          pitch = ((t - 0.34) / 0.1) * 0.08;
        }
        const gear = t < 0.58 ? 1 : Math.max(0, 1 - (t - 0.58) / 0.24);
        const z = 4 - Math.pow(Math.max(0, t - 0.55), 1.6) * 14;
        const roll = t > 0.56 ? Math.sin((t - 0.56) * 4.5) * 0.05 - 0.08 : 0;
        const yaw = t > 0.55 ? 0.14 * ((t - 0.55) / 0.45) : 0;
        return { x, y, z, yaw, pitch, roll, gear, thrust: 1.0 };
      }
      // Act 3: Cruise & graceful banking S-turn through sunlit clouds
      const t = (time - 8.8) / 4.8;
      const x = 72 + t * 52;
      const z = -10 + Math.sin(t * Math.PI * 1.15) * -18;
      const y = 22 + Math.sin(t * Math.PI * 0.9) * 3.8;
      // Tangent derivatives for authentic heading & bank-into-turn roll!
      const dx = 52;
      const dz = -18 * Math.PI * 1.15 * Math.cos(t * Math.PI * 1.15);
      const yaw = Math.atan2(-dz, dx);
      const pitch = Math.cos(t * Math.PI * 0.9) * 0.07;
      const roll = -Math.sin(t * Math.PI * 1.15) * 0.28;
      return { x, y, z, yaw, pitch, roll, gear: 0, thrust: 0.78 };
    }

    function update(cineTime, dt, camera, sceneRef, parisGroup, worldData, doorMarkers, overlays, elapsed) {
      const { cineUI, cineCaption, titleCard } = overlays;
      skipBtn.style.display = cineTime < 13.8 ? 'block' : 'none';

      if (skipped || cineTime >= 16.6) {
        skipBtn.style.display = 'none';
        cineUI.classList.remove('show');
        titleCard.classList.remove('show');
        group.visible = false;
        parisGroup.visible = true;
        return true; // finished!
      }

      // Spin turbine blades & pulse strobes
      airliner.fanSpinners.forEach((sp) => { sp.rotation.x += dt * 26; });
      const blinkOn = Math.sin(elapsed * 9.5) > 0.72;
      airliner.beaconTop.material.opacity = blinkOn ? 1 : 0.08;
      airliner.tailStrobe.material.opacity = Math.sin(elapsed * 14) > 0.85 ? 1 : 0.12;

      // Update contrail sprites
      for (let i = 0; i < contrails.length; i++) {
        const c = contrails[i];
        if (!c.sp.visible) continue;
        c.life += dt;
        if (c.life >= c.maxLife) {
          c.sp.visible = false;
        } else {
          const p = c.life / c.maxLife;
          c.sp.scale.setScalar(1.1 + p * 3.8);
          c.sp.material.opacity = (1 - p) * 0.52;
        }
      }

      if (cineTime < 13.4) {
        group.visible = true;
        parisGroup.visible = false;
        titleCard.classList.remove('show');
        cineUI.classList.add('show');

        const pose = computeFlightPose(cineTime);
        airliner.plane.position.set(pose.x, pose.y, pose.z);
        airliner.plane.rotation.order = 'YZX';
        airliner.plane.rotation.set(pose.roll, pose.yaw, pose.pitch);

        // Retract landing gear smoothly upward into fuselage belly
        airliner.gearGroup.visible = pose.gear > 0.04;
        airliner.gearGroup.scale.y = Math.max(0.05, pose.gear);
        airliner.gearGroup.position.y = (1 - pose.gear) * 0.78;

        airliner.glows.forEach((gl) => { gl.material.opacity = 0.25 + pose.thrust * 0.55; });

        // Emit soft contrails during high climb & cloud cruise
        airliner.plane.updateMatrixWorld(true);
        if (cineTime > 6.6) {
          trailAcc += dt;
          if (trailAcc > 0.045) {
            trailAcc = 0;
            emitContrail(-2.25);
            emitContrail(2.25);
          }
        }

        if (cineTime < 3.6) {
          cineCaption.textContent = 'Kashmir Valley — Preparing for Departure';
          const a = cineTime * 0.28;
          camera.position.set(-22 + Math.sin(a) * 18, 9.5 + Math.cos(a) * 2.2, 22 + Math.cos(a) * 6);
          camera.lookAt(-18, 2.2, 2);
          sceneRef.background.lerp(new THREE.Color(0x9bc4e8), dt * 1.4);
        } else if (cineTime < 8.8) {
          const t = (cineTime - 3.6) / 5.2;
          cineCaption.textContent = t < 0.44 ? 'Accelerating Down the Runway...' : 'Liftoff — Leaving Kashmir Behind';
          const camOff = new THREE.Vector3(-12.5 - t * 3.5, 3.8 + t * 2.2, 13.5 - t * 2.5);
          camera.position.lerp(airliner.plane.position.clone().add(camOff), Math.min(1, dt * 6));
          camera.lookAt(pose.x + 2.5, pose.y + 0.6, pose.z);
          sceneRef.background.lerp(new THREE.Color(t < 0.6 ? 0x9bc4e8 : 0xdcb4b8), dt * 0.7);
        } else {
          const t = (cineTime - 8.8) / 4.6;
          cineCaption.textContent = 'Above the Clouds — En Route to Paris';
          const camAng = -0.35 + t * 0.9;
          const camTarget = new THREE.Vector3(
            pose.x - Math.cos(camAng) * 13.5,
            pose.y + 3.2 + Math.sin(t * Math.PI) * 1.8,
            pose.z + Math.sin(camAng) * 12.5 + 8.5
          );
          camera.position.lerp(camTarget, Math.min(1, dt * 4.5));
          camera.lookAt(pose.x + 1.8, pose.y, pose.z);
          sceneRef.background.lerp(new THREE.Color(0xf4c3b2), dt * 0.9);
        }
        sceneRef.fog.color.copy(sceneRef.background);
      } else {
        // Act 4: Sweeping aerial reveal down the Paris boulevard to Eiffel Tower + Title Card
        cineUI.classList.remove('show');
        group.visible = false;
        parisGroup.visible = true;
        titleCard.classList.add('show');
        window.ParisWorld.updateParisWorld(worldData, dt, elapsed);
        window.ParisInteriors.updateDoorMarkers(doorMarkers, elapsed);

        const t = Math.min(1, (cineTime - 13.4) / 3.2);
        const ease = 1 - Math.pow(1 - t, 3);
        camera.position.set(
          Math.sin((1 - ease) * 0.9) * 8.5,
          13.5 - ease * 8.2,
          28 - ease * 5.0
        );
        camera.lookAt(0, 4.2 - ease * 1.8, -22);
        sceneRef.background.lerp(new THREE.Color(0x9ec5e8), dt * 1.5);
        sceneRef.fog.color.copy(sceneRef.background);
      }
      return false;
    }

    return { group, update, reset: () => { skipped = false; group.visible = true; } };
  }

  window.FlightCinematic = { init };
})();
