(function () {
  "use strict";
  const WV = window.WV;
  if (!WV) return;
  const styles = [
    { name: "Crimson Cottage", wall: 0xf1e7d5, roof: 0x8b3a2e },
    { name: "Stone Villa", wall: 0xd1d5db, roof: 0x334155 },
    { name: "Jade Pavilion", wall: 0xecfdf5, roof: 0x15803d },
    { name: "Timber Cabin", wall: 0xd6b48a, roof: 0x5c3d2e },
    { name: "Royal Manor", wall: 0xeef2ff, roof: 0x1d4ed8 }
  ];
  const undoStack = [];
  let styleIdx = 0;

  function frontSpot(dist) {
    const yaw = WV.getYaw();
    return {
      x: WV.player.position.x - Math.sin(yaw) * dist,
      z: WV.player.position.z - Math.cos(yaw) * dist,
      ang: yaw
    };
  }

  function flash(msg) {
    WV.statusEl.textContent = msg;
  }

  document.getElementById("addHouseBtn").onclick = () => {
    const p = frontSpot(12);
    const st = styles[styleIdx % styles.length];
    const h = WV.addHouse(p.x, p.z, p.ang, st.roof, WV.houses.length);
    h.wallMat.color.setHex(st.wall);
    undoStack.push({ type: "house", obj: h.g, ref: h });
    flash("Built " + h.name + " (" + st.name + ")!");
  };

  document.getElementById("styleBtn").onclick = () => {
    let target = WV.getHouse();
    if (!target) {
      let best = 18;
      WV.houses.forEach((h) => {
        const d = Math.hypot(WV.player.position.x - h.x, WV.player.position.z - h.z);
        if (d < best) { best = d; target = h; }
      });
    }
    if (!target) { flash("Walk near or inside a house first!"); return; }
    styleIdx = (styleIdx + 1) % styles.length;
    const st = styles[styleIdx];
    target.wallMat.color.setHex(st.wall);
    target.roofMat.color.setHex(st.roof);
    flash(target.name + " → " + st.name);
  };

  document.getElementById("addTreeBtn").onclick = () => {
    const p = frontSpot(6);
    const g = new THREE.Group(); g.position.set(p.x, 0, p.z);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 2.8, 6), WV.mat(0x5c3e26, 0.95));
    tr.position.y = 1.4; tr.castShadow = true; g.add(tr);
    const lm = WV.mat(0x2d6a3e);
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.1, 4, 6), lm); c1.position.y = 3.9; c1.castShadow = true; g.add(c1);
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3, 6), lm); c2.position.y = 5.8; c2.castShadow = true; g.add(c2);
    WV.scene.add(g);
    undoStack.push({ type: "prop", obj: g });
    flash("Planted a new tree!");
  };

  document.getElementById("addLampBtn").onclick = () => {
    const p = frontSpot(4.5);
    const g = new THREE.Group(); g.position.set(p.x, 0, p.z);
    WV.box(0.22, 2.8, 0.22, WV.mat(0x475569), 0, 1.4, 0, g);
    const lm = WV.mat(0xffe08a, 0.3, 0xffa62b); WV.lamps.push(lm);
    WV.box(0.55, 0.55, 0.55, lm, 0, 3.0, 0, g);
    const pl = new THREE.PointLight(0xffb866, 1.0, 16); pl.position.set(0, 3.0, 0); g.add(pl);
    WV.scene.add(g);
    undoStack.push({ type: "prop", obj: g });
    flash("Placed a glowing lantern!");
  };

  document.getElementById("undoBtn").onclick = () => {
    const last = undoStack.pop();
    if (!last) { flash("Nothing to undo yet."); return; }
    WV.scene.remove(last.obj);
    if (last.type === "house") {
      const idx = WV.houses.indexOf(last.ref);
      if (idx !== -1) WV.houses.splice(idx, 1);
    }
    flash("Removed last placed item.");
  };
})();