(() => {
  const canvas = document.getElementById("stage");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const livesEl = document.getElementById("lives");
  const startBtn = document.getElementById("startBtn");
  const W = canvas.width;
  const H = canvas.height;

  let running = false;
  let x = W / 2;
  let score = 0;
  let lives = 3;
  let bits = [];
  let t = 0;
  const keys = { l: false, r: false };

  function spawn() {
    const gold = Math.random() < 0.38;
    bits.push({
      x: 24 + Math.random() * (W - 48),
      y: -20,
      r: gold ? 9 : 11,
      v: 2.2 + Math.random() * 2.4 + score * 0.02,
      gold,
    });
  }

  function reset() {
    x = W / 2;
    score = 0;
    lives = 3;
    bits = [];
    t = 0;
    running = true;
    startBtn.textContent = "Running…";
    loop();
  }

  function draw() {
    ctx.fillStyle = "#10060a";
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 18; i++) {
      ctx.strokeStyle = "rgba(228,180,90,0.07)";
      ctx.beginPath();
      ctx.arc(W / 2, H + 40, 40 + i * 28, 0, Math.PI * 2);
      ctx.stroke();
    }
    bits.forEach((b) => {
      ctx.beginPath();
      ctx.fillStyle = b.gold ? "#e4b45a" : "#7a2a2a";
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.save();
    ctx.translate(x, H - 46);
    ctx.fillStyle = "#e4b45a";
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(18, 16);
    ctx.lineTo(-18, 16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function step() {
    t++;
    if (t % Math.max(18, 48 - score / 8) === 0) spawn();
    if (keys.l) x -= 6;
    if (keys.r) x += 6;
    x = Math.max(22, Math.min(W - 22, x));
    bits.forEach((b) => {
      b.y += b.v;
    });
    bits = bits.filter((b) => {
      const hit = Math.hypot(b.x - x, b.y - (H - 46)) < b.r + 18;
      if (hit) {
        if (b.gold) score += 10;
        else lives -= 1;
        return false;
      }
      if (b.y > H + 20) {
        if (b.gold) lives -= 0; // missed gold is fine
        return false;
      }
      return true;
    });
    scoreEl.textContent = String(score);
    livesEl.textContent = "♥".repeat(Math.max(0, lives)) || "—";
    if (lives <= 0) {
      running = false;
      startBtn.textContent = "Again";
      ctx.fillStyle = "rgba(7,4,10,0.65)";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#e4b45a";
      ctx.font = "22px Trebuchet MS";
      ctx.textAlign = "center";
      ctx.fillText("Core breached", W / 2, H / 2);
      ctx.font = "14px Trebuchet MS";
      ctx.fillText("Score " + score, W / 2, H / 2 + 28);
      return;
    }
    draw();
    requestAnimationFrame(step);
  }

  function loop() {
    draw();
    requestAnimationFrame(step);
  }

  startBtn.addEventListener("click", reset);
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") keys.l = true;
    if (e.key === "ArrowRight") keys.r = true;
  });
  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft") keys.l = false;
    if (e.key === "ArrowRight") keys.r = false;
  });
  canvas.addEventListener("pointerdown", (e) => aim(e));
  canvas.addEventListener("pointermove", (e) => {
    if (e.buttons || e.pressure) aim(e);
  });
  function aim(e) {
    const r = canvas.getBoundingClientRect();
    x = ((e.clientX - r.left) / r.width) * W;
  }

  draw();
})();
