// Phase 1 Upgrade: Realistic Taller Adult 3D Rigs for Madiha & Arif
// Full anatomical hierarchy:
//   body -> torsoPivot -> neck/head (scaled realistically so face expressions align cleanly)
//                      -> leftArm/rightArm (shoulder pivot) -> elbow -> hand (heldProp anchor)
//        -> leftLeg/rightLeg (hip pivot) -> knee -> foot/shoe (sole flush at y = 0.000)
(function () {
  function buildShoe(THREE, opts) {
    const { upperColor, soleColor, accentColor, isBoot } = opts;
    const shoe = new THREE.Group();
    const upperMat = new THREE.MeshStandardMaterial({ color: upperColor, roughness: isBoot ? 0.38 : 0.56, metalness: isBoot ? 0.1 : 0.02 });
    const soleMat = new THREE.MeshStandardMaterial({ color: soleColor, roughness: 0.85 });
    const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.55 });

    // Local y=0 is ankle joint; sole touches exact local y = -0.080
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(isBoot ? 0.056 : 0.05, isBoot ? 0.06 : 0.054, isBoot ? 0.09 : 0.052, 12),
      upperMat
    );
    shaft.position.set(0, isBoot ? -0.012 : -0.028, -0.008);
    shoe.add(shaft);

    if (isBoot) {
      const goreMat = new THREE.MeshStandardMaterial({ color: 0x1d1716, roughness: 0.9 });
      [-0.052, 0.052].forEach((gx) => {
        const gore = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.048, 0.042), goreMat);
        gore.position.set(gx, -0.005, -0.008);
        shoe.add(gore);
      });
    }

    // Heel block + sculpted rounded toe box facing +Z
    const heel = new THREE.Mesh(
      new THREE.BoxGeometry(isBoot ? 0.096 : 0.088, 0.024, 0.072),
      soleMat
    );
    heel.position.set(0, -0.068, -0.036);
    shoe.add(heel);

    const vamp = new THREE.Mesh(
      new THREE.SphereGeometry(isBoot ? 0.058 : 0.054, 12, 10),
      upperMat
    );
    vamp.scale.set(0.95, 0.62, 1.85);
    vamp.position.set(0, -0.044, 0.052);
    shoe.add(vamp);

    if (!isBoot) {
      // Dainty strap & blush accent on Madiha's Paris flats/sneakers
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.014, 0.022), accentMat);
      strap.position.set(0, -0.022, 0.046);
      const heelTab = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.02, 0.026), accentMat);
      heelTab.position.set(0, -0.025, -0.056);
      shoe.add(strap, heelTab);
    } else {
      const welt = new THREE.Mesh(new THREE.BoxGeometry(0.106, 0.012, 0.215), accentMat);
      welt.position.set(0, -0.06, 0.032);
      shoe.add(welt);
    }

    // Flat sole bottom strictly at y = -0.080
    const sole = new THREE.Mesh(
      new THREE.BoxGeometry(isBoot ? 0.112 : 0.102, 0.018, isBoot ? 0.23 : 0.215),
      soleMat
    );
    sole.position.set(0, -0.071, 0.035);
    shoe.add(sole);

    return shoe;
  }

  function buildArticulatedLeg(THREE, side, opts) {
    const { pantsColor, cuffColor, skinColor, isFemale } = opts;
    const x = side === 'left' ? (isFemale ? -0.10 : -0.112) : (isFemale ? 0.10 : 0.112);

    // Hip pivot at y = 0.880
    const hip = new THREE.Group();
    hip.position.set(x, 0.88, 0);

    const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.8 });
    const cuffMat = new THREE.MeshStandardMaterial({ color: cuffColor, roughness: 0.86 });
    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.7 });

    // Rounded hip cap so thigh blends seamlessly when swinging forward/backward
    const hipCap = new THREE.Mesh(
      new THREE.SphereGeometry(isFemale ? 0.094 : 0.098, 12, 10),
      pantsMat
    );
    hipCap.scale.set(0.95, 0.9, 1.0);
    hip.add(hipCap);

    // Thigh (y: 0 -> -0.41)
    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(isFemale ? 0.088 : 0.094, isFemale ? 0.066 : 0.072, 0.41, 14),
      pantsMat
    );
    thigh.position.y = -0.205;
    thigh.castShadow = true;
    hip.add(thigh);

    // Knee pivot at y = -0.41
    const knee = new THREE.Group();
    knee.position.set(0, -0.41, 0);
    hip.add(knee);

    const kneeCap = new THREE.Mesh(
      new THREE.SphereGeometry(isFemale ? 0.064 : 0.07, 10, 8),
      pantsMat
    );
    knee.add(kneeCap);

    // Shin / calf (y: 0 -> -0.39)
    const calf = new THREE.Mesh(
      new THREE.CylinderGeometry(isFemale ? 0.065 : 0.07, isFemale ? 0.052 : 0.058, isFemale ? 0.345 : 0.365, 14),
      pantsMat
    );
    calf.position.y = isFemale ? -0.175 : -0.182;
    calf.castShadow = true;
    knee.add(calf);

    // Tailored trouser / jean cuff
    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(isFemale ? 0.058 : 0.064, isFemale ? 0.056 : 0.062, isFemale ? 0.042 : 0.036, 12),
      cuffMat
    );
    cuff.position.y = isFemale ? -0.335 : -0.355;
    knee.add(cuff);

    // Subtle ankle peek for Madiha's cropped Paris jeans
    if (isFemale) {
      const ankle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.038, 0.046, 10),
        skinMat
      );
      ankle.position.y = -0.37;
      knee.add(ankle);
    }

    // Ankle/Foot pivot at y = -0.39 (sole at -0.08 -> total 0.88 - 0.41 - 0.39 - 0.08 = 0.000!)
    const foot = new THREE.Group();
    foot.position.set(0, -0.39, 0);
    foot.add(
      buildShoe(
        THREE,
        isFemale
          ? { upperColor: 0xf7eef2, soleColor: 0x6f5148, accentColor: 0xe889af, isBoot: false }
          : { upperColor: 0x4b3123, soleColor: 0x1b1513, accentColor: 0x332018, isBoot: true }
      )
    );
    knee.add(foot);

    return { hip, knee, foot };
  }

  function buildSculptedHand(THREE, skinMat, side) {
    const hand = new THREE.Group();
    const sign = side === 'left' ? -1 : 1;

    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.038, 10), skinMat);
    wrist.position.y = -0.012;
    hand.add(wrist);

    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), skinMat);
    palm.scale.set(0.76, 1.05, 1.06);
    palm.position.set(0, -0.052, 0.006);
    hand.add(palm);

    // Subtle gently curved fingers block
    const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.056, 0.026), skinMat);
    fingers.position.set(0, -0.095, 0.012);
    fingers.rotation.x = 0.16;
    hand.add(fingers);

    const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), skinMat);
    thumb.scale.set(0.85, 1.5, 0.9);
    thumb.position.set(sign * -0.026, -0.055, 0.032);
    thumb.rotation.set(0.28, 0, sign * 0.42);
    hand.add(thumb);

    return hand;
  }

  function buildArticulatedArm(THREE, side, opts) {
    const { sleeveColor, cuffColor, skinColor, isFemale } = opts;
    const sign = side === 'left' ? -1 : 1;

    // Shoulder pivot relative to torsoPivot (torsoPivot at y = 0.88 -> shoulder world local y = 1.37)
    const shoulder = new THREE.Group();
    shoulder.position.set(sign * (isFemale ? 0.22 : 0.258), 0.49, 0);

    const sleeveMat = new THREE.MeshStandardMaterial({ color: sleeveColor, roughness: 0.66 });
    const cuffMat = new THREE.MeshStandardMaterial({ color: cuffColor, roughness: 0.78 });
    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.7 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd27a, metalness: 0.86, roughness: 0.22 });

    // Rounded deltoid cap at shoulder joint
    const deltoid = new THREE.Mesh(
      new THREE.SphereGeometry(isFemale ? 0.068 : 0.078, 12, 10),
      sleeveMat
    );
    deltoid.scale.set(0.96, 1.04, 1.02);
    shoulder.add(deltoid);

    // Upper arm (y: 0 -> -0.27)
    const upperArm = new THREE.Mesh(
      new THREE.CylinderGeometry(isFemale ? 0.06 : 0.068, isFemale ? 0.05 : 0.057, 0.27, 12),
      sleeveMat
    );
    upperArm.position.y = -0.135;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    // Elbow pivot at y = -0.27
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.27, 0);
    shoulder.add(elbow);

    const elbowJoint = new THREE.Mesh(
      new THREE.SphereGeometry(isFemale ? 0.049 : 0.056, 10, 8),
      sleeveMat
    );
    elbow.add(elbowJoint);

    // Forearm (y: 0 -> -0.245)
    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(isFemale ? 0.05 : 0.056, isFemale ? 0.04 : 0.044, 0.225, 12),
      sleeveMat
    );
    forearm.position.y = -0.115;
    forearm.castShadow = true;
    elbow.add(forearm);

    // Inner knit cuff peeking cleanly below sleeve
    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(isFemale ? 0.044 : 0.046, isFemale ? 0.041 : 0.043, 0.036, 10),
      cuffMat
    );
    cuff.position.y = -0.232;
    elbow.add(cuff);

    // Accessories
    if (isFemale && side === 'right') {
      const bangle = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.006, 6, 14), goldMat);
      bangle.rotation.x = Math.PI / 2;
      bangle.position.y = -0.252;
      elbow.add(bangle);
    }

    if (!isFemale && side === 'left') {
      const strap = new THREE.Mesh(
        new THREE.TorusGeometry(0.043, 0.009, 6, 14),
        new THREE.MeshStandardMaterial({ color: 0x3b261b, roughness: 0.6 })
      );
      strap.rotation.x = Math.PI / 2;
      strap.position.y = -0.252;
      const caseMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.023, 0.023, 0.013, 10),
        new THREE.MeshStandardMaterial({ color: 0xd6dbe2, metalness: 0.85, roughness: 0.2 })
      );
      caseMesh.rotation.z = Math.PI / 2;
      caseMesh.position.set(-0.046, -0.252, 0.008);
      const dial = new THREE.Mesh(
        new THREE.CircleGeometry(0.017, 10),
        new THREE.MeshBasicMaterial({ color: 0xfff8ee })
      );
      dial.rotation.y = -Math.PI / 2;
      dial.position.set(-0.054, -0.252, 0.008);
      elbow.add(strap, caseMesh, dial);
    }

    if (!isFemale) {
      const btnMat = new THREE.MeshStandardMaterial({ color: 0x6b503e, roughness: 0.5 });
      [-0.20, -0.17].forEach((by) => {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 6), btnMat);
        btn.position.set(sign * 0.046, by, -0.016);
        elbow.add(btn);
      });
    }

    // Hand pivot at y = -0.245 (also used directly as heldProp anchor!)
    const hand = buildSculptedHand(THREE, skinMat, side);
    hand.position.set(0, -0.245, 0);
    elbow.add(hand);

    return { shoulder, elbow, hand };
  }

  function buildMadihaHead(THREE, skinColor, hairColor) {
    // Head pivot positioned relative to torsoPivot (0.88 + 0.77 = 1.65 in character space)
    // Scaled realistically (0.61, 0.67, 0.63) so the skull stays radius 0.24 internally for dialogueAndGifts.js face features!
    const head = new THREE.Group();
    head.position.set(0, 0.77, 0);
    head.scale.set(0.61, 0.67, 0.63);

    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.68 });
    const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.5, metalness: 0.08 });
    const hairHiliteMat = new THREE.MeshStandardMaterial({ color: 0x422925, roughness: 0.42, metalness: 0.14 });
    const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xffaecb, roughness: 0.48 });
    const pearlMat = new THREE.MeshStandardMaterial({ color: 0xfff5ec, roughness: 0.25, metalness: 0.15 });

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 20), skinMat);
    skull.castShadow = true;
    head.add(skull);

    // Subtle slender jawline chin curve
    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), skinMat);
    chin.scale.set(0.88, 0.9, 0.76);
    chin.position.set(0, -0.14, 0.068);
    head.add(chin);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), skinMat);
    nose.scale.set(0.8, 1.05, 0.95);
    nose.position.set(0, -0.032, 0.236);
    head.add(nose);

    // Bare sculpted earlobes (intentionally bare until Arif's final earrings gift!)
    [-0.232, 0.232].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), skinMat);
      ear.scale.set(0.45, 0.88, 0.68);
      ear.position.set(ex, -0.015, -0.012);
      head.add(ear);
    });

    // Crown hair dome tilted back cleanly above eyebrows
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.258, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    );
    crown.position.set(0, 0.022, -0.018);
    crown.rotation.x = -0.48;
    head.add(crown);

    const sheen = new THREE.Mesh(
      new THREE.TorusGeometry(0.165, 0.017, 6, 18, Math.PI * 0.9),
      hairHiliteMat
    );
    sheen.position.set(0, 0.165, 0.01);
    sheen.rotation.set(Math.PI / 2 - 0.18, 0, Math.PI * 0.05);
    head.add(sheen);

    // Soft curtain bangs
    const bangL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), hairMat);
    bangL.scale.set(1.18, 0.54, 0.56);
    bangL.position.set(-0.12, 0.138, 0.182);
    bangL.rotation.set(0.2, 0.36, -0.42);

    const bangR = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), hairMat);
    bangR.scale.set(1.18, 0.54, 0.56);
    bangR.position.set(0.12, 0.138, 0.182);
    bangR.rotation.set(0.2, -0.36, 0.42);

    const partPuff = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), hairHiliteMat);
    partPuff.scale.set(1.25, 0.5, 0.55);
    partPuff.position.set(0.025, 0.19, 0.175);
    head.add(bangL, bangR, partPuff);

    // Cheek-framing wavy side locks
    [-1, 1].forEach((sign) => {
      const upperSide = new THREE.Mesh(new THREE.SphereGeometry(0.084, 10, 8), hairMat);
      upperSide.scale.set(0.68, 1.38, 0.92);
      upperSide.position.set(sign * 0.224, 0.015, 0.048);
      upperSide.rotation.z = sign * 0.14;

      const lowerSide = new THREE.Mesh(new THREE.SphereGeometry(0.074, 10, 8), hairMat);
      lowerSide.scale.set(0.65, 1.68, 0.85);
      lowerSide.position.set(sign * 0.23, -0.165, 0.018);
      lowerSide.rotation.set(0.14, 0, sign * -0.1);

      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), hairHiliteMat);
      tip.scale.set(0.8, 1.25, 0.72);
      tip.position.set(sign * 0.215, -0.30, -0.028);
      head.add(upperSide, lowerSide, tip);
    });

    // Rear hair curtain sub-group (for gentle secondary sway while walking!)
    const hairBack = new THREE.Group();
    const rearSkull = new THREE.Mesh(new THREE.SphereGeometry(0.258, 16, 14), hairMat);
    rearSkull.scale.set(1.03, 1.02, 0.86);
    rearSkull.position.set(0, -0.025, -0.088);
    hairBack.add(rearSkull);

    const midDrape = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.28, 0.42, 14), hairMat);
    midDrape.scale.set(1.04, 1, 0.56);
    midDrape.position.set(0, -0.235, -0.158);
    hairBack.add(midDrape);

    const waveSpecs = [
      { x: -0.19, y: -0.38, z: -0.195, r: 0.07, sy: 1.65 },
      { x: -0.095, y: -0.435, z: -0.22, r: 0.076, sy: 1.8 },
      { x: 0.0, y: -0.46, z: -0.23, r: 0.08, sy: 1.9 },
      { x: 0.095, y: -0.435, z: -0.22, r: 0.076, sy: 1.8 },
      { x: 0.19, y: -0.38, z: -0.195, r: 0.07, sy: 1.65 }
    ];
    waveSpecs.forEach((ws, idx) => {
      const lock = new THREE.Mesh(
        new THREE.SphereGeometry(ws.r, 10, 8),
        idx % 2 === 1 ? hairHiliteMat : hairMat
      );
      lock.scale.set(0.95, ws.sy, 0.72);
      lock.position.set(ws.x, ws.y, ws.z);
      lock.rotation.x = 0.14;
      hairBack.add(lock);
    });

    // Satin blush-pink hair bow perched at rear crown
    const bow = new THREE.Group();
    bow.position.set(0, 0.115, -0.238);
    bow.rotation.x = -0.2;
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), ribbonMat);
    const loopL = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), ribbonMat);
    loopL.scale.set(1.38, 0.68, 0.42);
    loopL.position.set(-0.072, 0.014, -0.01);
    loopL.rotation.z = 0.25;
    const loopR = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), ribbonMat);
    loopR.scale.set(1.38, 0.68, 0.42);
    loopR.position.set(0.072, 0.014, -0.01);
    loopR.rotation.z = -0.25;
    const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.17, 0.014), ribbonMat);
    tailL.position.set(-0.042, -0.092, -0.012);
    tailL.rotation.z = -0.28;
    const tailR = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.17, 0.014), ribbonMat);
    tailR.position.set(0.042, -0.092, -0.012);
    tailR.rotation.z = 0.28;
    bow.add(knot, loopL, loopR, tailL, tailR);
    hairBack.add(bow);

    head.add(hairBack);

    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), pearlMat);
    pin.position.set(-0.198, 0.118, 0.12);
    const pin2 = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), ribbonMat);
    pin2.position.set(-0.212, 0.104, 0.098);
    head.add(pin, pin2);

    return { head, hairBack };
  }

  function buildArifHead(THREE, skinColor, hairColor) {
    const head = new THREE.Group();
    head.position.set(0, 0.77, 0);
    head.scale.set(0.62, 0.68, 0.64);

    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.72 });
    const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.56, metalness: 0.08 });
    const hairHiliteMat = new THREE.MeshStandardMaterial({ color: 0x2e221e, roughness: 0.46, metalness: 0.1 });
    const stubbleMat = new THREE.MeshStandardMaterial({ color: 0x5c463b, roughness: 0.95, transparent: true, opacity: 0.28 });

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 20), skinMat);
    skull.castShadow = true;
    head.add(skull);

    // Stronger sculpted masculine jawline & chin contour with ultra-subtle clean stubble shading
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.13, 0.18), skinMat);
    jaw.position.set(0, -0.14, 0.068);
    jaw.rotation.x = 0.08;
    const jawShade = new THREE.Mesh(new THREE.BoxGeometry(0.224, 0.09, 0.184), stubbleMat);
    jawShade.position.set(0, -0.16, 0.07);
    head.add(jaw, jawShade);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), skinMat);
    nose.scale.set(0.84, 1.12, 1.05);
    nose.position.set(0, -0.032, 0.238);
    head.add(nose);

    [-0.234, 0.234].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.046, 8, 8), skinMat);
      ear.scale.set(0.45, 0.88, 0.7);
      ear.position.set(ex, -0.015, -0.012);
      head.add(ear);
    });

    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.256, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    );
    crown.position.set(0, 0.022, -0.02);
    crown.rotation.x = -0.46;
    head.add(crown);

    const rear = new THREE.Mesh(new THREE.SphereGeometry(0.248, 16, 12), hairMat);
    rear.scale.set(1.02, 0.96, 0.85);
    rear.position.set(0, -0.035, -0.078);
    head.add(rear);

    [-0.085, 0, 0.085].forEach((nx, i) => {
      const nape = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), i === 1 ? hairHiliteMat : hairMat);
      nape.scale.set(1.08, 1.15, 0.7);
      nape.position.set(nx, -0.175 - (i === 1 ? 0.015 : 0), -0.17);
      head.add(nape);
    });

    [-1, 1].forEach((sign) => {
      const sideFade = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), hairMat);
      sideFade.scale.set(0.56, 1.18, 1.2);
      sideFade.position.set(sign * 0.222, 0.055, -0.015);
      head.add(sideFade);
    });

    const tufts = [
      { x: -0.11, y: 0.22, z: 0.07, sx: 1.05, sy: 0.74, sz: 1.18, rz: 0.35, rx: -0.25, h: false },
      { x: -0.02, y: 0.26, z: 0.11, sx: 1.18, sy: 0.85, sz: 1.28, rz: -0.2, rx: -0.35, h: true },
      { x: 0.085, y: 0.248, z: 0.10, sx: 1.1, sy: 0.78, sz: 1.2, rz: -0.38, rx: -0.28, h: false },
      { x: 0.155, y: 0.195, z: 0.04, sx: 0.88, sy: 0.72, sz: 1.15, rz: -0.42, rx: -0.12, h: true },
      { x: -0.15, y: 0.19, z: -0.03, sx: 0.92, sy: 0.75, sz: 1.2, rz: 0.28, rx: 0.12, h: false },
      { x: 0.0, y: 0.248, z: -0.08, sx: 1.35, sy: 0.8, sz: 1.35, rz: 0.0, rx: 0.22, h: false },
      { x: 0.10, y: 0.215, z: -0.11, sx: 1.02, sy: 0.72, sz: 1.15, rz: -0.24, rx: 0.26, h: true }
    ];
    tufts.forEach((tf) => {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.082, 10, 8),
        tf.h ? hairHiliteMat : hairMat
      );
      mesh.scale.set(tf.sx, tf.sy, tf.sz);
      mesh.position.set(tf.x, tf.y, tf.z);
      mesh.rotation.set(tf.rx, 0, tf.rz);
      head.add(mesh);
    });

    return { head, hairBack: null };
  }

  function buildMadihaTorso(THREE, opts) {
    // All coords local to torsoPivot (world local y = 0.88)
    const { shirtColor, pantsColor, skinColor } = opts;
    const g = new THREE.Group();

    const knitMat = new THREE.MeshStandardMaterial({ color: 0xfbf3ea, roughness: 0.78 });
    const jacketMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xffd2e4, roughness: 0.6 });
    const jeansMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.82 });
    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.7 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd479, metalness: 0.85, roughness: 0.22 });
    const bagMat = new THREE.MeshStandardMaterial({ color: 0xf9edf2, roughness: 0.48 });

    // Sculpted high-waisted pelvis/hip curve
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.158, 0.188, 0.16, 16), jeansMat);
    pelvis.scale.set(1.08, 1, 0.68);
    pelvis.position.y = 0.03;
    pelvis.castShadow = true;
    g.add(pelvis);

    const belt = new THREE.Mesh(
      new THREE.TorusGeometry(0.168, 0.015, 6, 20),
      new THREE.MeshStandardMaterial({ color: 0x9c6e63, roughness: 0.55 })
    );
    belt.rotation.x = Math.PI / 2;
    belt.scale.set(1.08, 0.7, 1);
    belt.position.y = 0.085;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.034, 0.016), goldMat);
    buckle.position.set(0, 0.085, 0.125);
    g.add(belt, buckle);

    // Slim waist-to-chest cream ribbed turtleneck
    const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.152, 0.23, 14), knitMat);
    waist.scale.set(1.04, 1, 0.66);
    waist.position.y = 0.20;
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.184, 0.166, 0.24, 14), knitMat);
    chest.scale.set(1.04, 1, 0.68);
    chest.position.y = 0.42;
    g.add(waist, chest);

    const turtleneck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.094, 0.11, 12), knitMat);
    turtleneck.position.y = 0.555;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.064, 0.12, 12), skinMat);
    neck.position.y = 0.635;
    g.add(turtleneck, neck);

    // Gold pendant necklace
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.0055, 6, 18), goldMat);
    chain.rotation.set(Math.PI / 2 + 0.24, 0, 0);
    chain.position.set(0, 0.545, 0.016);
    const pendant = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), goldMat);
    pendant.position.set(0, 0.50, 0.10);
    g.add(chain, pendant);

    // Cropped open-front rose-pink bouclé jacket
    const backJacket = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.42, 0.13), jacketMat);
    backJacket.position.set(0, 0.34, -0.058);
    backJacket.castShadow = true;
    g.add(backJacket);

    [-1, 1].forEach((sign) => {
      const flank = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.42, 0.09), jacketMat);
      flank.position.set(sign * 0.132, 0.34, 0.082);
      flank.rotation.y = sign * -0.08;
      flank.castShadow = true;
      g.add(flank);

      [0.21, 0.31, 0.41].forEach((by) => {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), goldMat);
        btn.position.set(sign * 0.072, by, 0.13);
        g.add(btn);
      });
    });

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.026, 8, 18, Math.PI * 1.36), trimMat);
    collar.rotation.set(Math.PI / 2, 0, -Math.PI * 0.18);
    collar.position.set(0, 0.545, -0.018);
    const backTab = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.036, 0.022), trimMat);
    backTab.position.set(0, 0.165, -0.128);
    g.add(collar, backTab);

    // Quilted crossbody purse + fine gold chain strap
    const frontCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.13, 0.545, 0.02),
      new THREE.Vector3(-0.07, 0.37, 0.14),
      new THREE.Vector3(0.07, 0.19, 0.145),
      new THREE.Vector3(0.205, 0.03, 0.035)
    ]);
    const backCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.13, 0.545, -0.02),
      new THREE.Vector3(-0.06, 0.36, -0.135),
      new THREE.Vector3(0.08, 0.19, -0.138),
      new THREE.Vector3(0.205, 0.03, -0.035)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(frontCurve, 14, 0.007, 6, false), goldMat));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(backCurve, 14, 0.007, 6, false), goldMat));

    const purse = new THREE.Group();
    purse.position.set(0.228, -0.005, -0.015);
    purse.rotation.z = 0.06;
    const bagBody = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.135, 0.165), bagMat);
    const bagFlap = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.062, 0.17), trimMat);
    bagFlap.position.set(0.004, 0.034, 0);
    const bagClasp = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), goldMat);
    bagClasp.position.set(0.05, 0.008, 0);
    purse.add(bagBody, bagFlap, bagClasp);
    g.add(purse);

    return { torsoMesh: g, scarfTail: null };
  }

  function buildArifTorso(THREE, opts) {
    const { shirtColor, pantsColor, skinColor } = opts;
    const g = new THREE.Group();

    const coatMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.66 });
    const lapelMat = new THREE.MeshStandardMaterial({ color: 0x202d44, roughness: 0.62 });
    const sweaterMat = new THREE.MeshStandardMaterial({ color: 0xf3ede4, roughness: 0.8 });
    const scarfMat = new THREE.MeshStandardMaterial({ color: 0xc9ad93, roughness: 0.88 });
    const scarfDarkMat = new THREE.MeshStandardMaterial({ color: 0xb19276, roughness: 0.9 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.82 });
    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.72 });
    const beltMat = new THREE.MeshStandardMaterial({ color: 0x3b261c, roughness: 0.55 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd8b56c, metalness: 0.82, roughness: 0.25 });
    const hornBtnMat = new THREE.MeshStandardMaterial({ color: 0x6b503e, roughness: 0.5 });

    // Slim athletic pelvis & belt
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.19, 0.155, 16), pantsMat);
    pelvis.scale.set(1.08, 1, 0.68);
    pelvis.position.y = 0.025;
    pelvis.castShadow = true;
    g.add(pelvis);

    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.194, 0.017, 6, 20), beltMat);
    belt.rotation.x = Math.PI / 2;
    belt.scale.set(1.08, 0.72, 1);
    belt.position.y = 0.075;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.02), goldMat);
    buckle.position.set(0, 0.075, 0.145);
    g.add(belt, buckle);

    // Off-white knit inner sweater with athletic V-taper + neck
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.175, 0.48, 14), sweaterMat);
    inner.scale.set(1.08, 1, 0.68);
    inner.position.y = 0.31;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.074, 0.145, 12), skinMat);
    neck.position.y = 0.61;
    g.add(inner, neck);

    // Tailored navy-slate wool overcoat
    const backCoat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.49, 0.155), coatMat);
    backCoat.position.set(0, 0.31, -0.056);
    backCoat.castShadow = true;
    g.add(backCoat);

    const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.032, 0.02), lapelMat);
    yoke.position.set(0, 0.48, -0.142);
    const backTab = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.04, 0.024), lapelMat);
    backTab.position.set(0, 0.15, -0.144);
    g.add(yoke, backTab);

    [-1, 1].forEach((sign) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.49, 0.1), coatMat);
      panel.position.set(sign * 0.152, 0.31, 0.092);
      panel.castShadow = true;
      g.add(panel);

      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.22, 0.028), lapelMat);
      lapel.position.set(sign * 0.095, 0.44, 0.146);
      lapel.rotation.z = sign * -0.18;
      g.add(lapel);

      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.028, 0.02), lapelMat);
      pocket.position.set(sign * 0.158, 0.16, 0.148);
      g.add(pocket);
    });

    [0.19, 0.29].forEach((by) => {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), hornBtnMat);
      btn.position.set(0.088, by, 0.15);
      g.add(btn);
    });

    // Subtle blush-rose lapel pin echoing Madiha's cardigan
    const pin = new THREE.Mesh(
      new THREE.SphereGeometry(0.016, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xf7a8c6, roughness: 0.45 })
    );
    pin.position.set(-0.118, 0.435, 0.165);
    g.add(pin);

    // Warm camel-beige knit scarf with animated swinging tails
    const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.044, 10, 22), scarfMat);
    scarfRing.rotation.x = Math.PI / 2;
    scarfRing.scale.set(1.06, 0.96, 1);
    scarfRing.position.set(0, 0.56, -0.004);
    g.add(scarfRing);

    const scarfTail = new THREE.Group();
    scarfTail.position.set(0, 0.535, 0.145);

    const tailLong = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.28, 0.036), scarfMat);
    tailLong.position.set(-0.038, -0.14, 0.01);
    tailLong.rotation.z = -0.06;
    const tailShort = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.19, 0.034), scarfDarkMat);
    tailShort.position.set(0.032, -0.095, 0.018);
    tailShort.rotation.z = 0.09;
    scarfTail.add(tailLong, tailShort);

    [-0.032, -0.01, 0.01, 0.032].forEach((fx) => {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.034, 0.016), scarfDarkMat);
      f.position.set(-0.038 + fx, -0.295, 0.01);
      scarfTail.add(f);
    });
    g.add(scarfTail);

    return { torsoMesh: g, scarfTail };
  }

  function createCharacter(THREE, opts) {
    const { shirtColor, pantsColor, hairColor, skinColor, height = 1 } = opts;
    const isFemale = height < 1.0;

    // Give both characters realistic taller adult proportions & natural height difference
    const visualScale = isFemale ? 0.98 : 1.07;

    const group = new THREE.Group();

    // Inner body group handles smooth vertical bob, hip sway, run lean & subtle breathing without moving collision origin
    const body = new THREE.Group();
    group.add(body);

    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 0.88, 0);
    body.add(torsoPivot);

    const { torsoMesh, scarfTail } = isFemale
      ? buildMadihaTorso(THREE, { shirtColor, pantsColor, skinColor })
      : buildArifTorso(THREE, { shirtColor, pantsColor, skinColor });
    torsoPivot.add(torsoMesh);

    const { head, hairBack } = isFemale
      ? buildMadihaHead(THREE, skinColor, hairColor)
      : buildArifHead(THREE, skinColor, hairColor);
    torsoPivot.add(head);

    // Harmless group proxy so dialogueAndGifts.js doesn't shift our sculpted hair
    const hair = new THREE.Group();
    group.add(hair);

    const legOpts = {
      pantsColor,
      cuffColor: isFemale ? 0x5c7396 : 0x2c3442,
      skinColor,
      isFemale
    };
    const leftLegRig = buildArticulatedLeg(THREE, 'left', legOpts);
    const rightLegRig = buildArticulatedLeg(THREE, 'right', legOpts);
    body.add(leftLegRig.hip, rightLegRig.hip);

    const armOpts = {
      sleeveColor: shirtColor,
      cuffColor: isFemale ? 0xfbf3ea : 0xf3ede4,
      skinColor,
      isFemale
    };
    const leftArmRig = buildArticulatedArm(THREE, 'left', armOpts);
    const rightArmRig = buildArticulatedArm(THREE, 'right', armOpts);
    torsoPivot.add(leftArmRig.shoulder, rightArmRig.shoulder);

    group.scale.setScalar(visualScale);
    group.userData = {
      isArticulated: true,
      body,
      torsoPivot,
      leftLeg: leftLegRig.hip,
      rightLeg: rightLegRig.hip,
      leftKnee: leftLegRig.knee,
      rightKnee: rightLegRig.knee,
      leftFoot: leftLegRig.foot,
      rightFoot: rightLegRig.foot,
      leftArm: leftArmRig.shoulder,
      rightArm: rightArmRig.shoulder,
      leftElbow: leftArmRig.elbow,
      rightElbow: rightArmRig.elbow,
      leftHand: leftArmRig.hand,
      rightHand: rightArmRig.hand,
      head,
      headBaseY: 0.77,
      hair,
      hairBack,
      scarfTail,
      animTime: Math.random() * 6,
      idleTime: Math.random() * 6,
      blinkTimer: 2.2 + Math.random() * 2.5,
      blinking: 0,
      walkBlend: 0,
      pose: 'stand',
      baseHeight: visualScale,
      actionPose: null,
      waveTimer: 0
    };
    return group;
  }

  window.CharacterDesigns = { createCharacter };
})();
