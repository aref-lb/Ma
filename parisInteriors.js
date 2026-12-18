// Stage 3: Enterable Interiors, Door Markers, Shopkeepers & Interactive Stations
(function () {
  function createBoardTexture(title, lines, bg, border, titleColor, textColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = border;
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 488, 232);

    ctx.fillStyle = titleColor;
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 256, 62);

    ctx.fillStyle = textColor;
    ctx.font = '22px Georgia, serif';
    lines.forEach((line, idx) => {
      ctx.fillText(line, 256, 112 + idx * 34);
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createCheckerTexture(colorA, colorB, repeats = 6) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = colorA;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = colorB;
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillRect(64, 64, 64, 64);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeats, repeats);
    return tex;
  }

  function createDoorLabelTexture(text) {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 72;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(22, 14, 32, 0.84)';
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(6, 6, 308, 60, 28);
    } else {
      ctx.rect(6, 6, 308, 60);
    }
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 198, 222, 0.8)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#fff0f6';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 160, 37);

    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }

  function addCollider(colliders, cx, cz, w, d) {
    colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2 });
  }

  function buildRoomShell(THREE, width, depth, height, floorMat, wallMat, ceilingColor) {
    const shell = new THREE.Group();

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    shell.add(floor);

    const ceil = new THREE.Mesh(
      new THREE.PlaneGeometry(width, depth),
      new THREE.MeshStandardMaterial({ color: ceilingColor, roughness: 0.95 })
    );
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = height;
    shell.add(ceil);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.3), wallMat);
    backWall.position.set(0, height / 2, -depth / 2);
    backWall.receiveShadow = true;
    shell.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, height, depth), wallMat);
    leftWall.position.set(-width / 2, height / 2, 0);
    shell.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, height, depth), wallMat);
    rightWall.position.set(width / 2, height / 2, 0);
    shell.add(rightWall);

    // Front wall with centered doorway framing
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.3), wallMat);
    frontWall.position.set(0, height / 2, depth / 2);
    shell.add(frontWall);

    const doorFrame = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.8, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x4b3124, roughness: 0.7 })
    );
    doorFrame.position.set(0, 1.4, depth / 2 - 0.05);
    shell.add(doorFrame);

    const doorPanel = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 2.55, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x704833, roughness: 0.65 })
    );
    doorPanel.position.set(0, 1.32, depth / 2 - 0.14);
    shell.add(doorPanel);

    // Glowing Exit mat right inside doorway
    const matRing = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.76, 24),
      new THREE.MeshBasicMaterial({ color: 0xffb3d1, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
    );
    matRing.rotation.x = -Math.PI / 2;
    matRing.position.set(0, 0.025, depth / 2 - 1.15);
    shell.add(matRing);

    return { shell, exitMat: matRing };
  }

  function buildShopkeeper(THREE, cfg) {
    const npc = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: cfg.skin || 0xf0c29e, roughness: 0.7 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: cfg.shirt || 0xf7f2ea, roughness: 0.7 });
    const apronMat = new THREE.MeshStandardMaterial({ color: cfg.apron || 0x2f5e4e, roughness: 0.8 });
    const hairMat = new THREE.MeshStandardMaterial({ color: cfg.hair || 0x36241b, roughness: 0.9 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.72, 0.3), shirtMat);
    torso.position.y = 1.05;
    npc.add(torso);

    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.78, 0.08), apronMat);
    apron.position.set(0, 0.88, 0.15);
    npc.add(apron);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 14), skinMat);
    head.position.y = 1.64;
    npc.add(head);

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.245, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    hair.position.y = 1.66;
    npc.add(hair);

    if (cfg.hatColor) {
      const hat = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.22, 0.22, 12),
        new THREE.MeshStandardMaterial({ color: cfg.hatColor, roughness: 0.85 })
      );
      hat.position.y = 1.88;
      npc.add(hat);
    }

    const armGeo = new THREE.BoxGeometry(0.14, 0.54, 0.15);
    const leftArm = new THREE.Mesh(armGeo, shirtMat);
    leftArm.position.set(-0.35, 1.04, 0);
    const rightArm = new THREE.Mesh(armGeo, shirtMat);
    rightArm.position.set(0.35, 1.04, 0);
    npc.add(leftArm, rightArm);

    const legGeo = new THREE.BoxGeometry(0.19, 0.66, 0.2);
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x262933, roughness: 0.85 });
    const lLeg = new THREE.Mesh(legGeo, pantsMat); lLeg.position.set(-0.13, 0.33, 0);
    const rLeg = new THREE.Mesh(legGeo, pantsMat); rLeg.position.set(0.13, 0.33, 0);
    npc.add(lLeg, rLeg);

    npc.userData = { head, rightArm, leftArm, baseY: 0, waveTime: 0 };
    return npc;
  }

  function buildHangingLamp(THREE, x, z, ceilingY, shadeColor, bulbColor) {
    const g = new THREE.Group();
    g.position.set(x, ceilingY, z);
    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 1.05, 6),
      new THREE.MeshBasicMaterial({ color: 0x222222 })
    );
    cord.position.y = -0.52;
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.36, 0.26, 12, 1, true),
      new THREE.MeshStandardMaterial({ color: shadeColor, side: THREE.DoubleSide, roughness: 0.5 })
    );
    shade.position.y = -1.08;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshBasicMaterial({ color: bulbColor })
    );
    bulb.position.y = -1.16;
    g.add(cord, shade, bulb);
    return g;
  }

  function buildCozyTable(THREE, x, z, tableColor, chairColor, addCandle, addCups) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    const top = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.75, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: tableColor, roughness: 0.55 })
    );
    top.position.y = 0.78;
    top.castShadow = true;
    top.receiveShadow = true;

    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.26, 0.76, 10),
      new THREE.MeshStandardMaterial({ color: 0x2a2420, metalness: 0.35 })
    );
    leg.position.y = 0.38;
    g.add(top, leg);

    // Paired chairs along X axis facing center
    [-1.08, 1.08].forEach((cx) => {
      const chair = new THREE.Group();
      chair.position.set(cx, 0, 0);
      const seat = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.08, 0.46),
        new THREE.MeshStandardMaterial({ color: chairColor, roughness: 0.75 })
      );
      seat.position.y = 0.44;
      const back = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.52, 0.46),
        new THREE.MeshStandardMaterial({ color: chairColor, roughness: 0.75 })
      );
      back.position.set(cx < 0 ? -0.21 : 0.21, 0.7, 0);
      [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([lx, lz]) => {
        const cLeg = new THREE.Mesh(
          new THREE.BoxGeometry(0.05, 0.44, 0.05),
          new THREE.MeshStandardMaterial({ color: 0x3b2a1f })
        );
        cLeg.position.set(lx, 0.22, lz);
        chair.add(cLeg);
      });
      chair.add(seat, back);
      g.add(chair);
    });

    let flame = null;
    if (addCandle) {
      const holder = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.09, 0.16, 8),
        new THREE.MeshStandardMaterial({ color: 0xf4e3b8, metalness: 0.5 })
      );
      holder.position.y = 0.9;
      flame = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffc85c })
      );
      flame.scale.set(0.7, 1.5, 0.7);
      flame.position.y = 1.04;
      g.add(holder, flame);

      [-0.36, 0.36].forEach((gx) => {
        const plate = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.16, 0.03, 12),
          new THREE.MeshStandardMaterial({ color: 0xf7f2ea, roughness: 0.3 })
        );
        plate.position.set(gx, 0.835, 0);
        const glass = new THREE.Mesh(
          new THREE.CylinderGeometry(0.045, 0.035, 0.14, 8),
          new THREE.MeshStandardMaterial({ color: 0xe6f4fa, transparent: true, opacity: 0.65 })
        );
        glass.position.set(gx * 0.65, 0.89, 0.2);
        g.add(plate, glass);
      });
    }

    if (addCups) {
      [-0.28, 0.28].forEach((cx) => {
        const saucer = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.09, 0.02, 10),
          new THREE.MeshStandardMaterial({ color: 0xfff8f0 })
        );
        saucer.position.set(cx, 0.83, 0.06);
        const cup = new THREE.Mesh(
          new THREE.CylinderGeometry(0.065, 0.05, 0.11, 10),
          new THREE.MeshStandardMaterial({ color: 0xf7efe4 })
        );
        cup.position.set(cx, 0.89, 0.06);
        g.add(saucer, cup);
      });
      const vase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.075, 0.2, 10),
        new THREE.MeshStandardMaterial({ color: 0xd9a7b8, roughness: 0.4 })
      );
      vase.position.set(0, 0.92, -0.14);
      const bud = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xff7da8 })
      );
      bud.position.set(0, 1.07, -0.14);
      g.add(vase, bud);
    }

    return { group: g, flame };
  }

  function buildDonutMesh(THREE, icingColor, hasSprinkles) {
    const donut = new THREE.Group();
    const dough = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.07, 10, 16),
      new THREE.MeshStandardMaterial({ color: 0xd99a5b, roughness: 0.8 })
    );
    dough.rotation.x = Math.PI / 2;
    const icing = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.072, 10, 16, Math.PI * 2),
      new THREE.MeshStandardMaterial({ color: icingColor, roughness: 0.3, metalness: 0.05 })
    );
    icing.rotation.x = Math.PI / 2;
    icing.position.y = 0.022;
    icing.scale.set(0.98, 0.98, 0.72);
    donut.add(dough, icing);

    if (hasSprinkles) {
      const spColors = [0xff4d8d, 0xffe066, 0x5ce1e6, 0xffffff, 0x9b5de5];
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        const sp = new THREE.Mesh(
          new THREE.BoxGeometry(0.045, 0.015, 0.015),
          new THREE.MeshBasicMaterial({ color: spColors[i % spColors.length] })
        );
        sp.position.set(Math.cos(ang) * 0.16, 0.076, Math.sin(ang) * 0.16);
        sp.rotation.y = ang + 0.6;
        donut.add(sp);
      }
    }
    return donut;
  }

  function buildShopDoorMarkers(THREE, parisGroup) {
    const specs = [
      { id: 'cafe', label: 'Enter Paris Coffee Shop', x: -12.3, z: 12.0, color: 0x6dd1a7 },
      { id: 'donut', label: 'Enter Sweet Donut Shop', x: -12.3, z: -4.0, color: 0xff8fc0 },
      { id: 'stationery', label: 'Enter Stationery & Gifts', x: -12.3, z: -20.0, color: 0x8bb6ff },
      { id: 'restaurant', label: 'Enter Paris Restaurant', x: 12.3, z: 12.0, color: 0xff9d73 },
      { id: 'photobooth', label: 'Enter Photo Booth Studio', x: 11.0, z: -1.6, color: 0x80f0e6 }
    ];

    const markers = specs.map((s) => {
      const g = new THREE.Group();
      g.position.set(s.x, 0, s.z);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.62, 0.84, 28),
        new THREE.MeshBasicMaterial({ color: s.color, side: THREE.DoubleSide, transparent: true, opacity: 0.82 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.08;

      const inner = new THREE.Mesh(
        new THREE.CircleGeometry(0.55, 24),
        new THREE.MeshBasicMaterial({ color: s.color, transparent: true, opacity: 0.22 })
      );
      inner.rotation.x = -Math.PI / 2;
      inner.position.y = 0.07;

      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: createDoorLabelTexture(s.label), transparent: true })
      );
      sprite.position.y = 1.65;
      sprite.scale.set(2.5, 0.56, 1);

      g.add(ring, inner, sprite);
      parisGroup.add(g);

      return { ...s, group: g, ring, sprite, baseY: 1.65 };
    });

    return markers;
  }

  function buildInteriors(THREE) {
    const interiors = {};

    // 1. PARIS COFFEE SHOP (Coffee Shop)
    {
      const group = new THREE.Group();
      group.visible = false;
      const colliders = [];
      const w = 12, d = 10, h = 4.4;
      const floorMat = new THREE.MeshStandardMaterial({ map: createCheckerTexture('#d9c4ab', '#c4aa8c', 6), roughness: 0.78 });
      const wallMat = new THREE.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.88 });
      const { shell, exitMat } = buildRoomShell(THREE, w, d, h, floorMat, wallMat, 0x3b2c22);
      group.add(shell);

      const wainscot = new THREE.Mesh(
        new THREE.BoxGeometry(w - 0.3, 1.25, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x3f6b58, roughness: 0.8 })
      );
      wainscot.position.set(0, 0.625, -d / 2 + 0.16);
      group.add(wainscot);

      const counter = new THREE.Mesh(
        new THREE.BoxGeometry(6.2, 1.05, 1.15),
        new THREE.MeshStandardMaterial({ color: 0x5c3c28, roughness: 0.65 })
      );
      counter.position.set(0, 0.525, -2.9);
      counter.castShadow = true;
      group.add(counter);
      addCollider(colliders, 0, -2.9, 6.4, 1.3);

      const counterTop = new THREE.Mesh(
        new THREE.BoxGeometry(6.4, 0.08, 1.3),
        new THREE.MeshStandardMaterial({ color: 0xf7efe4, roughness: 0.3 })
      );
      counterTop.position.set(0, 1.09, -2.9);
      group.add(counterTop);

      const espresso = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.68, 0.6),
        new THREE.MeshStandardMaterial({ color: 0xbec5cc, metalness: 0.7, roughness: 0.25 })
      );
      espresso.position.set(-1.5, 1.46, -2.95);
      group.add(espresso);

      const boardTex = createBoardTexture(
        'PARIS COFFEE SHOP',
        ['Creamy Milk Coffee  •  Espresso', 'Caramel Latte  •  Hot Cocoa', 'Warm Croissants & Pastries'],
        '#1f2c26', '#d8b982', '#ffe6b3', '#eef5f0'
      );
      const board = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.0), new THREE.MeshBasicMaterial({ map: boardTex }));
      board.position.set(0, 2.75, -d / 2 + 0.18);
      group.add(board);

      const shopkeeper = buildShopkeeper(THREE, { apron: 0x2f5e4e, hair: 0x3b2618, hatColor: 0x2c4237 });
      shopkeeper.position.set(0.3, 0, -3.95);
      group.add(shopkeeper);

      const t1 = buildCozyTable(THREE, -3.1, 1.0, 0x8f5d3c, 0x3d6150, false, true);
      const t2 = buildCozyTable(THREE, 3.1, 1.0, 0x8f5d3c, 0x8a4859, false, true);
      group.add(t1.group, t2.group);
      addCollider(colliders, -3.1, 1.0, 1.9, 1.5);
      addCollider(colliders, 3.1, 1.0, 1.9, 1.5);

      group.add(buildHangingLamp(THREE, -3.1, 1.0, h, 0x2c4a3e, 0xffe4aa));
      group.add(buildHangingLamp(THREE, 3.1, 1.0, h, 0x2c4a3e, 0xffe4aa));
      group.add(buildHangingLamp(THREE, 0, -2.5, h, 0xd8a866, 0xffeac2));

      const pLight1 = new THREE.PointLight(0xffd296, 1.55, 16);
      pLight1.position.set(0, 3.6, -1.5);
      const pLight2 = new THREE.PointLight(0xffdfc2, 0.9, 14);
      pLight2.position.set(0, 3.2, 2.2);
      group.add(pLight1, pLight2);

      interiors.cafe = {
        id: 'cafe',
        name: 'Paris Coffee Shop — Interior',
        group,
        exitMat,
        colliders,
        bounds: { minX: -5.2, maxX: 5.2, minZ: -1.8, maxZ: 4.1 },
        camClamp: { minX: -5.3, maxX: 5.3, minZ: -4.2, maxZ: 4.4 },
        spawnMadiha: new THREE.Vector3(-0.4, 0, 2.8),
        spawnArif: new THREE.Vector3(0.9, 0, 2.8),
        exitSpawn: new THREE.Vector3(-11.2, 0, 12.0),
        exitYaw: Math.PI / 2,
        bgColor: 0x221915,
        fogNear: 12, fogFar: 28,
        shopkeeper,
        flames: [],
        stations: [
          {
            id: 'coffee_counter',
            label: 'Talk to Barista',
            x: 0, z: -1.65,
            speaker: 'Barista',
            message: 'Hello! Welcome to Paris Coffee Shop. Our espresso machine is warmed up — take any cozy corner table together.',
            arifLine: "Arif smiles: \"Shall we take a little break and enjoy some coffee?\""
          },
          {
            id: 'cafe_seat_1',
            label: 'Sit Together (Window Table)',
            x: -3.1, z: 2.05,
            isSeat: true,
            madihaSeat: { x: -4.16, z: 1.0, ry: Math.PI / 2 },
            arifSeat: { x: -2.04, z: 1.0, ry: -Math.PI / 2 },
            standPos: { mx: -3.1, mz: 2.2, ax: -1.9, az: 2.2 },
            message: 'You and Arif sit across from each other at the cozy sage café table with two warm cups between you.'
          },
          {
            id: 'cafe_seat_2',
            label: 'Sit Together (Corner Table)',
            x: 3.1, z: 2.05,
            isSeat: true,
            madihaSeat: { x: 2.04, z: 1.0, ry: Math.PI / 2 },
            arifSeat: { x: 4.16, z: 1.0, ry: -Math.PI / 2 },
            standPos: { mx: 3.1, mz: 2.2, ax: 1.9, az: 2.2 },
            message: 'Quiet Paris café chatter surrounds you both as you settle in across from Arif.'
          }
        ]
      };
    }

    // 2. PARIS RESTAURANT (Restaurant)
    {
      const group = new THREE.Group();
      group.visible = false;
      const colliders = [];
      const w = 12, d = 10, h = 4.6;
      const floorMat = new THREE.MeshStandardMaterial({ map: createCheckerTexture('#f0e7d8', '#2a2224', 7), roughness: 0.55 });
      const wallMat = new THREE.MeshStandardMaterial({ color: 0x6b2232, roughness: 0.85 });
      const { shell, exitMat } = buildRoomShell(THREE, w, d, h, floorMat, wallMat, 0x261018);
      group.add(shell);

      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 1.08, 1.05),
        new THREE.MeshStandardMaterial({ color: 0x3b1822, roughness: 0.5 })
      );
      bar.position.set(0, 0.54, -3.1);
      group.add(bar);
      addCollider(colliders, 0, -3.1, 5.8, 1.25);

      const bBoardTex = createBoardTexture(
        'PARIS RESTAURANT',
        ['Candlelit Table for Two', 'French Onion Soup  •  Pasta', 'Vanilla Custard  •  Sparkling Cider'],
        '#2d1019', '#e6c27a', '#ffe3a8', '#f7ebe6'
      );
      const bBoard = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 2.0), new THREE.MeshBasicMaterial({ map: bBoardTex }));
      bBoard.position.set(0, 2.8, -d / 2 + 0.18);
      group.add(bBoard);

      const shopkeeper = buildShopkeeper(THREE, { shirt: 0xffffff, apron: 0x22161c, hair: 0x1c1716, skin: 0xebbc98 });
      shopkeeper.position.set(0, 0, -4.05);
      group.add(shopkeeper);

      const rt1 = buildCozyTable(THREE, -3.0, 0.8, 0xf7efe6, 0x8a293f, true, false);
      const rt2 = buildCozyTable(THREE, 3.0, 0.8, 0xf7efe6, 0x8a293f, true, false);
      group.add(rt1.group, rt2.group);
      addCollider(colliders, -3.0, 0.8, 1.9, 1.5);
      addCollider(colliders, 3.0, 0.8, 1.9, 1.5);

      group.add(buildHangingLamp(THREE, -3.0, 0.8, h, 0xd8a855, 0xffdf99));
      group.add(buildHangingLamp(THREE, 3.0, 0.8, h, 0xd8a855, 0xffdf99));

      const pLight1 = new THREE.PointLight(0xffb866, 1.4, 15);
      pLight1.position.set(0, 3.8, -1.2);
      const pLight2 = new THREE.PointLight(0xff9b73, 0.9, 12);
      pLight2.position.set(-3.0, 1.6, 0.8);
      const pLight3 = new THREE.PointLight(0xff9b73, 0.9, 12);
      pLight3.position.set(3.0, 1.6, 0.8);
      group.add(pLight1, pLight2, pLight3);

      interiors.restaurant = {
        id: 'restaurant',
        name: 'Paris Restaurant — Interior',
        group,
        exitMat,
        colliders,
        bounds: { minX: -5.2, maxX: 5.2, minZ: -1.9, maxZ: 4.1 },
        camClamp: { minX: -5.3, maxX: 5.3, minZ: -4.2, maxZ: 4.4 },
        spawnMadiha: new THREE.Vector3(-0.4, 0, 2.8),
        spawnArif: new THREE.Vector3(0.9, 0, 2.8),
        exitSpawn: new THREE.Vector3(11.2, 0, 12.0),
        exitYaw: -Math.PI / 2,
        bgColor: 0x1d0d13,
        fogNear: 12, fogFar: 28,
        shopkeeper,
        flames: [rt1.flame, rt2.flame].filter(Boolean),
        stations: [
          {
            id: 'bistro_host',
            label: "Speak to Restaurant Host",
            x: 0, z: -1.75,
            speaker: "Restaurant Host",
            message: 'Good evening! A candlelit table for two is ready whenever you wish to sit down together.',
            arifLine: "Arif grins: \"Pick whichever candlelit table feels best, Madiha.\""
          },
          {
            id: 'bistro_seat_1',
            label: 'Sit at Candlelit Table (West)',
            x: -3.0, z: 1.9,
            isSeat: true,
            madihaSeat: { x: -4.06, z: 0.8, ry: Math.PI / 2 },
            arifSeat: { x: -1.94, z: 0.8, ry: -Math.PI / 2 },
            standPos: { mx: -3.0, mz: 2.0, ax: -1.8, az: 2.0 },
            message: 'Soft candlelight flickers between you and Arif at Paris Restaurant.'
          },
          {
            id: 'bistro_seat_2',
            label: 'Sit at Candlelit Table (East)',
            x: 3.0, z: 1.9,
            isSeat: true,
            madihaSeat: { x: 1.94, z: 0.8, ry: Math.PI / 2 },
            arifSeat: { x: 4.06, z: 0.8, ry: -Math.PI / 2 },
            standPos: { mx: 3.0, mz: 2.0, ax: 1.8, az: 2.0 },
            message: 'A peaceful evening mood settles over the table as you and Arif sit across from each other.'
          }
        ]
      };
    }

    // 3. SWEET DONUT SHOP (Donut Shop)
    {
      const group = new THREE.Group();
      group.visible = false;
      const colliders = [];
      const w = 12, d = 10, h = 4.4;
      const floorMat = new THREE.MeshStandardMaterial({ map: createCheckerTexture('#fff5f8', '#f5c6d8', 6), roughness: 0.6 });
      const wallMat = new THREE.MeshStandardMaterial({ color: 0xffedf3, roughness: 0.8 });
      const { shell, exitMat } = buildRoomShell(THREE, w, d, h, floorMat, wallMat, 0xffd6e6);
      group.add(shell);

      const baseCounter = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 0.95, 1.35),
        new THREE.MeshStandardMaterial({ color: 0xe673a3, roughness: 0.55 })
      );
      baseCounter.position.set(0, 0.475, -2.5);
      group.add(baseCounter);
      addCollider(colliders, 0, -2.5, 7.0, 1.5);

      const glassCase = new THREE.Mesh(
        new THREE.BoxGeometry(6.6, 0.72, 1.15),
        new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, roughness: 0.1 })
      );
      glassCase.position.set(0, 1.31, -2.5);
      group.add(glassCase);

      const varieties = [
        { x: -2.25, color: 0x4f2c1c, sprinkles: false },
        { x: -0.75, color: 0xe33d5f, sprinkles: false },
        { x: 0.75, color: 0xff9ec7, sprinkles: false },
        { x: 2.25, color: 0xfff0d9, sprinkles: true }
      ];
      varieties.forEach((v) => {
        const tray = new THREE.Mesh(
          new THREE.BoxGeometry(1.2, 0.04, 0.88),
          new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
        );
        tray.position.set(v.x, 0.98, -2.5);
        group.add(tray);

        [-0.3, 0.3].forEach((dx) => {
          [-0.2, 0.2].forEach((dz) => {
            const dn = buildDonutMesh(THREE, v.color, v.sprinkles);
            dn.position.set(v.x + dx, 1.07, -2.5 + dz);
            group.add(dn);
          });
        });
      });

      const dBoardTex = createBoardTexture(
        'SWEET DONUT SHOP',
        ['Chocolate  •  Strawberry', 'Pink-Glazed  •  Sprinkle Donuts', 'Freshly Baked in Paris'],
        '#5c213d', '#ffd1e3', '#ffe8f2', '#fff7fa'
      );
      const dBoard = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.0), new THREE.MeshBasicMaterial({ map: dBoardTex }));
      dBoard.position.set(0, 2.8, -d / 2 + 0.18);
      group.add(dBoard);

      const shopkeeper = buildShopkeeper(THREE, { apron: 0xf075aa, hair: 0x543321, hatColor: 0xffffff });
      shopkeeper.position.set(0, 0, -3.75);
      group.add(shopkeeper);

      const sideBar = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.95, 4.2),
        new THREE.MeshStandardMaterial({ color: 0xfff8fa, roughness: 0.5 })
      );
      sideBar.position.set(-5.2, 0.475, 1.0);
      group.add(sideBar);
      addCollider(colliders, -5.2, 1.0, 1.3, 4.4);

      [-0.2, 1.0, 2.2].forEach((sz) => {
        const stool = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.24, 0.62, 12),
          new THREE.MeshStandardMaterial({ color: 0xff9ec7, roughness: 0.6 })
        );
        stool.position.set(-4.15, 0.31, sz);
        group.add(stool);
      });

      const pLight1 = new THREE.PointLight(0xfff0f6, 1.55, 18);
      pLight1.position.set(0, 3.6, -1.2);
      const pLight2 = new THREE.PointLight(0xffd6e6, 0.9, 14);
      pLight2.position.set(2.5, 3.2, 1.5);
      group.add(pLight1, pLight2);

      interiors.donut = {
        id: 'donut',
        name: 'Sweet Donut Shop — Interior',
        group,
        exitMat,
        colliders,
        bounds: { minX: -4.2, maxX: 5.2, minZ: -1.35, maxZ: 4.1 },
        camClamp: { minX: -5.3, maxX: 5.3, minZ: -4.2, maxZ: 4.4 },
        spawnMadiha: new THREE.Vector3(-0.4, 0, 2.8),
        spawnArif: new THREE.Vector3(0.9, 0, 2.8),
        exitSpawn: new THREE.Vector3(-11.2, 0, -4.0),
        exitYaw: Math.PI / 2,
        bgColor: 0x361e2b,
        fogNear: 12, fogFar: 28,
        shopkeeper,
        flames: [],
        stations: [
          {
            id: 'donut_case',
            label: 'Browse Donut Display',
            x: 0, z: -1.1,
            speaker: 'Baker',
            message: 'Fresh out of the oven: Chocolate, Strawberry, Pink-Glazed, and Sprinkle donuts are all lined up in the glass case!',
            arifLine: "Arif beams: \"Look at all these donuts. Choose your favourite!\""
          }
        ]
      };
    }

    // 4. STATIONERY & GIFTS (Stationery Shop)
    {
      const group = new THREE.Group();
      group.visible = false;
      const colliders = [];
      const w = 12, d = 10, h = 4.4;
      const floorMat = new THREE.MeshStandardMaterial({ color: 0x9e714c, roughness: 0.72 });
      const wallMat = new THREE.MeshStandardMaterial({ color: 0x263857, roughness: 0.85 });
      const { shell, exitMat } = buildRoomShell(THREE, w, d, h, floorMat, wallMat, 0x1a263b);
      group.add(shell);

      const counter = new THREE.Mesh(
        new THREE.BoxGeometry(5.0, 1.02, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x6b442a, roughness: 0.6 })
      );
      counter.position.set(0, 0.51, -2.9);
      group.add(counter);
      addCollider(colliders, 0, -2.9, 5.2, 1.3);

      const sBoardTex = createBoardTexture(
        'STATIONERY & GIFTS',
        ['Notebooks  •  Journals  •  Pens', 'Pencils  •  Stickers', 'Handcrafted Greeting Cards'],
        '#19263d', '#e8cb88', '#ffebbc', '#edf2fa'
      );
      const sBoard = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.0), new THREE.MeshBasicMaterial({ map: sBoardTex }));
      sBoard.position.set(0, 2.8, -d / 2 + 0.18);
      group.add(sBoard);

      const shopkeeper = buildShopkeeper(THREE, { apron: 0x273f66, hair: 0x2b1d14, skin: 0xf1c7a5 });
      shopkeeper.position.set(0, 0, -3.9);
      group.add(shopkeeper);

      const tableL = new THREE.Mesh(
        new THREE.BoxGeometry(2.3, 0.86, 1.45),
        new THREE.MeshStandardMaterial({ color: 0x7c5032, roughness: 0.65 })
      );
      tableL.position.set(-3.2, 0.43, 0.4);
      group.add(tableL);
      addCollider(colliders, -3.2, 0.4, 2.5, 1.65);

      const nbColors = [0xff8fb8, 0x7ea6e0, 0x82c99d, 0xf2cb77];
      nbColors.forEach((col, i) => {
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 0.08 + (i % 2) * 0.06, 0.56),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })
        );
        book.position.set(-3.95 + i * 0.5, 0.91, 0.15);
        book.rotation.y = (i % 2 === 0 ? 0.08 : -0.1);
        group.add(book);
      });
      const stickerSheet = new THREE.Mesh(
        new THREE.BoxGeometry(0.58, 0.03, 0.42),
        new THREE.MeshStandardMaterial({ color: 0xfff7fa, roughness: 0.4 })
      );
      stickerSheet.position.set(-3.2, 0.89, 0.72);
      group.add(stickerSheet);

      const tableR = new THREE.Mesh(
        new THREE.BoxGeometry(2.3, 0.86, 1.45),
        new THREE.MeshStandardMaterial({ color: 0x7c5032, roughness: 0.65 })
      );
      tableR.position.set(3.2, 0.43, 0.4);
      group.add(tableR);
      addCollider(colliders, 3.2, 0.4, 2.5, 1.65);

      const cupPen = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.14, 0.28, 10),
        new THREE.MeshStandardMaterial({ color: 0xc99c4d, metalness: 0.55 })
      );
      cupPen.position.set(2.65, 1.0, 0.25);
      group.add(cupPen);
      for (let i = 0; i < 4; i++) {
        const pen = new THREE.Mesh(
          new THREE.CylinderGeometry(0.02, 0.02, 0.36, 6),
          new THREE.MeshStandardMaterial({ color: i < 2 ? 0x243b6b : 0xffd54f })
        );
        pen.position.set(2.62 + (i % 2) * 0.07, 1.15, 0.22 + Math.floor(i / 2) * 0.07);
        pen.rotation.z = (i - 1.5) * 0.14;
        group.add(pen);
      }

      const rack = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.65, 0.22),
        new THREE.MeshStandardMaterial({ color: 0x4f3220 })
      );
      rack.position.set(3.65, 1.16, 0.35);
      group.add(rack);
      [0xffd6e6, 0xf7e6be, 0xcee5f5].forEach((cc, i) => {
        const card = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.32, 0.04),
          new THREE.MeshStandardMaterial({ color: cc })
        );
        card.position.set(3.38 + i * 0.27, 1.16, 0.48);
        card.rotation.x = -0.18;
        group.add(card);
      });

      group.add(buildHangingLamp(THREE, -3.2, 0.4, h, 0xc99c4d, 0xfff0c2));
      group.add(buildHangingLamp(THREE, 3.2, 0.4, h, 0xc99c4d, 0xfff0c2));

      const pLight1 = new THREE.PointLight(0xffe7b8, 1.45, 16);
      pLight1.position.set(0, 3.6, -1.0);
      const pLight2 = new THREE.PointLight(0xffdfb0, 0.85, 14);
      pLight2.position.set(0, 3.2, 2.2);
      group.add(pLight1, pLight2);

      interiors.stationery = {
        id: 'stationery',
        name: 'Stationery & Gifts — Interior',
        group,
        exitMat,
        colliders,
        bounds: { minX: -5.2, maxX: 5.2, minZ: -1.8, maxZ: 4.1 },
        camClamp: { minX: -5.3, maxX: 5.3, minZ: -4.2, maxZ: 4.4 },
        spawnMadiha: new THREE.Vector3(-0.4, 0, 2.8),
        spawnArif: new THREE.Vector3(0.9, 0, 2.8),
        exitSpawn: new THREE.Vector3(-11.2, 0, -20.0),
        exitYaw: Math.PI / 2,
        bgColor: 0x162033,
        fogNear: 12, fogFar: 28,
        shopkeeper,
        flames: [],
        stations: [
          {
            id: 'stationery_left',
            label: 'Inspect Notebooks, Journals & Stickers',
            x: -3.2, z: 1.75,
            speaker: 'Arif',
            message: 'Look at those pastel notebooks, clothbound journals, and sticker sheets — take your time checking them out.',
            arifLine: "Take your time. Choose something you really like."
          },
          {
            id: 'stationery_right',
            label: 'Inspect Pens, Pencils & Cards',
            x: 3.2, z: 1.75,
            speaker: 'Arif',
            message: 'Brass cups of pens and pencils, plus a neat rack of greeting cards right beside them.',
            arifLine: "I'll get one for you — a little memory from today."
          },
          {
            id: 'stationery_counter',
            label: 'Talk to Shopkeeper',
            x: 0, z: -1.65,
            speaker: 'Shopkeeper',
            message: 'Welcome to Stationery & Gifts! Everything on both display tables is handcrafted in Paris.',
            arifLine: 'Arif nods politely beside you.'
          }
        ]
      };
    }

    // 5. PHOTO BOOTH STUDIO (Photo Booth Alcove)
    {
      const group = new THREE.Group();
      group.visible = false;
      const colliders = [];
      const w = 8, d = 7, h = 3.8;
      const floorMat = new THREE.MeshStandardMaterial({ color: 0x3b3545, roughness: 0.78 });
      const wallMat = new THREE.MeshStandardMaterial({ color: 0xdff0ed, roughness: 0.75 });
      const { shell, exitMat } = buildRoomShell(THREE, w, d, h, floorMat, wallMat, 0x263838);
      group.add(shell);

      const backdrop = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 2.9, 0.16),
        new THREE.MeshStandardMaterial({ color: 0xb83b5e, roughness: 0.9 })
      );
      backdrop.position.set(0, 1.45, -d / 2 + 0.25);
      group.add(backdrop);

      const bench = new THREE.Mesh(
        new THREE.BoxGeometry(2.3, 0.48, 0.72),
        new THREE.MeshStandardMaterial({ color: 0xffa6c4, roughness: 0.7 })
      );
      bench.position.set(0, 0.24, -2.45);
      group.add(bench);
      addCollider(colliders, 0, -2.45, 2.4, 0.9);

      const camPole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.18, 1.45, 8),
        new THREE.MeshStandardMaterial({ color: 0x23252d })
      );
      camPole.position.set(0, 0.725, -0.3);
      const camBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.42, 0.35),
        new THREE.MeshStandardMaterial({ color: 0x2e3340, metalness: 0.3 })
      );
      camBox.position.set(0, 1.55, -0.3);
      const ringLight = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.04, 10, 24),
        new THREE.MeshBasicMaterial({ color: 0xfff8fa })
      );
      ringLight.position.set(0, 1.55, -0.5);
      group.add(camPole, camBox, ringLight);
      addCollider(colliders, 0, -0.3, 0.8, 0.8);

      const pLight1 = new THREE.PointLight(0xfff4f8, 1.65, 14);
      pLight1.position.set(0, 2.9, -1.2);
      group.add(pLight1);

      interiors.photobooth = {
        id: 'photobooth',
        name: 'Photo Booth Studio — Photo Booth',
        group,
        exitMat,
        colliders,
        bounds: { minX: -3.2, maxX: 3.2, minZ: -2.0, maxZ: 2.7 },
        camClamp: { minX: -3.4, maxX: 3.4, minZ: -2.9, maxZ: 2.9 },
        spawnMadiha: new THREE.Vector3(-0.9, 0, 1.6),
        spawnArif: new THREE.Vector3(0.9, 0, 1.6),
        exitSpawn: new THREE.Vector3(10.0, 0, -1.6),
        exitYaw: -Math.PI / 2,
        bgColor: 0x162424,
        fogNear: 10, fogFar: 24,
        shopkeeper: null,
        flames: [],
        stations: [
          {
            id: 'photo_seat',
            label: 'Sit on Photo Bench',
            x: 0, z: -1.45,
            isSeat: true,
            madihaSeat: { x: -0.45, z: -2.35, ry: 0 },
            arifSeat: { x: 0.45, z: -2.35, ry: 0 },
            standPos: { mx: -1.2, mz: -1.1, ax: 1.2, az: -1.1 },
            message: 'Arif smiles beside you under the ring light!'
          }
        ]
      };
    }

    return interiors;
  }

  function updateDoorMarkers(markers, elapsed) {
    markers.forEach((m, i) => {
      const s = 1 + Math.sin(elapsed * 3.2 + i) * 0.08;
      m.ring.scale.setScalar(s);
      m.sprite.position.y = m.baseY + Math.sin(elapsed * 2.2 + i) * 0.08;
    });
  }

  function updateInterior(interior, dt, elapsed, madihaPos) {
    const s = 1 + Math.sin(elapsed * 3.4) * 0.07;
    interior.exitMat.scale.setScalar(s);

    interior.flames.forEach((f, idx) => {
      const flick = 0.9 + Math.sin(elapsed * 11 + idx * 3.1) * 0.14;
      f.scale.set(0.7 * flick, 1.5 * flick, 0.7 * flick);
    });

    if (interior.shopkeeper) {
      const sk = interior.shopkeeper;
      const dx = madihaPos.x - sk.position.x;
      const dz = madihaPos.z - sk.position.z;
      const targetAngle = Math.atan2(dx, dz);
      let diff = targetAngle - sk.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      sk.rotation.y += diff * Math.min(1, dt * 4);

      const u = sk.userData;
      u.waveTime += dt * 2.4;
      const dist = Math.hypot(dx, dz);
      if (dist < 3.4) {
        u.rightArm.rotation.z = -0.35 + Math.sin(u.waveTime * 2.5) * 0.28;
        u.rightArm.rotation.x = -0.65;
      } else {
        u.rightArm.rotation.z *= 0.88;
        u.rightArm.rotation.x *= 0.88;
      }
      u.head.position.y = 1.64 + Math.sin(u.waveTime) * 0.012;
    }
  }

  function findNearest(pos, list, maxDist) {
    let best = null;
    let bestD = maxDist;
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      const d = Math.hypot(pos.x - item.x, pos.z - item.z);
      if (d < bestD) {
        bestD = d;
        best = item;
      }
    }
    return best;
  }

  window.ParisInteriors = {
    buildShopDoorMarkers,
    buildInteriors,
    updateDoorMarkers,
    updateInterior,
    findNearest
  };
})();
