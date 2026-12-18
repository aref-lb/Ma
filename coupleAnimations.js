// Dynamic Affection-Driven Couple Animations (Zero-Lag Procedural Kinematics)
// As Madiha's Affection increases (0% -> 100%), Arif & Madiha automatically unlock closer,
// warmer body language: Hand-Holding while walking, Side-Hug / Arm-in-Arm, Twirl Spin,
// Forehead Touch / Warm Embrace, Blow Kiss, and Heart Gesture!
(function () {
  function injectUI() {
    if (document.getElementById('ca-styles')) return;
    const style = document.createElement('style');
    style.id = 'ca-styles';
    style.textContent = `
      #ca-bar {
        position: fixed; bottom: 138px; right: 20px; z-index: 23;
        display: none; flex-direction: column; gap: 6px; align-items: flex-end;
      }
      #ca-bar.show { display: flex; }
      .ca-btn {
        padding: 8px 13px; border-radius: 999px; cursor: pointer;
        border: 1px solid rgba(255, 204, 226, 0.55);
        background: rgba(30, 16, 44, 0.84); color: #ffeaf3;
        font-family: system-ui, sans-serif; font-size: 0.74rem; font-weight: 600;
        -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
        transition: transform 0.12s ease, background 0.2s ease, border-color 0.2s ease;
        white-space: nowrap;
      }
      .ca-btn:active { transform: scale(0.94); }
      .ca-btn.active {
        background: linear-gradient(135deg, rgba(255, 96, 162, 0.92), rgba(164, 78, 224, 0.92));
        border-color: #ffe3a8; color: #fff;
        box-shadow: 0 0 12px rgba(255, 100, 170, 0.45);
      }
      .ca-tier-pill {
        font-family: system-ui, sans-serif; font-size: 0.64rem; font-weight: 700;
        color: #ffd996; background: rgba(24, 14, 34, 0.78);
        border: 1px solid rgba(255, 214, 152, 0.38); padding: 3px 9px; border-radius: 999px;
      }
      @media (max-width: 560px) {
        #ca-bar { bottom: 136px; right: 12px; gap: 5px; }
        .ca-btn { padding: 6px 11px; font-size: 0.69rem; }
      }
    `;
    document.head.appendChild(style);

    const bar = document.createElement('div');
    bar.id = 'ca-bar';
    bar.innerHTML = `
      <div class="ca-tier-pill" id="ca-tier-label">🤍 Friendly</div>
      <button class="ca-btn" id="ca-hold-btn">🤝 Hold Hands</button>
      <button class="ca-btn" id="ca-hug-btn">🤗 Warm Hug</button>
      <button class="ca-btn" id="ca-twirl-btn">💃 Twirl</button>
      <button class="ca-btn" id="ca-kiss-btn">😘 Blow Kiss</button>
    `;
    document.body.appendChild(bar);
  }

  function init(ctx) {
    const { THREE, madiha, arif } = ctx;
    injectUI();

    const bar = document.getElementById('ca-bar');
    const tierEl = document.getElementById('ca-tier-label');
    const holdBtn = document.getElementById('ca-hold-btn');
    const hugBtn = document.getElementById('ca-hug-btn');
    const twirlBtn = document.getElementById('ca-twirl-btn');
    const kissBtn = document.getElementById('ca-kiss-btn');

    let holdingHands = false;
    let currentGesture = null; // 'hug' | 'twirl' | 'kiss' | null
    let gestureTime = 0;
    let gestureDuration = 0;

    function getAffection() {
      return Math.max(0, Math.min(100, window.AffectionScore || 0));
    }

    function getTierName(aff) {
      if (aff >= 85) return '💍 Soulmates (' + aff + '%)';
      if (aff >= 60) return '💕 Close (' + aff + '%)';
      if (aff >= 30) return '🌸 Sweet (' + aff + '%)';
      return '🤍 Friendly (' + aff + '%)';
    }

    function setFace(char, mood) {
      const f = char.userData.face;
      if (!f) return;
      if (mood === 'happy') {
        f.leftEye.scale.y = 0.42; f.rightEye.scale.y = 0.42;
        f.leftBlush.material.opacity = 0.78; f.rightBlush.material.opacity = 0.78;
        f.mouth.scale.set(1.25, 1.35, 1);
      } else if (mood === 'shy') {
        f.leftEye.scale.y = 0.78; f.rightEye.scale.y = 0.78;
        f.leftBlush.material.opacity = 0.88; f.rightBlush.material.opacity = 0.88;
        f.mouth.scale.set(0.85, 0.9, 1);
      } else {
        f.leftEye.scale.y = 1; f.rightEye.scale.y = 1;
        f.leftBlush.material.opacity = 0.42; f.rightBlush.material.opacity = 0.42;
        f.mouth.scale.set(1, 1, 1);
      }
    }

    function showToast(msg) {
      const el = document.getElementById('s4-toast');
      if (!el) return;
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(showToast._t);
      showToast._t = setTimeout(() => el.classList.remove('show'), 2400);
    }

    function clearGesture() {
      currentGesture = null;
      gestureTime = 0;
      [madiha, arif].forEach((ch) => {
        const u = ch.userData;
        if (u.actionPose === 'ca_gesture') u.actionPose = null;
        if (u.leftElbow) u.leftElbow.rotation.set(-0.08, 0, 0);
        if (u.rightElbow) u.rightElbow.rotation.set(-0.08, 0, 0);
        ch.rotation.z = 0;
        setFace(ch, 'smile');
      });
      hugBtn.classList.remove('active');
      twirlBtn.classList.remove('active');
      kissBtn.classList.remove('active');
    }

    holdBtn.onclick = () => {
      holdingHands = !holdingHands;
      holdBtn.classList.toggle('active', holdingHands);
      holdBtn.textContent = holdingHands ? '🤝 Let Go' : '🤝 Hold Hands';
      showToast(holdingHands ? '🤝 Walking hand-in-hand!' : 'Walking side-by-side');
    };

    hugBtn.onclick = () => {
      if (currentGesture === 'hug') { clearGesture(); return; }
      currentGesture = 'hug';
      gestureTime = 0;
      gestureDuration = 3.2;
      holdingHands = false;
      holdBtn.classList.remove('active');
      holdBtn.textContent = '🤝 Hold Hands';
      hugBtn.classList.add('active');
      twirlBtn.classList.remove('active');
      kissBtn.classList.remove('active');
      madiha.userData.actionPose = 'ca_gesture';
      arif.userData.actionPose = 'ca_gesture';
      setFace(madiha, 'happy');
      setFace(arif, 'happy');
    };

    twirlBtn.onclick = () => {
      currentGesture = 'twirl';
      gestureTime = 0;
      gestureDuration = 1.9;
      twirlBtn.classList.add('active');
      hugBtn.classList.remove('active');
      kissBtn.classList.remove('active');
      madiha.userData.actionPose = 'ca_gesture';
      arif.userData.actionPose = 'ca_gesture';
      setFace(madiha, 'happy');
      setFace(arif, 'happy');
    };

    kissBtn.onclick = () => {
      currentGesture = 'kiss';
      gestureTime = 0;
      gestureDuration = 2.0;
      kissBtn.classList.add('active');
      hugBtn.classList.remove('active');
      twirlBtn.classList.remove('active');
      madiha.userData.actionPose = 'ca_gesture';
      arif.userData.actionPose = 'ca_gesture';
      setFace(madiha, 'shy');
      setFace(arif, 'happy');
    };

    // Returns dynamic companion follow offset scaled by Affection (closer as affection grows!)
    function getFollowOffset(madihaYaw) {
      const aff = getAffection();
      let sideDist = 1.24;
      let backDist = -0.22;
      if (holdingHands) {
        sideDist = 0.68;
        backDist = 0.0;
      } else if (aff >= 85) {
        sideDist = 0.78;
        backDist = -0.04;
      } else if (aff >= 60) {
        sideDist = 0.92;
        backDist = -0.08;
      } else if (aff >= 30) {
        sideDist = 1.08;
        backDist = -0.14;
      }
      return new THREE.Vector3(sideDist, 0, backDist).applyAxisAngle(new THREE.Vector3(0, 1, 0), madihaYaw);
    }

    function update(dt, elapsed, { isVisible, isPlayerMoving, isSeated, anyModalOpen }) {
      bar.classList.toggle('show', Boolean(isVisible && !isSeated && !anyModalOpen));
      if (!isVisible) return;

      const aff = getAffection();
      tierEl.textContent = getTierName(aff);

      // Cancel stationary gestures smoothly if player starts walking
      if (isPlayerMoving && currentGesture) {
        clearGesture();
      }

      // Active Hold-Hands posture when walking OR standing (Madiha's right arm reaches to Arif's left arm!)
      if (holdingHands && !currentGesture && !isSeated && !madiha.userData.actionPose && !arif.userData.actionPose) {
        const k = Math.min(1, dt * 10);
        const mu = madiha.userData;
        const au = arif.userData;
        const sway = isPlayerMoving ? Math.sin(elapsed * 6.0) * 0.14 : Math.sin(elapsed * 1.8) * 0.03;

        mu.rightArm.rotation.x += (-0.36 + sway - mu.rightArm.rotation.x) * k;
        mu.rightArm.rotation.z += (0.28 - mu.rightArm.rotation.z) * k;
        if (mu.rightElbow) mu.rightElbow.rotation.x += (-0.58 - mu.rightElbow.rotation.x) * k;

        au.leftArm.rotation.x += (-0.36 + sway - au.leftArm.rotation.x) * k;
        au.leftArm.rotation.z += (-0.28 - au.leftArm.rotation.z) * k;
        if (au.leftElbow) au.leftElbow.rotation.x += (-0.58 - au.leftElbow.rotation.x) * k;

        // Higher affection -> warmer subtle lean toward each other
        if (aff >= 60) {
          mu.head.rotation.z += (-0.05 - mu.head.rotation.z) * k;
          au.head.rotation.z += (0.05 - au.head.rotation.z) * k;
        }
      }

      // Active couple gestures
      if (!currentGesture) return;
      gestureTime += dt;
      const p = Math.min(1, gestureTime / gestureDuration);
      const k = Math.min(1, dt * 10);
      const mu = madiha.userData;
      const au = arif.userData;

      if (currentGesture === 'hug') {
        // Bring Arif gently face-to-face close to Madiha
        const forward = new THREE.Vector3(Math.sin(madiha.rotation.y), 0, Math.cos(madiha.rotation.y));
        const hugSpot = madiha.position.clone().addScaledVector(forward, 0.56);
        arif.position.lerp(hugSpot, Math.min(1, dt * 6));
        arif.rotation.y = madiha.rotation.y + Math.PI;

        const sway = Math.sin(gestureTime * 2.4) * 0.04;
        [madiha, arif].forEach((ch, idx) => {
          const u = ch.userData;
          u.leftArm.rotation.x += (-1.05 - u.leftArm.rotation.x) * k;
          u.rightArm.rotation.x += (-1.05 - u.rightArm.rotation.x) * k;
          u.leftArm.rotation.z += (0.38 - u.leftArm.rotation.z) * k;
          u.rightArm.rotation.z += (-0.38 - u.rightArm.rotation.z) * k;
          if (u.leftElbow) u.leftElbow.rotation.x += (-1.05 - u.leftElbow.rotation.x) * k;
          if (u.rightElbow) u.rightElbow.rotation.x += (-1.05 - u.rightElbow.rotation.x) * k;
          ch.rotation.z = idx === 0 ? sway : -sway;
          u.head.rotation.x += (0.12 - u.head.rotation.x) * k;
          u.head.rotation.z += ((idx === 0 ? -0.14 : 0.14) - u.head.rotation.z) * k;
        });
      } else if (currentGesture === 'twirl') {
        // Madiha performs a graceful 360-degree spin while Arif smiles & applauds
        madiha.rotation.y += dt * Math.PI * 2.1;
        mu.leftArm.rotation.x += (-1.45 - mu.leftArm.rotation.x) * k;
        mu.rightArm.rotation.x += (-1.45 - mu.rightArm.rotation.x) * k;
        mu.leftArm.rotation.z += (-0.75 - mu.leftArm.rotation.z) * k;
        mu.rightArm.rotation.z += (0.75 - mu.rightArm.rotation.z) * k;
        if (mu.hairBack) mu.hairBack.rotation.x = 0.28;

        const clap = Math.sin(gestureTime * 12) * 0.22;
        au.leftArm.rotation.x += (-0.95 - au.leftArm.rotation.x) * k;
        au.rightArm.rotation.x += (-0.95 - au.rightArm.rotation.x) * k;
        au.leftArm.rotation.z += (0.28 + clap - au.leftArm.rotation.z) * k;
        au.rightArm.rotation.z += (-0.28 - clap - au.rightArm.rotation.z) * k;
      } else if (currentGesture === 'kiss') {
        // Sweet blow-kiss toward Arif with subtle head tilt
        const lookA = Math.atan2(madiha.position.x - arif.position.x, madiha.position.z - arif.position.z);
        arif.rotation.y = lookA;
        const push = Math.sin(p * Math.PI);
        mu.rightArm.rotation.x += (-0.75 - push * 0.85 - mu.rightArm.rotation.x) * k;
        mu.rightArm.rotation.z += (-0.12 - mu.rightArm.rotation.z) * k;
        if (mu.rightElbow) mu.rightElbow.rotation.x += (-1.35 + push * 1.15 - mu.rightElbow.rotation.x) * k;
        mu.head.rotation.x += (-0.08 * push - mu.head.rotation.x) * k;

        // Arif playfully catches it near his chest
        au.rightArm.rotation.x += (-0.65 - au.rightArm.rotation.x) * k;
        if (au.rightElbow) au.rightElbow.rotation.x += (-1.25 - au.rightElbow.rotation.x) * k;
        au.head.rotation.z += (0.09 - au.head.rotation.z) * k;
      }

      if (gestureTime >= gestureDuration) {
        clearGesture();
      }
    }

    return {
      update,
      getFollowOffset,
      isGestureActive: () => Boolean(currentGesture),
      isHoldingHands: () => holdingHands
    };
  }

  window.CoupleAnimations = { init };
})();
