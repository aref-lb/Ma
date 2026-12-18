// Ultra Graphics & Atmospheric Realism Upgrade (PBR Reflections, Procedural Bump/Roughness Maps, Atmospheric Sky Dome & Contact Shadows)
(function () {
  function createSoftShadowTex(THREE) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    g.addColorStop(0, 'rgba(18, 12, 26, 0.44)');
    g.addColorStop(0.55, 'rgba(18, 12, 26, 0.18)');
    g.addColorStop(1, 'rgba(18, 12, 26, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function createStoneNormalBumpTex(THREE) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const w = 10 + Math.random() * 26;
      const h = 6 + Math.random() * 14;
      const v = 105 + Math.floor(Math.random() * 48);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, w, h);
    }
    // Fine ashlar mortar lines for Haussmann limestone depth
    ctx.strokeStyle = '#4f4f4f';
    ctx.lineWidth = 2;
    for (let y = 0; y < 256; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }

  function createCobbleBumpTex(THREE) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#383838';
    ctx.fillRect(0, 0, 256, 256);
    const rows = 8, cols = 8;
    const w = 256 / cols, h = 256 / rows;
    for (let r = 0; r < rows; r++) {
      for (let cIdx = 0; cIdx < cols; cIdx++) {
        const off = (r % 2) * (w * 0.5);
        const v = 175 + ((r * 17 + cIdx * 31) % 60);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect((cIdx * w + off) % 256 + 3, r * h + 3, w - 6, h - 6);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(10, 42);
    return tex;
  }

  function createSkyDome(THREE) {
    const c = document.createElement('canvas');
    c.width = 32; c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, '#4f86c6');
    g.addColorStop(0.45, '#9ec5e8');
    g.addColorStop(0.76, '#f6e4d6');
    g.addColorStop(1.0, '#f0d8c8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 256);
    const tex = new THREE.CanvasTexture(c);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(128, 24, 16),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false, fog: false })
    );
    dome.position.set(0, 0, -10);
    return dome;
  }

  function apply(THREE, { scene, renderer, parisGroup, madiha, arif }) {
    // 1. Filmic Tone Mapping & Accurate sRGB Color Output
    try {
      if (THREE.ACESFilmicToneMapping !== undefined) {
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
      }
      if (THREE.SRGBColorSpace !== undefined) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
      }
    } catch (e) {}

    // 2. Procedural PMREM Environment Reflections (metallic watches, gold, glass, wet cobbles)
    let envRT = null;
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      const top = new THREE.Mesh(
        new THREE.SphereGeometry(10, 12, 8),
        new THREE.MeshBasicMaterial({ color: 0xffe8d2, side: THREE.BackSide })
      );
      const warmLight = new THREE.Mesh(
        new THREE.SphereGeometry(2, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      warmLight.position.set(6, 7, 5);
      const coolFill = new THREE.Mesh(
        new THREE.SphereGeometry(3, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x9fc4f0 })
      );
      coolFill.position.set(-6, 4, -5);
      envScene.add(top, warmLight, coolFill);
      envRT = pmrem.fromScene(envScene, 0.04);
      scene.environment = envRT.texture;
      pmrem.dispose();
    } catch (e) {}

    // 3. Soft Gradient Sky Dome for Daytime Paris
    const skyDome = createSkyDome(THREE);
    parisGroup.add(skyDome);

    // 4. Add Procedural Bump Depth to Paris Limestone & Cobblestone Road
    const stoneBump = createStoneNormalBumpTex(THREE);
    const cobbleBump = createCobbleBumpTex(THREE);
    parisGroup.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mat = obj.material;
      if (mat.isMeshStandardMaterial) {
        if (mat.color && (mat.color.getHex() === 0xe6dccb || mat.color.getHex() === 0xf2eadb)) {
          mat.bumpMap = stoneBump;
          mat.bumpScale = 0.045;
          mat.roughness = 0.78;
          mat.needsUpdate = true;
        } else if (obj.geometry?.type === 'PlaneGeometry' && mat.map && obj.position.y === 0.02) {
          mat.bumpMap = cobbleBump;
          mat.bumpScale = 0.06;
          mat.roughness = 0.62;
          mat.metalness = 0.08;
          mat.needsUpdate = true;
        }
      }
    });

    // 5. Soft Grounded Contact Shadows beneath Madiha & Arif
    const shadowTex = createSoftShadowTex(THREE);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex, transparent: true, depthWrite: false, opacity: 0.78
    });
    const mShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), shadowMat);
    mShadow.rotation.x = -Math.PI / 2;
    mShadow.position.y = 0.032;
    const aShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.02), shadowMat);
    aShadow.rotation.x = -Math.PI / 2;
    aShadow.position.y = 0.032;
    madiha.add(mShadow);
    arif.add(aShadow);

    // 6. Floating Sunlit Golden Dust Motes drifting across Paris Boulevard
    const moteCount = 90;
    const mGeo = new THREE.BufferGeometry();
    const mPos = new Float32Array(moteCount * 3);
    const mSeeds = [];
    for (let i = 0; i < moteCount; i++) {
      mPos[i * 3] = (Math.random() - 0.5) * 24;
      mPos[i * 3 + 1] = 0.5 + Math.random() * 5.2;
      mPos[i * 3 + 2] = (Math.random() - 0.5) * 58 - 4;
      mSeeds.push({ x: mPos[i * 3], y: mPos[i * 3 + 1], z: mPos[i * 3 + 2], p: Math.random() * Math.PI * 2 });
    }
    mGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3));
    const motes = new THREE.Points(
      mGeo,
      new THREE.PointsMaterial({
        color: 0xffeec2, size: 0.14, transparent: true, opacity: 0.52,
        blending: THREE.AdditiveBlending, depthWrite: false
      })
    );
    parisGroup.add(motes);

    function update(elapsed, isNightMode, activeInterior) {
      skyDome.visible = !isNightMode && !activeInterior;
      motes.visible = !activeInterior;
      if (!activeInterior) {
        const attr = motes.geometry.attributes.position;
        for (let i = 0; i < mSeeds.length; i++) {
          const s = mSeeds[i];
          attr.setXYZ(
            i,
            s.x + Math.sin(elapsed * 0.45 + s.p) * 0.35,
            s.y + Math.sin(elapsed * 0.65 + s.p * 1.4) * 0.25,
            s.z + Math.cos(elapsed * 0.38 + s.p) * 0.35
          );
        }
        attr.needsUpdate = true;
      }
      // Subtle grounded shadow fade when jumping/dancing
      mShadow.material.opacity = Math.max(0.28, 0.78 - madiha.position.y * 1.6);
      aShadow.material.opacity = Math.max(0.28, 0.78 - arif.position.y * 1.6);
    }

    return { update };
  }

  window.UltraGraphics = { apply };
})();
