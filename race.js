(() => {
  const canvas = document.getElementById("view");
  const ctx = canvas.getContext("2d");
  const toast = document.getElementById("toast");
  const hudWanted = document.getElementById("wanted");
  const hudSpeed = document.getElementById("speed");
  const hudClock = document.getElementById("clock");
  const hudHeat = document.getElementById("heat");

  const TILE = 56;
  const MAP = 72;
  const WORLD = MAP * TILE;
  const ROAD_EVERY = 6;

  let W = 0, H = 0;
  function resize() {
    W = canvas.width = innerWidth * devicePixelRatio;
    H = canvas.height = innerHeight * devicePixelRatio;
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
  }
  addEventListener("resize", resize);
  resize();

  function isRoad(tx, ty) {
    return tx % ROAD_EVERY === 0 || ty % ROAD_EVERY === 0;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function angDiff(a, b) {
    let d = (b - a + Math.PI) % (Math.PI * 2);
    if (d < 0) d += Math.PI * 2;
    return d - Math.PI;
  }

  const buildings = [];
  const trees = [];
  const houses = [];
  for (let by = 0; by < MAP; by++) {
    for (let bx = 0; bx < MAP; bx++) {
      if (isRoad(bx, by)) continue;
      const x = bx * TILE + 6;
      const y = by * TILE + 6;
      const w = TILE - 12;
      const h = TILE - 12;
      const kind = Math.random();
      if (kind < 0.16) {
        trees.push({ x: x + w * 0.3, y: y + h * 0.4, r: 10 + Math.random() * 8 });
        trees.push({ x: x + w * 0.7, y: y + h * 0.65, r: 8 + Math.random() * 7 });
      } else if (kind < 0.4) {
        houses.push({
          x, y, w: w * 0.78, h: h * 0.7,
          roof: `hsl(${15 + Math.random() * 20},45%,${28 + Math.random() * 10}%)`,
          wall: `hsl(28,20%,${18 + Math.random() * 8}%)`,
        });
      } else {
        buildings.push({
          x, y, w, h,
          c: `hsl(${200 + Math.random() * 40},12%,${12 + Math.random() * 10}%)`,
          windows: 2 + (Math.random() * 3 | 0),
        });
      }
    }
  }

  const people = [];
  for (let i = 0; i < 90; i++) {
    const tx = (Math.random() * MAP) | 0;
    const ty = (Math.random() * MAP) | 0;
    people.push({
      x: tx * TILE + TILE / 2 + (Math.random() * 16 - 8),
      y: ty * TILE + TILE / 2,
      a: Math.random() * 6.28,
      s: 0.35 + Math.random() * 0.4,
      hue: 20 + Math.random() * 40,
    });
  }

  function makeCar(kind, x, y, a) {
    const specs = {
      player: { col: "#e4b45a", l: 26, w: 13, max: 7.2, acc: 0.16, turn: 0.055, moto: false },
      moto: { col: "#f0d8a8", l: 20, w: 8, max: 8.6, acc: 0.22, turn: 0.08, moto: true },
      civ: { col: "#8a7a6a", l: 24, w: 12, max: 4.2, acc: 0.08, turn: 0.04, moto: false },
      gang: { col: "#9b2248", l: 25, w: 13, max: 6.1, acc: 0.14, turn: 0.05, moto: false },
      cop: { col: "#3d6ea8", l: 26, w: 13, max: 6.8, acc: 0.15, turn: 0.052, moto: false },
    };
    const s = specs[kind];
    return {
      kind, x, y, a, v: 0,
      col: s.col, l: s.l, w: s.w,
      max: s.max, acc: s.acc, turn: s.turn, moto: s.moto,
      dead: 0,
    };
  }

  let player = makeCar("player", WORLD * 0.5, WORLD * 0.5, 0);
  const traffic = [];
  for (let i = 0; i < 28; i++) {
    const onX = Math.random() < 0.5;
    const lane = ((Math.random() * (MAP / ROAD_EVERY)) | 0) * ROAD_EVERY;
    const pos = Math.random() * WORLD;
    traffic.push(makeCar("civ", onX ? lane * TILE + TILE / 2 : pos, onX ? pos : lane * TILE + TILE / 2, onX ? 1.57 : 0));
  }
  const gangs = [];
  for (let i = 0; i < 10; i++) {
    gangs.push(makeCar("gang", Math.random() * WORLD, Math.random() * WORLD, Math.random() * 6.28));
  }
  const cops = [];
  for (let i = 0; i < 6; i++) {
    cops.push(makeCar("cop", Math.random() * WORLD, Math.random() * WORLD, 0));
  }

  const keys = { u: false, d: false, l: false, r: false };
  addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" || e.key === "w") keys.u = true;
    if (e.key === "ArrowDown" || e.key === "s") keys.d = true;
    if (e.key === "ArrowLeft" || e.key === "a") keys.l = true;
    if (e.key === "ArrowRight" || e.key === "d") keys.r = true;
  });
  addEventListener("keyup", (e) => {
    if (e.key === "ArrowUp" || e.key === "w") keys.u = false;
    if (e.key === "ArrowDown" || e.key === "s") keys.d = false;
    if (e.key === "ArrowLeft" || e.key === "a") keys.l = false;
    if (e.key === "ArrowRight" || e.key === "d") keys.r = false;
  });

  const stick = { x: 0, y: 0, on: false };
  const pad = document.getElementById("pad");
  const knob = document.getElementById("knob");
  function stickAt(e) {
    const r = pad.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const m = Math.hypot(dx, dy) || 1;
    const rad = 36;
    const k = Math.min(1, rad / m);
    stick.x = (dx / m) * Math.min(1, m / rad);
    stick.y = (dy / m) * Math.min(1, m / rad);
    knob.style.left = 38 + dx * k * 0.7 + "px";
    knob.style.top = 38 + dy * k * 0.7 + "px";
  }
  pad.addEventListener("pointerdown", (e) => { stick.on = true; pad.setPointerCapture(e.pointerId); stickAt(e); });
  pad.addEventListener("pointermove", (e) => { if (stick.on) stickAt(e); });
  pad.addEventListener("pointerup", () => {
    stick.on = false; stick.x = 0; stick.y = 0;
    knob.style.left = "38px"; knob.style.top = "38px";
  });
  document.getElementById("gas").addEventListener("pointerdown", (e) => { e.preventDefault(); keys.u = true; });
  document.getElementById("gas").addEventListener("pointerup", () => { keys.u = false; });
  document.getElementById("brake").addEventListener("pointerdown", (e) => { e.preventDefault(); keys.d = true; });
  document.getElementById("brake").addEventListener("pointerup", () => { keys.d = false; });

  let heat = 0;
  let wanted = 0;
  let time = 0.35;
  let running = false;
  let camA = 0;

  function drive(car, throttle, steer, dt) {
    car.v += throttle * car.acc * dt * 60;
    car.v *= throttle < -0.1 ? 0.96 : 0.985;
    car.v = clamp(car.v, -car.max * 0.35, car.max);
    if (Math.abs(car.v) > 0.4) car.a += steer * car.turn * (car.v / car.max) * dt * 60;
    car.x += Math.cos(car.a) * car.v * dt * 60;
    car.y += Math.sin(car.a) * car.v * dt * 60;
    car.x = (car.x + WORLD) % WORLD;
    car.y = (car.y + WORLD) % WORLD;
  }

  function aiRoad(car, dt, chase) {
    let targetA = car.a;
    if (chase) {
      targetA = Math.atan2(player.y - car.y, player.x - car.x);
    } else {
      const tx = Math.round(car.x / TILE);
      const ty = Math.round(car.y / TILE);
      const onV = tx % ROAD_EVERY === 0;
      const onH = ty % ROAD_EVERY === 0;
      if (onV && !onH) targetA = car.v >= 0 ? Math.PI / 2 : -Math.PI / 2;
      else if (onH && !onV) targetA = car.v >= 0 ? 0 : Math.PI;
    }
    const d = angDiff(car.a, targetA);
    drive(car, chase ? 0.9 : 0.55, clamp(d * 2.2, -1, 1), dt);
  }

  function bump(a, b) {
    const dx = a.x - b.x, dy = a.y - b.y;
    const m = Math.hypot(dx, dy);
    if (m < (a.l + b.l) * 0.38) {
      a.v *= 0.7; b.v *= 0.7;
      return true;
    }
    return false;
  }

  function nightFactor() {
    const day = Math.sin(time * Math.PI * 2);
    return clamp(0.5 - day * 0.7, 0, 1);
  }

  function flash(msg) {
    toast.textContent = msg;
  }

  function tick(dt) {
    time = (time + dt / 140) % 1;
    const night = nightFactor();

    let throttle = (keys.u ? 1 : 0) + (keys.d ? -0.7 : 0);
    let steer = (keys.r ? 1 : 0) + (keys.l ? -1 : 0);
    if (stick.on) {
      throttle += -stick.y;
      steer += stick.x;
    }
    drive(player, clamp(throttle, -1, 1), clamp(steer, -1, 1), dt);

    const ptx = Math.round(player.x / TILE);
    const pty = Math.round(player.y / TILE);
    if (!isRoad(ptx, pty) && Math.abs(player.v) > 2) player.v *= 0.9;

    people.forEach((p) => {
      p.a += (Math.random() - 0.5) * 0.2;
      p.x += Math.cos(p.a) * p.s;
      p.y += Math.sin(p.a) * p.s;
      if (Math.hypot(p.x - player.x, p.y - player.y) < 16 && Math.abs(player.v) > 3) {
        heat = Math.min(100, heat + 8);
        player.v *= 0.5;
        flash("Watch the street — heat is up");
      }
    });

    traffic.forEach((c) => {
      aiRoad(c, dt, false);
      if (bump(player, c)) heat = Math.min(100, heat + 4);
    });
    gangs.forEach((c) => {
      const hunt = Math.hypot(c.x - player.x, c.y - player.y) < 420;
      aiRoad(c, dt, hunt);
      if (bump(player, c)) {
        heat = Math.min(100, heat + 10);
        flash("Crimson Kings don’t like that");
      }
    });
    wanted = heat > 70 ? 3 : heat > 40 ? 2 : heat > 18 ? 1 : 0;
    cops.forEach((c) => {
      aiRoad(c, dt, wanted > 0);
      if (bump(player, c) && wanted) {
        player.v *= 0.4;
        heat = Math.max(0, heat - 12);
        flash("Unit on your bumper");
      }
    });
    heat = Math.max(0, heat - dt * 3);

    camA += angDiff(camA, player.a) * 0.08;
    hudSpeed.textContent = String(Math.abs(player.v * 18) | 0);
    hudHeat.textContent = String(heat | 0);
    hudWanted.textContent = wanted ? "★".repeat(wanted) : "clear";
    const hr = (time * 24) | 0;
    hudClock.textContent = String(hr).padStart(2, "0") + ":00 " + (night > 0.45 ? "night" : "day");
  }

  function drawCar(c, night) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.a);
    if (night > 0.4) {
      const g = ctx.createRadialGradient(c.l * 0.6, 0, 2, c.l * 2.4, 0, 90);
      g.addColorStop(0, "rgba(255,230,160,0.28)");
      g.addColorStop(1, "rgba(255,200,80,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(c.l * 1.6, 0, 88, 28, 0, 0, 6.28);
      ctx.fill();
    }
    ctx.fillStyle = c.col;
    ctx.fillRect(-c.l / 2, -c.w / 2, c.l, c.w);
    ctx.fillStyle = "#1a1014";
    ctx.fillRect(c.moto ? 0 : 2, -c.w / 2 + 2, c.l * 0.28, c.w - 4);
    if (c.kind === "cop") {
      ctx.fillStyle = time * 20 % 2 < 1 ? "#3af" : "#f34";
      ctx.fillRect(-4, -c.w / 2 - 3, 8, 3);
    }
    ctx.restore();
  }

  function render() {
    const night = nightFactor();
    const sky = night > 0.5 ? "#0a0610" : `rgb(${40 + (1 - night) * 70 | 0},${30 + (1 - night) * 50 | 0},${40})`;
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2, H / 2 + 40);
    ctx.rotate(-camA - Math.PI / 2);
    ctx.scale(devicePixelRatio * 1.05, devicePixelRatio * 1.05);
    ctx.translate(-player.x, -player.y);

    ctx.fillStyle = night > 0.5 ? "#161018" : "#2a2420";
    ctx.fillRect(0, 0, WORLD, WORLD);

    ctx.fillStyle = night > 0.5 ? "#1c1a1f" : "#3a3834";
    for (let i = 0; i < MAP; i++) {
      if (i % ROAD_EVERY === 0) {
        ctx.fillRect(i * TILE + 8, 0, TILE - 16, WORLD);
        ctx.fillRect(0, i * TILE + 8, WORLD, TILE - 16);
      }
    }
    ctx.strokeStyle = night > 0.5 ? "#e4b45a33" : "#e8dcc244";
    ctx.setLineDash([10, 12]);
    ctx.lineWidth = 1;
    for (let i = 0; i < MAP; i++) {
      if (i % ROAD_EVERY === 0) {
        ctx.beginPath();
        ctx.moveTo(i * TILE + TILE / 2, 0);
        ctx.lineTo(i * TILE + TILE / 2, WORLD);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * TILE + TILE / 2);
        ctx.lineTo(WORLD, i * TILE + TILE / 2);
        ctx.stroke();
      }
    }
    ctx.setLineDash([]);

    buildings.forEach((b) => {
      ctx.fillStyle = b.c;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      if (night > 0.45) {
        ctx.fillStyle = "rgba(255,210,120,0.35)";
        for (let i = 0; i < b.windows; i++) {
          ctx.fillRect(b.x + 6 + i * 10, b.y + 8, 5, 6);
        }
      }
    });
    houses.forEach((h) => {
      ctx.fillStyle = h.wall;
      ctx.fillRect(h.x, h.y, h.w, h.h);
      ctx.fillStyle = h.roof;
      ctx.beginPath();
      ctx.moveTo(h.x - 2, h.y);
      ctx.lineTo(h.x + h.w / 2, h.y - 12);
      ctx.lineTo(h.x + h.w + 2, h.y);
      ctx.fill();
    });
    trees.forEach((t) => {
      ctx.fillStyle = "#2a1810";
      ctx.fillRect(t.x - 2, t.y, 4, 10);
      ctx.fillStyle = night > 0.5 ? "#163318" : "#2f6a38";
      ctx.beginPath();
      ctx.arc(t.x, t.y - 4, t.r, 0, 6.28);
      ctx.fill();
    });
    people.forEach((p) => {
      ctx.fillStyle = `hsl(${p.hue},40%,55%)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.2, 0, 6.28);
      ctx.fill();
    });

    traffic.forEach((c) => drawCar(c, night));
    gangs.forEach((c) => drawCar(c, night));
    cops.forEach((c) => drawCar(c, night));
    drawCar(player, night);

    if (night > 0.35) {
      ctx.fillStyle = `rgba(4,2,8,${night * 0.42})`;
      ctx.fillRect(player.x - 900, player.y - 900, 1800, 1800);
    }
    ctx.restore();
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    if (running) tick(dt);
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  document.getElementById("startCar").onclick = () => {
    player = makeCar("player", WORLD * 0.5 + 20, WORLD * 0.5, 0);
    document.getElementById("menu").style.display = "none";
    running = true;
    flash("Night Kings vs Metro — keep the heat low");
  };
  document.getElementById("startMoto").onclick = () => {
    player = makeCar("moto", WORLD * 0.5 + 20, WORLD * 0.5, 0);
    document.getElementById("menu").style.display = "none";
    running = true;
    flash("Bike’s quicker. Cops still exist.");
  };
})();
