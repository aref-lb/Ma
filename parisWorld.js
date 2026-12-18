// Stage 2: Paris Environment, Haussmann Buildings, Props, Collisions & NPCs
(function () {
  function createSignTexture(title, subtitle, bgColor, textColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#f5d79b';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    ctx.fillStyle = textColor;
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, canvas.width / 2, 66);

    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillStyle = '#f8e6c8';
    ctx.fillText(subtitle, canvas.width / 2, 114);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createCobbleTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#9c9288';
    ctx.fillRect(0, 0, 256, 256);

    const shades = ['#b4aa9f', '#a69b90', '#968c82', '#bfb5aa'];
    const rows = 8, cols = 8;
    const w = 256 / cols, h = 256 / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const offset = (r % 2) * (w * 0.5);
        ctx.fillStyle = shades[(r * 3 + c * 5) % shades.length];
        ctx.fillRect((c * w + offset) % 256 + 2, r * h + 2, w - 4, h - 4);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(10, 42);
    return tex;
  }

  function addBoxCollider(colliders, cx, cz, width, depth) {
    colliders.push({
      minX: cx - width / 2,
      maxX: cx + width / 2,
      minZ: cz - depth / 2,
      maxZ: cz + depth / 2
    });
  }

  function buildHaussmannBuilding(THREE, opts, shared) {
    const {
      x, z, width = 10, depth = 10, height = 11.5, facing = 1,
      awningColor = 0xb84a62, signTitle = '', signSub = '', signBg = '#2b2030',
      isPhotoBooth = false
    } = opts;

    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // Ground floor stone base
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(width, 3.6, depth),
      shared.stoneLowerMat
    );
    base.position.y = 1.8;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // Upper limestone floors
    const upper = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.15, height - 3.6, depth - 0.15),
      shared.stoneUpperMat
    );
    upper.position.y = 3.6 + (height - 3.6) / 2;
    upper.castShadow = true;
    upper.receiveShadow = true;
    group.add(upper);

    // Mansard slate roof
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.6, 2.2, depth - 0.6),
      shared.roofMat
    );
    roof.position.y = height + 1.0;
    group.add(roof);

    // Cornice trim
    const cornice = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.35, 0.3, depth + 0.35),
      shared.trimMat
    );
    cornice.position.y = 3.6;
    group.add(cornice);

    // Front face X local coordinate (facing = +1 means front faces +X, -1 faces -X)
    const frontX = facing * (width / 2 + 0.04);

    // Storefront warm window + door
    const shopWin = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 2.2, depth * 0.64),
      shared.warmWindowMat
    );
    shopWin.position.set(frontX, 1.5, 0);
    group.add(shopWin);

    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 2.35, 1.4),
      shared.doorMat
    );
    door.position.set(frontX + facing * 0.03, 1.18, 0);
    group.add(door);

    // Awning
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.2, depth * 0.72),
      new THREE.MeshStandardMaterial({ color: awningColor, roughness: 0.75 })
    );
    awning.position.set(frontX + facing * 0.72, 2.95, 0);
    awning.rotation.z = facing * -0.22;
    awning.castShadow = true;
    group.add(awning);

    // Signboard
    if (signTitle) {
      const signTex = createSignTexture(signTitle, signSub, signBg, '#fff6e8');
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(depth * 0.68, 1.15),
        new THREE.MeshBasicMaterial({ map: signTex })
      );
      sign.position.set(frontX + facing * 0.09, 3.85, 0);
      sign.rotation.y = facing > 0 ? Math.PI / 2 : -Math.PI / 2;
      group.add(sign);
    }

    // Upper floor windows & wrought-iron balconies
    const floors = [5.4, 8.6];
    const zOffsets = [-depth * 0.28, 0, depth * 0.28];
    floors.forEach((fy) => {
      zOffsets.forEach((fz) => {
        const win = new THREE.Mesh(shared.upperWinGeo, shared.upperWindowMat);
        win.position.set(frontX, fy, fz);
        group.add(win);

        const rail = new THREE.Mesh(shared.balconyGeo, shared.ironMat);
        rail.position.set(frontX + facing * 0.22, fy - 0.65, fz);
        group.add(rail);
      });
    });

    // Optional Retro Photo Booth Kiosk tucked right outside the facade
    if (isPhotoBooth) {
      const kiosk = new THREE.Group();
      kiosk.position.set(frontX + facing * 1.15, 0, 2.4);
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 2.5, 1.6),
        new THREE.MeshStandardMaterial({ color: 0xe6f2ef, roughness: 0.5 })
      );
      box.position.y = 1.25;
      box.castShadow = true;
      const curtain = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 1.9, 1.0),
        new THREE.MeshStandardMaterial({ color: 0xc93b5b, roughness: 0.9 })
      );
      curtain.position.set(facing * 0.72, 1.05, 0);
      const topSign = new THREE.Mesh(
        new THREE.BoxGeometry(1.56, 0.42, 1.66),
        new THREE.MeshStandardMaterial({ color: 0xff8fb8, emissive: 0x5c1a34, emissiveIntensity: 0.4 })
      );
      topSign.position.y = 2.65;
      kiosk.add(box, curtain, topSign);
      group.add(kiosk);
    }

    return group;
  }

  function buildEiffelTower(THREE) {
    const tower = new THREE.Group();
    const iron = new THREE.MeshStandardMaterial({ color: 0x6b584c, metalness: 0.35, roughness: 0.55 });
    const glow = new THREE.MeshBasicMaterial({ color: 0xffe4a8 });

    // 4 angled legs
    const legOffsets = [[-4.5, -4.5], [4.5, -4.5], [-4.5, 4.5], [4.5, 4.5]];
    legOffsets.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(1.8, 12, 1.8), iron);
      leg.position.set(lx * 0.75, 5.5, lz * 0.75);
      leg.rotation.z = lx > 0 ? 0.24 : -0.24;
      leg.rotation.x = lz > 0 ? -0.24 : 0.24;
      tower.add(leg);
    });

    // 1st Deck
    const deck1 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.1, 7.2), iron);
    deck1.position.y = 11.2;
    tower.add(deck1);

    // Mid taper
    const mid = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 3.6, 13, 4), iron);
    mid.position.y = 18;
    mid.rotation.y = Math.PI / 4;
    tower.add(mid);

    // 2nd Deck
    const deck2 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.85, 4.2), iron);
    deck2.position.y = 24.5;
    tower.add(deck2);

    // Upper spire
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.8, 18, 4), iron);
    upper.position.y = 33.8;
    upper.rotation.y = Math.PI / 4;
    tower.add(upper);

    // Top lantern & beacon
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 12), glow);
    beacon.position.y = 43.2;
    tower.add(beacon);

    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 4.5, 6), iron);
    antenna.position.y = 45.6;
    tower.add(antenna);

    return tower;
  }

  function buildStreetLamp(THREE, shared) {
    const lamp = new THREE.Group();
    const pole = new THREE.Mesh(shared.lampPoleGeo, shared.ironMat);
    pole.position.y = 2.1;
    const base = new THREE.Mesh(shared.lampBaseGeo, shared.ironMat);
    base.position.y = 0.25;
    const bulb = new THREE.Mesh(shared.lampBulbGeo, shared.lampGlowMat);
    bulb.position.y = 4.35;
    const cap = new THREE.Mesh(shared.lampCapGeo, shared.ironMat);
    cap.position.y = 4.65;
    lamp.add(pole, base, bulb, cap);
    return lamp;
  }

  function buildTree(THREE, shared) {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(shared.trunkGeo, shared.trunkMat);
    trunk.position.y = 1.4;
    trunk.castShadow = true;
    const crown1 = new THREE.Mesh(shared.crownGeo1, shared.leafMat);
    crown1.position.y = 3.4;
    crown1.castShadow = true;
    const crown2 = new THREE.Mesh(shared.crownGeo2, shared.leafMatLight);
    crown2.position.set(0.4, 4.1, 0.2);
    tree.add(trunk, crown1, crown2);
    return tree;
  }

  function buildBench(THREE, shared) {
    const bench = new THREE.Group();
    const seat = new THREE.Mesh(shared.benchSeatGeo, shared.woodMat);
    seat.position.y = 0.5;
    const back = new THREE.Mesh(shared.benchBackGeo, shared.woodMat);
    back.position.set(0, 0.9, -0.22);
    const legL = new THREE.Mesh(shared.benchLegGeo, shared.ironMat);
    legL.position.set(-0.75, 0.25, 0);
    const legR = new THREE.Mesh(shared.benchLegGeo, shared.ironMat);
    legR.position.set(0.75, 0.25, 0);
    bench.add(seat, back, legL, legR);
    return bench;
  }

  function buildBistroTable(THREE, shared) {
    const group = new THREE.Group();
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 12), shared.trimMat);
    top.position.y = 0.82;
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.2, 0.82, 8), shared.ironMat);
    stand.position.y = 0.41;
    group.add(top, stand);

    [-0.72, 0.72].forEach((cx) => {
      const chair = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.46, 0.4), shared.woodMat);
      chair.position.set(cx, 0.23, 0);
      group.add(chair);
    });
    return group;
  }

  function buildParisNPC(THREE, palette) {
    const npc = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: palette.skin, roughness: 0.75 });
    const coatMat = new THREE.MeshStandardMaterial({ color: palette.coat, roughness: 0.7 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: palette.pants, roughness: 0.85 });
    const hairMat = new THREE.MeshStandardMaterial({ color: palette.hair, roughness: 0.9 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.7, 0.28), coatMat);
    torso.position.y = 1.05;
    torso.castShadow = true;
    npc.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), skinMat);
    head.position.y = 1.62;
    npc.add(head);

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.235, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    hair.position.y = 1.64;
    npc.add(hair);

    if (palette.beret) {
      const beret = new THREE.Mesh(
        new THREE.CylinderGeometry(0.23, 0.2, 0.08, 10),
        new THREE.MeshStandardMaterial({ color: palette.beret, roughness: 0.8 })
      );
      beret.position.set(0.04, 1.84, -0.02);
      beret.rotation.z = -0.18;
      npc.add(beret);
    }

    const legGeo = new THREE.BoxGeometry(0.18, 0.66, 0.2);
    const leftLeg = new THREE.Mesh(legGeo, pantsMat);
    leftLeg.position.set(-0.13, 0.33, 0);
    const rightLeg = new THREE.Mesh(legGeo, pantsMat);
    rightLeg.position.set(0.13, 0.33, 0);

    const armGeo = new THREE.BoxGeometry(0.14, 0.52, 0.14);
    const leftArm = new THREE.Mesh(armGeo, coatMat);
    leftArm.position.set(-0.34, 1.02, 0);
    const rightArm = new THREE.Mesh(armGeo, coatMat);
    rightArm.position.set(0.34, 1.02, 0);

    npc.add(leftLeg, rightLeg, leftArm, rightArm);
    npc.scale.setScalar(palette.scale || 1);
    npc.userData = { leftLeg, rightLeg, leftArm, rightArm, head, animTime: Math.random() * 6 };
    return npc;
  }

  function buildParisWorld(THREE, parisGroup) {
    const colliders = [];
    const npcs = [];
    const waterDrops = [];

    const shared = {
      stoneLowerMat: new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.85 }),
      stoneUpperMat: new THREE.MeshStandardMaterial({ color: 0xf2eadb, roughness: 0.8 }),
      roofMat: new THREE.MeshStandardMaterial({ color: 0x455366, roughness: 0.7 }),
      trimMat: new THREE.MeshStandardMaterial({ color: 0xf7f1e3, roughness: 0.75 }),
      warmWindowMat: new THREE.MeshStandardMaterial({ color: 0xffe4b3, emissive: 0xffb866, emissiveIntensity: 0.35 }),
      upperWindowMat: new THREE.MeshStandardMaterial({ color: 0x5c728a, roughness: 0.35, metalness: 0.2 }),
      doorMat: new THREE.MeshStandardMaterial({ color: 0x5b3b2c, roughness: 0.75 }),
      ironMat: new THREE.MeshStandardMaterial({ color: 0x242830, metalness: 0.4, roughness: 0.5 }),
      woodMat: new THREE.MeshStandardMaterial({ color: 0x7c4e32, roughness: 0.8 }),
      lampGlowMat: new THREE.MeshBasicMaterial({ color: 0xfff0c4 }),
      trunkMat: new THREE.MeshStandardMaterial({ color: 0x5e422f, roughness: 0.9 }),
      leafMat: new THREE.MeshStandardMaterial({ color: 0x548352, roughness: 0.85 }),
      leafMatLight: new THREE.MeshStandardMaterial({ color: 0x6b9e63, roughness: 0.85 }),
      upperWinGeo: new THREE.BoxGeometry(0.14, 1.85, 1.25),
      balconyGeo: new THREE.BoxGeometry(0.38, 0.55, 1.45),
      lampPoleGeo: new THREE.CylinderGeometry(0.06, 0.1, 4.2, 8),
      lampBaseGeo: new THREE.CylinderGeometry(0.22, 0.28, 0.5, 8),
      lampBulbGeo: new THREE.SphereGeometry(0.24, 10, 10),
      lampCapGeo: new THREE.ConeGeometry(0.3, 0.32, 6),
      trunkGeo: new THREE.CylinderGeometry(0.22, 0.32, 2.8, 8),
      crownGeo1: new THREE.SphereGeometry(1.55, 10, 10),
      crownGeo2: new THREE.SphereGeometry(1.15, 10, 10),
      benchSeatGeo: new THREE.BoxGeometry(1.8, 0.12, 0.52),
      benchBackGeo: new THREE.BoxGeometry(1.8, 0.45, 0.1),
      benchLegGeo: new THREE.BoxGeometry(0.12, 0.5, 0.48)
    };

    // --- Ground Layers: City Base, Cobblestone Avenue, Sidewalks & Champ-de-Mars Lawn ---
    const groundBase = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 160),
      new THREE.MeshStandardMaterial({ color: 0xd9d0c1, roughness: 0.92 })
    );
    groundBase.rotation.x = -Math.PI / 2;
    groundBase.receiveShadow = true;
    parisGroup.add(groundBase);

    const cobbleRoad = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 78),
      new THREE.MeshStandardMaterial({ map: createCobbleTexture(), roughness: 0.88 })
    );
    cobbleRoad.rotation.x = -Math.PI / 2;
    cobbleRoad.position.set(0, 0.02, -4);
    cobbleRoad.receiveShadow = true;
    parisGroup.add(cobbleRoad);

    // Sidewalk curbs
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xe3dbd0, roughness: 0.85 });
    [-10.5, 10.5].forEach((sx) => {
      const walk = new THREE.Mesh(new THREE.BoxGeometry(7, 0.12, 74), curbMat);
      walk.position.set(sx, 0.04, -4);
      walk.receiveShadow = true;
      parisGroup.add(walk);
    });

    // Champ-de-Mars Garden Lawns framing the Eiffel Tower vista
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x68975d, roughness: 0.95 });
    [-18, 18].forEach((gx) => {
      const lawn = new THREE.Mesh(new THREE.PlaneGeometry(24, 34), grassMat);
      lawn.rotation.x = -Math.PI / 2;
      lawn.position.set(gx, 0.03, -52);
      lawn.receiveShadow = true;
      parisGroup.add(lawn);
    });

    // --- Central Central Fountain ---
    const plazaRing = new THREE.Mesh(
      new THREE.CylinderGeometry(6.8, 7.0, 0.08, 28),
      new THREE.MeshStandardMaterial({ color: 0xe8dfd1, roughness: 0.85 })
    );
    plazaRing.position.set(0, 0.03, -4);
    plazaRing.receiveShadow = true;
    parisGroup.add(plazaRing);

    const fountainGroup = new THREE.Group();
    fountainGroup.position.set(0, 0, -4);
    const basin = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.8, 0.75, 20),
      shared.stoneLowerMat
    );
    basin.position.y = 0.38;
    basin.castShadow = true;
    basin.receiveShadow = true;
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(2.35, 2.35, 0.1, 20),
      new THREE.MeshStandardMaterial({ color: 0x6ec3e8, roughness: 0.2, metalness: 0.15 })
    );
    water.position.y = 0.68;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.55, 2.1, 12), shared.stoneUpperMat);
    spire.position.y = 1.25;
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.45, 0.35, 14), shared.stoneUpperMat);
    bowl.position.y = 2.2;
    fountainGroup.add(basin, water, spire, bowl);

    // Animated water droplets
    const dropMat = new THREE.MeshBasicMaterial({ color: 0xd9f4ff });
    const dropGeo = new THREE.SphereGeometry(0.08, 6, 6);
    for (let i = 0; i < 12; i++) {
      const drop = new THREE.Mesh(dropGeo, dropMat);
      drop.userData = { angle: (i / 12) * Math.PI * 2, phase: (i % 4) * 0.25 };
      fountainGroup.add(drop);
      waterDrops.push(drop);
    }
    parisGroup.add(fountainGroup);
    addBoxCollider(colliders, 0, -4, 5.4, 5.4);

    // --- Haussmann Buildings & Landmarks (Stage 3–5 Locations) ---
    const buildings = [
      // West side (facing +X)
      {
        x: -19, z: 12, facing: 1, awningColor: 0x3b6e5c,
        signTitle: 'PARIS COFFEE SHOP', signSub: 'Coffee & Pastries', signBg: '#223d34'
      },
      {
        x: -19, z: -4, facing: 1, awningColor: 0xf08bb4,
        signTitle: 'SWEET DONUT SHOP', signSub: 'Fresh Glazed Treats', signBg: '#5e2340'
      },
      {
        x: -19, z: -20, facing: 1, awningColor: 0x2c4268,
        signTitle: 'STATIONERY & GIFTS', signSub: 'Notebooks & Cards', signBg: '#1c2b47'
      },
      // East side (facing -X)
      {
        x: 19, z: 12, facing: -1, awningColor: 0x8f2d3e,
        signTitle: 'PARIS RESTAURANT', signSub: 'Candlelight Dinner', signBg: '#471822'
      },
      {
        x: 19, z: -4, facing: -1, awningColor: 0x5c9c94,
        signTitle: 'PHOTO BOOTH STUDIO', signSub: 'Paris Photo Booth', signBg: '#234240',
        isPhotoBooth: true
      },
      {
        x: 19, z: -20, facing: -1, awningColor: 0x6b3fa0,
        signTitle: 'KARAN AUJLA CONCERT', signSub: 'Live Night Stadium', signBg: '#2c1847'
      },
      // Framing blocks at boulevard entrances
      { x: -19, z: 26, facing: 1, awningColor: 0x806a56, height: 10.5 },
      { x: 19, z: 26, facing: -1, awningColor: 0x705d4e, height: 10.5 },
      { x: -19, z: -34, facing: 1, awningColor: 0x6b7c8f, height: 10.8 },
      { x: 19, z: -34, facing: -1, awningColor: 0x85665c, height: 10.8 }
    ];

    buildings.forEach((b) => {
      parisGroup.add(buildHaussmannBuilding(THREE, b, shared));
      addBoxCollider(colliders, b.x, b.z, 10.4, 10.4);
      if (b.isPhotoBooth) {
        addBoxCollider(colliders, b.x - 6.15, b.z + 2.4, 1.8, 1.8);
      }
    });

    // --- Eiffel Tower Vista ---
    const eiffel = buildEiffelTower(THREE);
    eiffel.position.set(0, 0, -56);
    parisGroup.add(eiffel);

    // --- Streetlamps, Trees, Benches & Café Tables ---
    const lampZ = [22, 10, -14, -26, -38];
    lampZ.forEach((lz) => {
      [-7.4, 7.4].forEach((lx) => {
        const lamp = buildStreetLamp(THREE, shared);
        lamp.position.set(lx, 0, lz);
        parisGroup.add(lamp);
        addBoxCollider(colliders, lx, lz, 0.7, 0.7);
      });
    });

    const treeSpots = [
      [-8.5, 18], [8.5, 18],
      [-8.5, 4], [8.5, 4],
      [-8.5, -12], [8.5, -12],
      [-8.5, -28], [8.5, -28],
      [-12, -40], [12, -40]
    ];
    treeSpots.forEach(([tx, tz]) => {
      const tree = buildTree(THREE, shared);
      tree.position.set(tx, 0, tz);
      parisGroup.add(tree);
      addBoxCollider(colliders, tx, tz, 0.9, 0.9);
    });

    // Benches near Central Fountain & Eiffel Promenade
    const benchSpots = [
      { x: -7.6, z: -4, ry: Math.PI / 2 },
      { x: 7.6, z: -4, ry: -Math.PI / 2 },
      { x: -5.5, z: -34, ry: 0.35 },
      { x: 5.5, z: -34, ry: -0.35 }
    ];
    benchSpots.forEach(({ x, z, ry }) => {
      const bench = buildBench(THREE, shared);
      bench.position.set(x, 0, z);
      bench.rotation.y = ry;
      parisGroup.add(bench);
      addBoxCollider(colliders, x, z, 1.4, 1.4);
    });

    // Outdoor Bistro Tables outside Paris Coffee Shop & Paris Restaurant
    const tableSpots = [
      [-11.8, 10], [-11.8, 14],
      [11.8, 10], [11.8, 14]
    ];
    tableSpots.forEach(([tx, tz]) => {
      const tbl = buildBistroTable(THREE, shared);
      tbl.position.set(tx, 0, tz);
      parisGroup.add(tbl);
      addBoxCollider(colliders, tx, tz, 1.7, 1.3);
    });

    // --- Parisian NPCs (8 Strolling + 4 Ambient) ---
    const npcConfigs = [
      // West sidewalk walkers
      { path: [[-10.2, 24], [-10.2, -32]], speed: 1.55, coat: 0x8f4d5e, pants: 0x262933, hair: 0x2b1d14, skin: 0xf1c7a5, beret: 0xc93b5b },
      { path: [[-9.6, -30], [-9.6, 22]], speed: 1.35, coat: 0x3b4f6b, pants: 0x1e2229, hair: 0x4a3525, skin: 0xe8ba95 },
      { path: [[-10.4, 0], [-10.4, -26]], speed: 1.45, coat: 0xc2935b, pants: 0x2e2a28, hair: 0x1c1817, skin: 0xd9a682, beret: 0x242830 },
      // East sidewalk walkers
      { path: [[10.2, -30], [10.2, 24]], speed: 1.5, coat: 0x4f7360, pants: 0x242730, hair: 0x5c3e26, skin: 0xf3cca8, beret: 0x8f2d3e },
      { path: [[9.6, 22], [9.6, -28]], speed: 1.4, coat: 0x6d5278, pants: 0x23202b, hair: 0x1f1918, skin: 0xe6b48e },
      { path: [[10.4, -18], [10.4, 16]], speed: 1.3, coat: 0xb56d57, pants: 0x2c2a29, hair: 0x362418, skin: 0xf0c29c },
      // Boulevard & Eiffel Promenade strollers
      { path: [[-3.5, 20], [-3.5, -36]], speed: 1.6, coat: 0x3a404f, pants: 0x1d2028, hair: 0x211a18, skin: 0xe5b28c },
      { path: [[3.5, -34], [3.5, 22]], speed: 1.45, coat: 0xd4859d, pants: 0x323b4d, hair: 0x452c1e, skin: 0xf4ccb0, beret: 0xf2e4d8 },
      // Ambient idle NPCs chatting near fountain & café
      { pos: [-5.2, -1.5], ry: 0.7, coat: 0x546a87, pants: 0x222630, hair: 0x291e1a, skin: 0xebbc98 },
      { pos: [-4.2, -0.7], ry: -2.4, coat: 0xb85c75, pants: 0x2a2433, hair: 0x523523, skin: 0xf2c8a4, beret: 0x2e2a3b },
      { pos: [5.4, -6.5], ry: -0.9, coat: 0x6c8062, pants: 0x292b28, hair: 0x1f1b1a, skin: 0xdfa984 },
      { pos: [4.4, -7.2], ry: 2.2, coat: 0xc99a63, pants: 0x302926, hair: 0x3d281c, skin: 0xf0c5a0 }
    ];

    npcConfigs.forEach((cfg) => {
      const mesh = buildParisNPC(THREE, cfg);
      if (cfg.path) {
        const startT = Math.random();
        const [a, b] = cfg.path;
        mesh.position.set(
          a[0] + (b[0] - a[0]) * startT,
          0,
          a[1] + (b[1] - a[1]) * startT
        );
        npcs.push({ mesh, path: cfg.path, targetIdx: 1, speed: cfg.speed, idle: false });
      } else {
        mesh.position.set(cfg.pos[0], 0, cfg.pos[1]);
        mesh.rotation.y = cfg.ry;
        npcs.push({ mesh, idle: true });
      }
      parisGroup.add(mesh);
    });

    // Named location zones for the live HUD banner
    const zones = [
      { name: 'Paris Coffee Shop (Coffee Shop)', minX: -14.5, maxX: -7.5, minZ: 6, maxZ: 18 },
      { name: 'Sweet Donut Shop (Donut Shop)', minX: -14.5, maxX: -7.5, minZ: -10, maxZ: 2 },
      { name: 'Stationery & Gifts (Stationery Shop)', minX: -14.5, maxX: -7.5, minZ: -26, maxZ: -14 },
      { name: 'Paris Restaurant (Restaurant)', minX: 7.5, maxX: 14.5, minZ: 6, maxZ: 18 },
      { name: 'Photo Booth Studio (Photo Booth)', minX: 7.5, maxX: 14.5, minZ: -10, maxZ: 2 },
      { name: 'Karan Aujla Concert (Concert Entrance)', minX: 7.5, maxX: 14.5, minZ: -26, maxZ: -14 },
      { name: 'Central Fountain', minX: -7.5, maxX: 7.5, minZ: -11, maxZ: 3 },
      { name: 'Eiffel Tower Walk', minX: -16, maxX: 16, minZ: -44, maxZ: -26 }
    ];

    return {
      colliders,
      npcs,
      waterDrops,
      zones,
      bounds: { minX: -13.4, maxX: 13.4, minZ: -41, maxZ: 30 }
    };
  }

  function resolveCollisions(pos, radius, worldData) {
    const { colliders, bounds } = worldData;
    pos.x = Math.max(bounds.minX, Math.min(bounds.maxX, pos.x));
    pos.z = Math.max(bounds.minZ, Math.min(bounds.maxZ, pos.z));

    for (let iter = 0; iter < 2; iter++) {
      for (let i = 0; i < colliders.length; i++) {
        const c = colliders[i];
        const closestX = Math.max(c.minX, Math.min(pos.x, c.maxX));
        const closestZ = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
        const dx = pos.x - closestX;
        const dz = pos.z - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < radius * radius) {
          if (distSq > 0.00001) {
            const dist = Math.sqrt(distSq);
            const push = radius - dist;
            pos.x += (dx / dist) * push;
            pos.z += (dz / dist) * push;
          } else {
            // Inside box fallback: push out nearest face
            const penLeft = Math.abs(pos.x - c.minX);
            const penRight = Math.abs(c.maxX - pos.x);
            const penTop = Math.abs(pos.z - c.minZ);
            const penBot = Math.abs(c.maxZ - pos.z);
            const minPen = Math.min(penLeft, penRight, penTop, penBot);
            if (minPen === penLeft) pos.x = c.minX - radius;
            else if (minPen === penRight) pos.x = c.maxX + radius;
            else if (minPen === penTop) pos.z = c.minZ - radius;
            else pos.z = c.maxZ + radius;
          }
        }
      }
    }
  }

  function updateParisWorld(worldData, dt, elapsed) {
    // Animate fountain droplets
    worldData.waterDrops.forEach((drop) => {
      const t = (elapsed * 1.15 + drop.userData.phase) % 1;
      const r = 0.2 + t * 1.45;
      const y = 2.3 + Math.sin(t * Math.PI) * 1.1 - t * 1.45;
      drop.position.set(
        Math.cos(drop.userData.angle) * r,
        Math.max(0.72, y),
        Math.sin(drop.userData.angle) * r
      );
    });

    // Update NPCs
    worldData.npcs.forEach((npc) => {
      const u = npc.mesh.userData;
      if (npc.idle) {
        u.animTime += dt * 1.8;
        u.head.rotation.y = Math.sin(u.animTime) * 0.22;
        u.leftArm.rotation.x = Math.sin(u.animTime * 1.3) * 0.12;
        return;
      }

      const target = npc.path[npc.targetIdx];
      const dx = target[0] - npc.mesh.position.x;
      const dz = target[1] - npc.mesh.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.4) {
        npc.targetIdx = (npc.targetIdx + 1) % npc.path.length;
      } else {
        const vx = (dx / dist) * npc.speed;
        const vz = (dz / dist) * npc.speed;
        npc.mesh.position.x += vx * dt;
        npc.mesh.position.z += vz * dt;
        npc.mesh.rotation.y = Math.atan2(vx, vz);

        u.animTime += dt * 5.2;
        const swing = Math.sin(u.animTime) * 0.45;
        u.leftLeg.rotation.x = swing;
        u.rightLeg.rotation.x = -swing;
        u.leftArm.rotation.x = -swing * 0.7;
        u.rightArm.rotation.x = swing * 0.7;
      }
    });
  }

  function getZoneName(pos, worldData) {
    for (let i = 0; i < worldData.zones.length; i++) {
      const z = worldData.zones[i];
      if (pos.x >= z.minX && pos.x <= z.maxX && pos.z >= z.minZ && pos.z <= z.maxZ) {
        return z.name;
      }
    }
    return 'Paris Main Street';
  }

  window.ParisWorld = {
    buildParisWorld,
    resolveCollisions,
    updateParisWorld,
    getZoneName
  };
})();
