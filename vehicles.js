(function () {
  "use strict";
  const WV = window.WV;
  if (!WV) return;
  const driveBtn = document.getElementById("driveBtn");
  const vehicles = [];
  let active = null;

  function makeWheel(x, y, z, r, p) {
    const w = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, 0.36, 12),
      WV.mat(0x111827, 0.9)
    );
    w.rotation.z = Math.PI / 2;
    w.position.set(x, y, z);
    w.castShadow = true;
    p.add(w);
    return w;
  }

  // Red 3D Car parked on circular ring road
  const carG = new THREE.Group();
  carG.position.set(24, 0, 4);
  WV.box(2.1, 0.75, 4.4, WV.mat(0xdc2626, 0.45), 0, 0.82, 0, carG);
  WV.box(1.85, 0.68, 2.3, WV.mat(0x1e293b, 0.3), 0, 1.48, -0.25, carG);
  const hlMat = WV.mat(0xfef9c3, 0.2, 0xfde047);
  WV.lamps.push(hlMat);
  WV.box(0.42, 0.22, 0.14, hlMat, -0.68, 0.88, 2.22, carG);
  WV.box(0.42, 0.22, 0.14, hlMat, 0.68, 0.88, 2.22, carG);
  const cLight = new THREE.PointLight(0xfef08a, 1.0, 22);
  cLight.position.set(0, 1.0, 3.0);
  carG.add(cLight);
  const carWheels = [
    makeWheel(-1.08, 0.44, 1.35, 0.44, carG),
    makeWheel(1.08, 0.44, 1.35, 0.44, carG),
    makeWheel(-1.08, 0.44, -1.35, 0.44, carG),
    makeWheel(1.08, 0.44, -1.35, 0.44, carG)
  ];
  WV.scene.add(carG);
  vehicles.push({ name: "Car", g: carG, wheels: carWheels, ang: 0, speed: 0, maxSp: 28, turn: 2.1, camD: 9.5, camH: 4.0 });

  // Green 3D Bike parked across circular ring road
  const bikeG = new THREE.Group();
  bikeG.position.set(-24, 0, -4);
  WV.box(0.42, 0.58, 1.9, WV.mat(0x16a34a, 0.45), 0, 0.72, 0, bikeG);
  WV.box(0.95, 0.14, 0.16, WV.mat(0x334155, 0.5), 0, 1.18, 0.65, bikeG);
  WV.box(0.28, 0.24, 0.14, hlMat, 0, 0.92, 0.98, bikeG);
  const bikeWheels = [
    makeWheel(0, 0.36, 0.82, 0.36, bikeG),
    makeWheel(0, 0.36, -0.82, 0.36, bikeG)
  ];
  WV.scene.add(bikeG);
  vehicles.push({ name: "Bike", g: bikeG, wheels: bikeWheels, ang: Math.PI, speed: 0, maxSp: 32, turn: 2.7, camD: 7.5, camH: 3.2 });

  function nearest() {
    let best = null, bd = 5.5;
    vehicles.forEach((v) => {
      const d = Math.hypot(WV.player.position.x - v.g.position.x, WV.player.position.z - v.g.position.z);
      if (d < bd) { bd = d; best = v; }
    });
    return best;
  }

  function toggleDrive() {
    if (active) {
      WV.player.position.set(active.g.position.x + Math.cos(active.ang) * 2.2, 0, active.g.position.z - Math.sin(active.ang) * 2.2);
      WV.player.visible = true;
      active.speed = 0;
      active = null;
      driveBtn.textContent = "Drive";
      WV.statusEl.textContent = "Exited vehicle.";
      return;
    }
    const v = nearest();
    if (!v) return;
    active = v;
    WV.player.visible = false;
    driveBtn.textContent = "Exit";
    WV.statusEl.textContent = "Driving " + v.name + " · Steer with arrows!";
  }

  driveBtn.onclick = toggleDrive;

  WV.setVehicleHook(function (dt) {
    if (!active) {
      const near = nearest();
      driveBtn.classList.toggle("hidden", !near);
      if (near) driveBtn.textContent = "Ride " + near.name;
      return false;
    }
    driveBtn.classList.remove("hidden");
    driveBtn.textContent = "Exit";

    const gas = (WV.keys.KeyW || WV.keys.ArrowUp || WV.touch.up ? 1 : 0) - (WV.keys.KeyS || WV.keys.ArrowDown || WV.touch.down ? 1 : 0);
    const steer = (WV.keys.KeyA || WV.keys.ArrowLeft || WV.touch.left ? 1 : 0) - (WV.keys.KeyD || WV.keys.ArrowRight || WV.touch.right ? 1 : 0);

    if (gas !== 0) {
      active.speed += gas * 24 * dt;
    } else {
      active.speed *= Math.max(0, 1 - 3.2 * dt);
    }
    active.speed = Math.max(-10, Math.min(active.maxSp, active.speed));

    if (Math.abs(active.speed) > 0.25) {
      const dir = active.speed >= 0 ? 1 : -1;
      active.ang += steer * active.turn * dir * dt;
    }

    active.g.position.x = Math.max(-220, Math.min(220, active.g.position.x + Math.sin(active.ang) * active.speed * dt));
    active.g.position.z = Math.max(-220, Math.min(220, active.g.position.z + Math.cos(active.ang) * active.speed * dt));
    active.g.rotation.y = active.ang;
    active.wheels.forEach((w) => (w.rotation.x += active.speed * dt * 2.1));

    WV.player.position.copy(active.g.position);
    WV.camera.position.set(
      active.g.position.x - Math.sin(active.ang) * active.camD,
      active.camH,
      active.g.position.z - Math.cos(active.ang) * active.camD
    );
    WV.camera.lookAt(active.g.position.x, 1.3, active.g.position.z);
    WV.statusEl.textContent = "Driving " + active.name + " · " + Math.round(Math.abs(active.speed) * 3.6) + " km/h";
    return true;
  });
})();