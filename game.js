(function () {
  "use strict";
  document.addEventListener("contextmenu", (e) => e.preventDefault());
  document.addEventListener("selectstart", (e) => e.preventDefault());
  const statusEl = document.getElementById("statusText");
  const timeBadge = document.getElementById("timeBadge");
  const timeBtn = document.getElementById("timeBtn");
  const sleepBtn = document.getElementById("sleepBtn");
  const sleepFade = document.getElementById("sleepFade");
  const camBtn = document.getElementById("camBtn");
  const fsBtn = document.getElementById("fsBtn");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 360);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  document.body.appendChild(renderer.domElement);

  const mat = (c, r, e) => new THREE.MeshStandardMaterial({ color: c, roughness: r ?? 0.9, emissive: e ?? 0, emissiveIntensity: e ? 1 : 0 });
  const box = (w, h, d, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; (p || scene).add(o); return o; };

  const hemi = new THREE.HemisphereLight(0xeef8ff, 0x4f7a3e, 0.95); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.3);
  sun.position.set(55, 85, 40); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  const sb = 70; sun.shadow.camera.left = -sb; sun.shadow.camera.right = sb; sun.shadow.camera.top = sb; sun.shadow.camera.bottom = -sb;
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(340, 340), mat(0x5d9448, 0.95));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(11, 11.4, 0.14, 32), mat(0xc8c1b4));
  plaza.position.y = 0.05; plaza.receiveShadow = true; scene.add(plaza);
  const well = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.7, 0.9, 16), mat(0x7c8087));
  well.position.y = 0.45; well.castShadow = true; scene.add(well);
  const wTop = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 0.12, 16), mat(0x38bdf8, 0.2));
  wTop.position.y = 0.88; scene.add(wTop);
  box(0.32, 3.6, 0.32, mat(0x5a3d28), 0, 2, 0);
  const lamps = [];
  const cLamp = box(0.8, 0.8, 0.8, mat(0xffd166, 0.4, 0xffa62b), 0, 4, 0);
  lamps.push(cLamp.material);
  const cLight = new THREE.PointLight(0xffb347, 0.8, 22); cLight.position.set(0, 4.2, 0); scene.add(cLight);

  const roadMat = mat(0xc2aa82, 0.95);
  const ring = new THREE.Mesh(new THREE.RingGeometry(20, 25, 64), roadMat);
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; ring.receiveShadow = true; scene.add(ring);

  const river = new THREE.Mesh(new THREE.PlaneGeometry(16, 280), new THREE.MeshStandardMaterial({ color: 0x2a9df4, roughness: 0.25, transparent: true, opacity: 0.88 }));
  river.rotation.x = -Math.PI / 2; river.position.set(58, 0.06, 0); scene.add(river);
  const bankMat = mat(0xb99d6e, 1);
  box(2.2, 0.12, 280, bankMat, 49.4, 0.04, 0); box(2.2, 0.12, 280, bankMat, 66.6, 0.04, 0);
  const wood = mat(0x7c5333);
  box(21, 0.4, 6, wood, 58, 0.45, 0);
  [-2.8, 2.8].forEach((rz) => { box(21, 0.22, 0.22, wood, 58, 1.55, rz); for (let px = 49; px <= 67; px += 4.5) box(0.28, 1.2, 0.28, wood, px, 1, rz); });

  const roofs = [0x8b3a2e, 0x365b6d, 0x6b4c35, 0x4f6d4a, 0x7a4255, 0x3d4f6e];
  const houses = [];
  function addHouse(x, z, ang, rc, i) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ang;
    const wallMat = mat(0xf1e7d5, 0.85), tm = mat(0x5c3d2e), roofMat = mat(rc, 0.78);
    box(8.4, 0.16, 7.4, mat(0x9b6b43), 0, 0.08, 0, g);
    box(8.4, 3.8, 0.35, wallMat, 0, 1.9, -3.52, g);
    box(0.35, 3.8, 7.4, wallMat, -4.02, 1.9, 0, g);
    box(0.35, 3.8, 7.4, wallMat, 4.02, 1.9, 0, g);
    box(3, 3.8, 0.35, wallMat, -2.7, 1.9, 3.52, g);
    box(3, 3.8, 0.35, wallMat, 2.7, 1.9, 3.52, g);
    box(2.4, 1.1, 0.35, wallMat, 0, 3.25, 3.52, g);
    box(2.65, 0.2, 0.45, tm, 0, 2.7, 3.52, g);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(6.9, 2.8, 4), roofMat);
    roof.rotation.y = Math.PI / 4; roof.position.y = 5.1; roof.castShadow = true; g.add(roof);
    // Cozy Room Furniture: Bed, Blanket, Pillow, Rug, Side Table, Stool & Lantern
    box(3.2, 0.05, 2.6, mat(i % 2 ? 0x9f1239 : 0x1e40af), 1.4, 0.18, -0.4, g);
    box(2.2, 0.48, 3.1, mat(0x6b4423), -2.2, 0.4, -1.5, g);
    box(2.0, 0.26, 2.25, mat(i % 2 ? 0xdc2626 : 0x2563eb), -2.2, 0.72, -1.8, g);
    box(1.45, 0.22, 0.62, mat(0xf8fafc), -2.2, 0.72, -0.42, g);
    box(1.2, 0.75, 1.2, mat(0x7c5333), 2.5, 0.54, -2.1, g);
    box(0.7, 0.46, 0.7, mat(0x5c3d2e), 1.35, 0.39, -2.1, g);
    const lm = mat(0xffe08a, 0.3, 0xffa62b); lamps.push(lm);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), lm);
    lamp.position.set(2.5, 1.15, -2.1); g.add(lamp);
    const pl = new THREE.PointLight(0xffb866, 0.9, 13); pl.position.set(0, 2.7, -0.4); g.add(pl);
    scene.add(g);
    const hObj = { name: "House " + (i + 1), x, z, ang, g, roof, wallMat, roofMat, pl };
    houses.push(hObj);
    return hObj;
  }

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, hx = Math.cos(a) * 33, hz = Math.sin(a) * 33, fc = Math.atan2(-hx, -hz);
    addHouse(hx, hz, fc, roofs[i], i);
    const sp = box(3.2, 0.08, 23, roadMat, Math.cos(a) * 21.5, 0.03, Math.sin(a) * 21.5);
    sp.rotation.y = fc; sp.castShadow = false;
  }

  const trunk = mat(0x5c3e26, 0.95), leaves = [mat(0x2d6a3e), mat(0x3b7f44), mat(0x245633)];
  for (let i = 0; i < 80; i++) {
    const tx = (Math.random() - 0.5) * 190, tz = (Math.random() - 0.5) * 190;
    if (Math.hypot(tx, tz) < 42 || (tx > 46 && tx < 70) || (Math.abs(tz) < 5 && tx > 40)) continue;
    const s = 0.8 + Math.random() * 0.9, g = new THREE.Group(); g.position.set(tx, 0, tz);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * s, 0.42 * s, 2.8 * s, 6), trunk); tr.position.y = 1.4 * s; tr.castShadow = true; g.add(tr);
    const lm = leaves[i % 3];
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.2 * s, 4.2 * s, 6), lm); c1.position.y = 4 * s; c1.castShadow = true; g.add(c1);
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.5 * s, 3.2 * s, 6), lm); c2.position.y = 6 * s; c2.castShadow = true; g.add(c2);
    scene.add(g);
  }

  const player = new THREE.Group(); player.position.set(0, 0, 14);
  box(0.9, 1.2, 0.5, mat(0x1d4ed8, 0.7), 0, 1.4, 0, player);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 10), mat(0xf1c27d, 0.8)); head.position.y = 2.35; player.add(head);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.35, 10), mat(0xd4a373)); hat.position.y = 2.75; player.add(hat);
  const legL = box(0.32, 0.85, 0.32, mat(0x1e293b), -0.22, 0.42, 0, player);
  const legR = box(0.32, 0.85, 0.32, mat(0x1e293b), 0.22, 0.42, 0, player);
  scene.add(player);

  const times = [
    { name: "Day", next: "Sunset", sky: 0x9fd0e8, hemiI: 0.95, sunI: 1.3, sunC: 0xfff1d6, lampI: 0.4, ptI: 0.5 },
    { name: "Sunset", next: "Night", sky: 0xf4a261, hemiI: 0.65, sunI: 0.95, sunC: 0xff8c42, lampI: 1.1, ptI: 1.3 },
    { name: "Night", next: "Day", sky: 0x0f172a, hemiI: 0.28, sunI: 0.22, sunC: 0x93c5fd, lampI: 1.8, ptI: 2.3 }
  ];
  let timeIdx = 0, sleeping = false, currentHouse = null;
  function applyTime(idx) {
    timeIdx = idx % times.length; const t = times[timeIdx];
    scene.background = new THREE.Color(t.sky); scene.fog = new THREE.FogExp2(t.sky, 0.0055);
    hemi.intensity = t.hemiI; sun.intensity = t.sunI; sun.color.setHex(t.sunC);
    lamps.forEach((lm) => (lm.emissiveIntensity = t.lampI));
    cLight.intensity = t.ptI * 1.3; houses.forEach((h) => (h.pl.intensity = t.ptI));
    timeBadge.textContent = t.name; timeBtn.textContent = t.next;
  }
  applyTime(0); timeBtn.onclick = () => applyTime(timeIdx + 1);
  function doSleep() {
    if (sleeping) return; sleeping = true; sleepFade.classList.add("show");
    setTimeout(() => applyTime(0), 550);
    setTimeout(() => { sleepFade.classList.remove("show"); sleeping = false; }, 1250);
  }
  sleepBtn.onclick = doSleep;

  function canStand(x, z) {
    if (Math.hypot(x, z) < 3.0) return false;
    for (let i = 0; i < houses.length; i++) {
      const h = houses[i], dx = x - h.x, dz = z - h.z;
      const ca = Math.cos(h.ang), sa = Math.sin(h.ang);
      const lx = dx * ca - dz * sa, lz = dx * sa + dz * ca;
      if (Math.abs(lx) < 4.5 && Math.abs(lz + 3.52) < 0.72) return false;
      if (Math.abs(lz) < 4.0 && Math.abs(lx + 4.02) < 0.72) return false;
      if (Math.abs(lz) < 4.0 && Math.abs(lx - 4.02) < 0.72) return false;
      if (Math.abs(lz - 3.52) < 0.72 && Math.abs(lx) > 0.92 && Math.abs(lx) < 4.5) return false;
    }
    return true;
  }

  const keys = {}, touch = {};
  let yaw = 0, pitch = 0.25, fp = false, vy = 0, gr = true, wc = 0, drag = false, lx = 0, ly = 0;
  onkeydown = (e) => { keys[e.code] = true; if (e.code === "KeyE" && currentHouse) doSleep(); };
  onkeyup = (e) => (keys[e.code] = false);
  renderer.domElement.onpointerdown = (e) => { drag = true; lx = e.clientX; ly = e.clientY; };
  onpointerup = () => (drag = false);
  onpointermove = (e) => { if (!drag) return; yaw -= (e.clientX - lx) * 0.0055; pitch = Math.max(-0.2, Math.min(0.95, pitch + (e.clientY - ly) * 0.0045)); lx = e.clientX; ly = e.clientY; };
  camBtn.onclick = () => { fp = !fp; player.visible = !fp; camBtn.textContent = fp ? "1st" : "3rd"; };
  fsBtn.onclick = async () => {
    try {
      if (!document.fullscreenElement) { await document.documentElement.requestFullscreen(); if (screen.orientation && screen.orientation.lock) await screen.orientation.lock("landscape"); }
      else { await document.exitFullscreen(); }
    } catch (_) {}
  };
  document.querySelectorAll("[data-dir]").forEach((b) => {
    const k = b.dataset.dir;
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); touch[k] = true; });
    b.addEventListener("pointerup", () => (touch[k] = false));
    b.addEventListener("pointercancel", () => (touch[k] = false));
    b.addEventListener("pointerleave", () => (touch[k] = false));
  });
  document.getElementById("jumpBtn").addEventListener("pointerdown", (e) => { e.preventDefault(); if (gr && !sleeping) { vy = 10.5; gr = false; } });
  onresize = () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); };

  window.WV = { scene, player, houses, lamps, addHouse, box, mat, getYaw: () => yaw, getHouse: () => currentHouse, statusEl };

  let lt = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min((now - lt) / 1000, 0.05); lt = now;
    let mf = (keys.KeyW || keys.ArrowUp || touch.up ? 1 : 0) - (keys.KeyS || keys.ArrowDown || touch.down ? 1 : 0);
    let mr = (keys.KeyD || keys.ArrowRight || touch.right ? 1 : 0) - (keys.KeyA || keys.ArrowLeft || touch.left ? 1 : 0);
    const sp = (keys.ShiftLeft || keys.ShiftRight) ? 14 : 8.5;
    if ((mf || mr) && !sleeping) {
      const l = Math.hypot(mf, mr); mf /= l; mr /= l;
      const dx = (-Math.sin(yaw) * mf + Math.cos(yaw) * mr) * sp * dt;
      const dz = (-Math.cos(yaw) * mf - Math.sin(yaw) * mr) * sp * dt;
      const nx = Math.max(-130, Math.min(130, player.position.x + dx));
      const nz = Math.max(-130, Math.min(130, player.position.z + dz));
      if (canStand(nx, player.position.z)) player.position.x = nx;
      if (canStand(player.position.x, nz)) player.position.z = nz;
      player.rotation.y = Math.atan2(dx, dz);
      wc += dt * 10; legL.rotation.x = Math.sin(wc) * 0.55; legR.rotation.x = -Math.sin(wc) * 0.55;
    } else { legL.rotation.x *= 0.8; legR.rotation.x *= 0.8; }
    if (keys.Space && gr && !sleeping) { vy = 10.5; gr = false; }
    vy -= 24 * dt; player.position.y += vy * dt;
    if (player.position.y <= 0) { player.position.y = 0; vy = 0; gr = true; }
    river.material.opacity = 0.84 + Math.sin(now * 0.002) * 0.05;

    // Room check: hide roof and tighten camera when inside!
    currentHouse = houses.find((h) => {
      const dx = player.position.x - h.x, dz = player.position.z - h.z;
      const ca = Math.cos(h.ang), sa = Math.sin(h.ang);
      return Math.abs(dx * ca - dz * sa) < 3.9 && Math.abs(dx * sa + dz * ca) < 3.4;
    }) || null;
    houses.forEach((h) => (h.roof.visible = h !== currentHouse));

    if (fp) {
      camera.position.set(player.position.x, player.position.y + 2.25, player.position.z);
      camera.lookAt(player.position.x - Math.sin(yaw) * 10, player.position.y + 2.25 - Math.sin(pitch) * 6, player.position.z - Math.cos(yaw) * 10);
    } else if (currentHouse) {
      camera.position.set(player.position.x + Math.sin(yaw) * 5.2, player.position.y + 5.6, player.position.z + Math.cos(yaw) * 5.2);
      camera.lookAt(currentHouse.x, 1.0, currentHouse.z);
    } else {
      camera.position.set(player.position.x + Math.sin(yaw) * 10.5, player.position.y + 3.4 + Math.sin(pitch) * 6, player.position.z + Math.cos(yaw) * 10.5);
      camera.lookAt(player.position.x, player.position.y + 2, player.position.z);
    }
    sleepBtn.classList.toggle("hidden", !currentHouse);
    statusEl.textContent = currentHouse ? "Inside " + currentHouse.name + " · Bed & room view · Tap Sleep!" : "Use Build Bar below to add houses, trees & lamps!";
    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);
})();