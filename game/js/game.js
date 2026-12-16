// game.js — the hunt itself: board layout, twin magnifier lens, input
// (mouse + keyboard), timer pressure, streak scoring, particles, scene
// progression with stars, pause/restart and the daily challenge.
"use strict";

const BOARD_W = 1280;
const BOARD_H = 612;
const PANEL_Y = 16;
const PANEL_X = [14, 666]; // left edges of picture one and picture two
const HINT_COOLDOWN = 18;
const MISCICK_PENALTY = 5;

class LanternRowGame {
  constructor() {
    this.canvas = document.getElementById("board");
    this.ctx = this.canvas.getContext("2d");
    this.hud = new LR.Hud();
    this.audio = new LR.Audio();
    this.order = LR.SCENES.map((_, i) => i);
    this.daily = false;
    this.cleared = new Set();
    this.totalStars = 0;
    this.score = 0;
    this.sceneIndex = 0;
    this.mouse = null;          // {panel, x, y} in panel coordinates
    this.reticle = { panel: 0, x: 300, y: 270, active: false };
    this.particles = [];
    this.floaters = [];
    this.misclicks = [];
    this.shake = 0;
    this.lastTickSecond = -1;
    this.bindInput();
    const params = new URLSearchParams(location.search);
    const startScene = Math.min(
      LR.SCENES.length - 1, Math.max(0, parseInt(params.get("scene") || "0", 10) || 0));
    this.loadScene(startScene);
    this.hud.say("Two pictures, a handful of lies. Click every difference you can spot!", 5);
    requestAnimationFrame((t) => this.frame(t));
  }

  // ------------------------------------------------------------ scene flow
  loadScene(index) {
    this.sceneIndex = index;
    this.scene = LR.SCENES[this.order[index]];
    this.panels = [LR.renderPanel(this.scene, false), LR.renderPanel(this.scene, true)];
    this.found = new Map();       // diff id -> marker number
    this.foundAt = new Map();     // diff id -> timestamp for the pop animation
    this.streak = 0;
    this.bestStreak = 0;
    this.mistakes = 0;
    this.hintsUsed = 0;
    this.hintCooldown = 0;
    this.hintDiff = null;
    this.hintUntil = 0;
    this.timeTotal = this.scene.seconds;
    this.timeLeft = this.scene.seconds;
    this.playing = true;
    this.paused = false;
    this.finished = false;
    this.particles = [];
    this.floaters = [];
    this.misclicks = [];
    this.hud.hideOverlay();
    this.hud.showScene(index, LR.SCENES.length, this.scene, this.cleared);
    this.hud.showTray(this.scene.diffs.length, []);
    this.syncHud();
  }
  restartRun(daily) {
    this.daily = !!daily;
    this.cleared = new Set();
    this.totalStars = 0;
    this.score = 0;
    if (this.daily) {
      const now = new Date();
      const seed = now.getFullYear() * 372 + (now.getMonth() + 1) * 31 + now.getDate();
      const rng = LR.seededRandom(seed);
      this.order = LR.SCENES.map((_, i) => i);
      for (let i = this.order.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [this.order[i], this.order[j]] = [this.order[j], this.order[i]];
      }
      this.hud.say("Daily challenge: today's six scenes, shuffled by the calendar.", 4);
    } else {
      this.order = LR.SCENES.map((_, i) => i);
    }
    this.loadScene(0);
  }
  get left() { return this.scene.diffs.length - this.found.size; }
  syncHud() {
    this.hud.update({
      left: this.left, timeLeft: this.timeLeft, timeTotal: this.timeTotal,
      score: this.score, streak: Math.max(1, this.streak),
      playing: this.playing && !this.paused, hintCooldown: this.hintCooldown,
    });
  }

  // ----------------------------------------------------------------- input
  bindInput() {
    const toPanel = (event) => {
      const rect = this.canvas.getBoundingClientRect();
      const bx = (event.clientX - rect.left) * (BOARD_W / rect.width);
      const by = (event.clientY - rect.top) * (BOARD_H / rect.height);
      for (let p = 0; p < 2; p++) {
        const x = bx - PANEL_X[p];
        const y = by - PANEL_Y;
        if (x >= 0 && x < LR.PANEL_W && y >= 0 && y < LR.PANEL_H) return { panel: p, x, y };
      }
      return null;
    };
    this.canvas.addEventListener("mousemove", (event) => {
      this.mouse = toPanel(event);
      if (this.mouse) this.reticle.active = false;
    });
    this.canvas.addEventListener("mouseleave", () => { this.mouse = null; });
    this.canvas.addEventListener("click", (event) => {
      const hit = toPanel(event);
      if (hit) this.guess(hit.panel, hit.x, hit.y);
    });
    document.addEventListener("keydown", (event) => this.onKey(event));
    document.getElementById("btnHint").addEventListener("click", () => this.useHint());
    document.getElementById("btnPause").addEventListener("click", () => this.togglePause());
    document.getElementById("btnRestart").addEventListener("click", () => {
      this.audio.click();
      this.loadScene(this.sceneIndex);
      this.hud.say("Scene restarted. Fresh eyes, same lies.", 3);
    });
    document.getElementById("btnMute").addEventListener("click", () => this.toggleMute());
    document.getElementById("btnDaily").addEventListener("click", () => {
      this.audio.click();
      this.restartRun(!this.daily);
    });
    document.getElementById("overlayBtn").addEventListener("click", () => this.overlayAction());
  }
  onKey(event) {
    const key = event.key.toLowerCase();
    const step = event.shiftKey ? 42 : 16;
    if (key === "arrowleft" || key === "arrowright" || key === "arrowup" || key === "arrowdown") {
      event.preventDefault();
      this.reticle.active = true;
      if (key === "arrowleft") this.reticle.x -= step;
      if (key === "arrowright") this.reticle.x += step;
      if (key === "arrowup") this.reticle.y -= step;
      if (key === "arrowdown") this.reticle.y += step;
      this.reticle.x = Math.max(8, Math.min(LR.PANEL_W - 8, this.reticle.x));
      this.reticle.y = Math.max(8, Math.min(LR.PANEL_H - 8, this.reticle.y));
    } else if (key === "tab") {
      event.preventDefault();
      this.reticle.panel = 1 - this.reticle.panel;
      this.reticle.active = true;
    } else if (key === "enter" || key === " ") {
      event.preventDefault();
      if (!this.playing || this.paused) this.overlayAction();
      else if (this.reticle.active) this.guess(this.reticle.panel, this.reticle.x, this.reticle.y);
    } else if (key === "h") this.useHint();
    else if (key === "p" || key === "escape") this.togglePause();
    else if (key === "r") { this.loadScene(this.sceneIndex); }
    else if (key === "m") this.toggleMute();
  }
  toggleMute() {
    this.audio.wake();
    this.hud.setMuted(this.audio.toggleMute());
  }
  togglePause() {
    if (!this.playing) return;
    this.paused = !this.paused;
    this.audio.click();
    if (this.paused) {
      this.hud.showOverlay("Paused",
        "The lanterns wait for no one — except you, just this once.<br>" +
        this.left + " differences still hide in " + this.scene.name + ".",
        "", "Resume");
    } else {
      this.hud.hideOverlay();
    }
    this.syncHud();
  }
  overlayAction() {
    this.audio.click();
    if (this.paused) { this.togglePause(); return; }
    if (this.finished && this.wonRun) { this.restartRun(this.daily); return; }
    if (this.finished && this.timeUp) { this.loadScene(this.sceneIndex); return; }
    if (this.finished) {
      const next = this.sceneIndex + 1;
      if (next < LR.SCENES.length) {
        this.loadScene(next);
        this.hud.say("Scene " + (next + 1) + ": " + this.scene.name + " — " +
          this.scene.diffs.length + " differences hide in " + this.scene.place + ".", 4);
      }
    }
  }

  // ------------------------------------------------------------------ hunt
  guess(panel, x, y) {
    if (!this.playing || this.paused || this.finished) return;
    this.audio.wake();
    const diff = LR.differenceAt(this.scene, new Set(this.found.keys()), x, y);
    if (diff) this.onFound(diff, panel);
    else this.onMisclick(panel, x, y);
    this.syncHud();
  }
  onFound(diff, panel) {
    const number = this.found.size + 1;
    this.found.set(diff.id, number);
    this.foundAt.set(diff.id, performance.now());
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const points = 100 * Math.min(this.streak, 8) + Math.round(this.timeLeft);
    this.score += points;
    this.audio.found(this.streak - 1);
    for (let p = 0; p < 2; p++) this.burst(PANEL_X[p] + diff.x, PANEL_Y + diff.y);
    this.floaters.push({
      x: PANEL_X[panel] + diff.x, y: PANEL_Y + diff.y - diff.r - 16,
      text: "+" + points, born: performance.now(),
    });
    this.hud.showTray(this.scene.diffs.length, [...this.found.values()]);
    if (this.hintDiff && this.hintDiff.id === diff.id) this.hintDiff = null;
    if (this.left === 0) this.onSceneClear();
    else this.hud.say("Found it — " + diff.label + ". " + this.left + " to go!", 3.4);
  }
  onMisclick(panel, x, y) {
    this.streak = 0;
    this.mistakes += 1;
    this.timeLeft = Math.max(0, this.timeLeft - MISCICK_PENALTY);
    this.shake = 1;
    this.audio.misclick();
    this.misclicks.push({ panel, x, y, born: performance.now() });
    this.floaters.push({
      x: PANEL_X[panel] + x, y: PANEL_Y + y - 30,
      text: "−" + MISCICK_PENALTY + "s", born: performance.now(), bad: true,
    });
    this.hud.say("Nothing there — the clock takes " + MISCICK_PENALTY + " seconds.", 2.6);
    if (this.timeLeft <= 0) this.onTimeUp();
  }
  useHint() {
    if (!this.playing || this.paused || this.finished || this.hintCooldown > 0) return;
    const remaining = this.scene.diffs.filter((d) => !this.found.has(d.id));
    if (!remaining.length) return;
    this.audio.hint();
    this.hintsUsed += 1;
    this.hintCooldown = HINT_COOLDOWN;
    this.score = Math.max(0, this.score - 150);
    this.hintDiff = remaining[Math.floor(Math.random() * remaining.length)];
    this.hintUntil = performance.now() + 2600;
    this.hud.say("The lanterns lean toward one secret… (−150 points)", 3);
    this.syncHud();
  }
  starsForScene() {
    let stars = 1;
    if (this.mistakes <= 3 && this.hintsUsed <= 1) stars = 2;
    if (this.mistakes === 0 && this.hintsUsed === 0 && this.timeLeft > this.timeTotal * 0.25) stars = 3;
    return stars;
  }
  onSceneClear() {
    this.finished = true;
    this.playing = false;
    this.timeUp = false;
    const bonus = Math.round(this.timeLeft) * 10;
    this.score += bonus;
    const stars = this.starsForScene();
    this.totalStars += stars;
    this.cleared.add(this.sceneIndex);
    this.audio.sceneClear();
    for (let i = 0; i < 5; i++) {
      this.burst(180 + i * 230, 150 + (i % 2) * 90, true);
    }
    const last = this.sceneIndex === LR.SCENES.length - 1;
    this.wonRun = last;
    this.hud.showScene(this.sceneIndex, LR.SCENES.length, this.scene, this.cleared);
    this.hud.showOverlay(
      last ? "Every lantern lit!" : this.scene.name + " cleared!",
      "All " + this.scene.diffs.length + " differences found with " +
        this.hud.formatTime(this.timeLeft) + " to spare (+" + bonus + " time bonus).<br>" +
        "Best streak ×" + this.bestStreak + " · mistakes " + this.mistakes +
        " · score <b>" + this.score.toLocaleString("en-US") + "</b>" +
        (last ? "<br>Total stars: " + this.totalStars + " of " + LR.SCENES.length * 3 : ""),
      "★".repeat(stars) + "☆".repeat(3 - stars),
      last ? "Play again" : "Next scene");
    this.syncHud();
  }
  onTimeUp() {
    this.finished = true;
    this.playing = false;
    this.timeUp = true;
    this.wonRun = false;
    this.audio.gameOver();
    this.hud.showOverlay("The lanterns dim…",
      "Time ran out in " + this.scene.name + " with <b>" + this.left +
        "</b> difference" + (this.left === 1 ? "" : "s") + " still hiding.<br>" +
        "Score so far: <b>" + this.score.toLocaleString("en-US") + "</b>",
      "", "Try this scene again");
    this.syncHud();
  }

  // -------------------------------------------------------------- particles
  burst(x, y, big) {
    const colors = ["#ffd23e", "#fff3c4", "#ffb35c", "#ff8ac2", "#9adbe8"];
    const count = big ? 46 : 30;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * (big ? 300 : 210);
      this.particles.push({
        x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 70,
        life: 0, ttl: 0.65 + Math.random() * 0.55,
        r: 2.4 + Math.random() * 4.2, color: colors[i % colors.length],
        star: Math.random() > 0.72,
      });
    }
  }
  stepParticles(dt) {
    for (const p of this.particles) {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 340 * dt;
      p.vx *= 0.985;
    }
    this.particles = this.particles.filter((p) => p.life < p.ttl);
    const now = performance.now();
    this.floaters = this.floaters.filter((f) => now - f.born < 1150);
    this.misclicks = this.misclicks.filter((m) => now - m.born < 650);
  }

  // ------------------------------------------------------------------ loop
  frame(now) {
    const dt = Math.min(0.05, (now - (this.lastFrame || now)) / 1000);
    this.lastFrame = now;
    if (this.playing && !this.paused && !this.finished) {
      this.timeLeft -= dt;
      if (this.hintCooldown > 0) this.hintCooldown -= dt;
      const whole = Math.ceil(this.timeLeft);
      if (whole !== this.lastTickSecond) {
        this.lastTickSecond = whole;
        if (whole <= 10 && whole > 0) this.audio.tick();
        this.syncHud();
      }
      if (this.timeLeft <= 0) { this.timeLeft = 0; this.onTimeUp(); }
    }
    this.hud.tickMessage(dt, this.left + " differences hide in " + this.scene.name +
      " — hover for the twin lens, click to claim.");
    this.stepParticles(dt);
    this.draw(now);
    requestAnimationFrame((t) => this.frame(t));
  }

  // ------------------------------------------------------------------ draw
  draw(now) {
    const ctx = this.ctx;
    ctx.save();
    ctx.clearRect(0, 0, BOARD_W, BOARD_H);
    const bg = ctx.createLinearGradient(0, 0, 0, BOARD_H);
    bg.addColorStop(0, "#221640");
    bg.addColorStop(1, "#140d2a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, BOARD_W, BOARD_H);
    if (this.shake > 0) {
      const s = this.shake * 7;
      ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
      this.shake = Math.max(0, this.shake - 0.09);
    }
    for (let p = 0; p < 2; p++) this.drawPanel(p, now);
    this.drawDivider(now);
    this.drawLens(now);
    this.drawReticle();
    this.drawParticles();
    this.drawFloaters(now);
    ctx.restore();
  }
  drawPanel(p, now) {
    const ctx = this.ctx;
    const x0 = PANEL_X[p];
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#0d0918";
    ctx.fillRect(x0 - 5, PANEL_Y - 5, LR.PANEL_W + 10, LR.PANEL_H + 10);
    ctx.restore();
    ctx.drawImage(this.panels[p], x0, PANEL_Y);
    ctx.strokeStyle = "#c9973f";
    ctx.lineWidth = 3;
    ctx.strokeRect(x0 - 2, PANEL_Y - 2, LR.PANEL_W + 4, LR.PANEL_H + 4);
    // Found markers, numbered in find order, mirrored on both pictures.
    for (const diff of this.scene.diffs) {
      if (!this.found.has(diff.id)) continue;
      const age = (now - this.foundAt.get(diff.id)) / 1000;
      const pop = age < 0.45 ? Math.sin((age / 0.45) * Math.PI) : 0;
      LR.drawFoundMarker(ctx, x0 + diff.x, PANEL_Y + diff.y, diff.r,
        this.found.get(diff.id), pop);
    }
    if (this.hintDiff && now < this.hintUntil) {
      LR.drawHintRing(ctx, x0 + this.hintDiff.x, PANEL_Y + this.hintDiff.y,
        this.hintDiff.r, now / 1000);
    }
    for (const m of this.misclicks) {
      if (m.panel === p) LR.drawMisclick(ctx, x0 + m.x, PANEL_Y + m.y, (now - m.born) / 1000);
    }
    ctx.font = "bold 17px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#d9c8ff";
    ctx.fillText(p === 0 ? "· PICTURE ONE ·" : "· PICTURE TWO ·",
      x0 + LR.PANEL_W / 2, PANEL_Y + LR.PANEL_H + 30);
  }
  drawDivider(now) {
    const ctx = this.ctx;
    const cx = BOARD_W / 2;
    const pulse = 1 + Math.sin(now / 420) * 0.05;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, 286, 31 * pulse, 0, Math.PI * 2);
    const gold = ctx.createRadialGradient(cx - 9, 276, 4, cx, 286, 34);
    gold.addColorStop(0, "#fff3c4");
    gold.addColorStop(1, "#e8a81e");
    ctx.fillStyle = gold;
    ctx.shadowColor = "rgba(255,190,40,0.75)";
    ctx.shadowBlur = 18;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#7a4d12";
    ctx.stroke();
    ctx.font = "bold 21px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#4a2c00";
    ctx.fillText("vs", cx, 287);
    ctx.font = "bold 30px Georgia, serif";
    ctx.fillStyle = "#ffd97a";
    ctx.fillText(String(this.left), cx, 352);
    ctx.font = "bold 11px Georgia, serif";
    ctx.fillStyle = "#d9c8ff";
    ctx.fillText("LEFT", cx, 372);
    ctx.restore();
  }
  // Twin magnifier: hovering either picture floats a 2.1× lens over the
  // same spot on BOTH pictures, so tiny lies can be compared directly.
  drawLens(now) {
    if (!this.mouse || this.paused || this.finished) return;
    const ctx = this.ctx;
    const { x, y } = this.mouse;
    const R = 76;
    const zoom = 2.1;
    for (let p = 0; p < 2; p++) {
      const cx = Math.max(PANEL_X[p] + R - 14,
        Math.min(PANEL_X[p] + LR.PANEL_W - R + 14, PANEL_X[p] + x));
      const cy = Math.max(PANEL_Y + R - 10,
        Math.min(PANEL_Y + LR.PANEL_H - R + 10, PANEL_Y + y - 118));
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = "#0d0918";
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      ctx.drawImage(this.panels[p],
        x - R / zoom, y - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
        cx - R, cy - R, R * 2, R * 2);
      // Markers ride along inside the lens, scaled with the zoom.
      for (const diff of this.scene.diffs) {
        if (!this.found.has(diff.id)) continue;
        const lx = cx + (diff.x - x) * zoom;
        const ly = cy + (diff.y - y) * zoom;
        if (Math.hypot(lx - cx, ly - cy) < R + 30) {
          LR.drawFoundMarker(ctx, lx, ly, diff.r * zoom * 0.62, this.found.get(diff.id), 0);
        }
      }
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#e8b84b";
      ctx.shadowColor = "rgba(0,0,0,0.65)";
      ctx.shadowBlur = 16;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, R - 5, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(255,243,196,0.85)";
      ctx.stroke();
      // Crosshair at the exact hunted point inside each lens.
      ctx.strokeStyle = "rgba(255,210,62,0.9)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 13, cy); ctx.lineTo(cx - 4, cy);
      ctx.moveTo(cx + 4, cy); ctx.lineTo(cx + 13, cy);
      ctx.moveTo(cx, cy - 13); ctx.lineTo(cx, cy - 4);
      ctx.moveTo(cx, cy + 4); ctx.lineTo(cx, cy + 13);
      ctx.stroke();
      ctx.restore();
    }
    // Cursor reticle on the hovered picture.
    const hx = PANEL_X[this.mouse.panel] + x;
    const hy = PANEL_Y + y;
    ctx.save();
    ctx.strokeStyle = "#ffd23e";
    ctx.lineWidth = 2.6;
    ctx.shadowColor = "rgba(0,0,0,0.7)";
    ctx.shadowBlur = 5;
    ctx.beginPath(); ctx.arc(hx, hy, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hx - 20, hy); ctx.lineTo(hx - 7, hy);
    ctx.moveTo(hx + 7, hy); ctx.lineTo(hx + 20, hy);
    ctx.moveTo(hx, hy - 20); ctx.lineTo(hx, hy - 7);
    ctx.moveTo(hx, hy + 7); ctx.lineTo(hx, hy + 20);
    ctx.stroke();
    ctx.restore();
  }
  drawReticle() {
    if (!this.reticle.active || this.paused) return;
    const ctx = this.ctx;
    for (let p = 0; p < 2; p++) {
      const x = PANEL_X[p] + this.reticle.x;
      const y = PANEL_Y + this.reticle.y;
      ctx.save();
      ctx.strokeStyle = p === this.reticle.panel ? "#50e6ff" : "rgba(80,230,255,0.4)";
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }
  drawParticles() {
    const ctx = this.ctx;
    for (const p of this.particles) {
      const alpha = 1 - p.life / p.ttl;
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.star) {
        const kit = new LR.Kit(ctx, 1);
        kit.star(p.x, p.y, p.r * 2.1, p.color, p.life * 5);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
      ctx.restore();
    }
  }
  drawFloaters(now) {
    const ctx = this.ctx;
    for (const f of this.floaters) {
      const age = (now - f.born) / 1000;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - age * 0.85);
      ctx.font = "bold 27px Georgia, serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 5;
      ctx.strokeStyle = "rgba(20,10,0,0.75)";
      const y = f.y - age * 56;
      ctx.strokeText(f.text, f.x, y);
      ctx.fillStyle = f.bad ? "#ff7a6e" : "#ffd23e";
      ctx.fillText(f.text, f.x, y);
      ctx.restore();
    }
  }
}

window.__lanternRow = new LanternRowGame();
