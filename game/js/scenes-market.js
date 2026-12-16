// scenes-market.js — Scene 1 "Lantern Row" (night market) and
// Scene 2 "The Clockmaker" (workshop). Each painter draws one panel;
// v(id, plain, changed) swaps in the changed version on panel B.
"use strict";

// ---------------------------------------------------------------- scene 1
function drawLanternRow(g, v) {
  const W = LR.PANEL_W, H = LR.PANEL_H;
  g.gradient(0, 0, W, H, [[0, "#1c1440"], [0.45, "#3a2360"], [0.72, "#6e3358"], [1, "#2a1836"]]);
  g.scatterStars(0, 0, W, 240, 130, "rgba(255,240,200,0.85)", 1.7);
  // Moon with a crescent shadow; the shadow flips side between panels.
  g.glow(516, 62, 70, "rgba(255,240,190,0.35)");
  g.circle(516, 62, 30, "#f7e8b8");
  g.circle(516 + v("moon", -13, 13), 54, 26, "#241847");
  g.circle(505, 76, 4, "rgba(190,160,90,0.5)");
  g.circle(528, 82, 3, "rgba(190,160,90,0.45)");
  // Rooftop silhouettes with lit windows.
  const roofs = [[-10, 168, 150], [128, 142, 170], [286, 176, 150], [424, 150, 186]];
  for (const [rx, ry, rw] of roofs) {
    g.poly([[rx, ry + 46], [rx + rw / 2, ry], [rx + rw, ry + 46]], "#170f30");
    g.rect(rx + 6, ry + 44, rw - 12, 90, "#1d1338");
    for (let wy = 0; wy < 3; wy++) for (let wx = 0; wx < 4; wx++) {
      if (g.rng() > 0.42) g.rect(rx + 18 + wx * (rw - 40) / 4, ry + 56 + wy * 26, 13, 17,
        g.pick(["#ffca7a", "#ffb35c", "#ffe9bb", "#9adbe8"]));
    }
  }
  g.bulbString(-6, 34, 300, 16, 52, 11, ["#ffd97a", "#ff9a7a", "#9adbe8", "#ffb3d9"]);
  g.bulbString(300, 16, 606, 40, 56, 11, ["#ffb3d9", "#ffd97a", "#a8e6b0", "#ff9a7a"]);
  // Hanging lanterns; the big left one changes colour.
  const lanterns = [
    [62, 128, 30, v("lantern", "#e0453a", "#1fa8a0"), "#8f1f18"],
    [186, 96, 21, "#f28c3c", "#9c5410"],
    [300, 84, 24, "#e86aa8", "#93305f"],
    [414, 98, 21, "#f2c14e", "#9c7410"],
    [548, 140, 26, "#7a5fd0", "#46307f"],
  ];
  for (const [lx, ly, lr, body, rib] of lanterns) {
    g.line(lx, ly - lr - 34, lx, ly - lr - 4, "rgba(10,6,20,0.9)", 2);
    g.lantern(lx, ly, lr, body, rib);
  }
  // Three market stalls.
  const stalls = [
    { cx: 104, awnA: "#c93b4a", awnB: "#f6ecd7", sign: "TEA", signBg: "#274d3d" },
    { cx: 300, awnA: v("awning", "#e8703c", "#7a4fd0"), awnB: "#f6ecd7", sign: v("sign", "NOODLES", "NOODLE"), signBg: "#6e2434" },
    { cx: 496, awnA: "#2a7f8f", awnB: "#f6ecd7", sign: "SILK", signBg: "#31456e" },
  ];
  for (const st of stalls) {
    const x0 = st.cx - 92;
    g.rect(x0 + 4, 252, 8, 196, "#4a2c14");
    g.rect(x0 + 172, 252, 8, 196, "#4a2c14");
    g.gradient(x0 + 10, 300, 164, 150, [[0, "#3d2350"], [1, "#241336"]]);
    for (let i = 0; i < 8; i++) {
      g.poly([[x0 + i * 23, 218], [x0 + i * 23 + 23, 218], [x0 + i * 23 + 27, 256], [x0 + i * 23 - 4, 256]],
        i % 2 ? st.awnB : st.awnA);
      g.circle(x0 + i * 23 + 11, 257, 11, i % 2 ? st.awnB : st.awnA);
    }
    g.rect(x0 - 4, 210, 192, 10, "#5a3a14");
    g.sign(st.cx, 288, 128, 34, st.signBg, "#c9973f", st.sign, "#ffe9bb", 21);
    g.rect(x0 - 2, 414, 188, 16, "#6e4a22");
    g.rect(x0 + 4, 430, 176, 34, "#54371a");
    for (let i = 0; i < 6; i++) g.line(x0 + 18 + i * 30, 432, x0 + 18 + i * 30, 462, "rgba(30,18,6,0.55)", 3);
  }
  // Left stall: tea tins and a pyramid of oranges (top orange comes and goes).
  for (let i = 0; i < 4; i++) {
    g.roundRect(34 + i * 26, 372, 21, 42, 4, ["#c93b4a", "#2a7f8f", "#e8a13c", "#5f8f3e"][i]);
    g.rect(34 + i * 26, 372, 21, 8, "#c9973f");
    g.circle(44 + i * 26, 396, 6, "#f6ecd7");
  }
  const orangeRows = v("oranges", [5, 4, 3], [5, 4, 2]);
  orangeRows.forEach((n, row) => {
    for (let i = 0; i < n; i++) {
      const ox = 128 + i * 21 + row * 10, oy = 402 - row * 18;
      g.circle(ox, oy, 11, "#f28c3c");
      g.circle(ox - 3, oy - 4, 3.4, "rgba(255,255,255,0.45)");
      g.ellipse(ox + 3, oy - 11, 5, 2.6, "#4e8f3e", -0.5);
    }
  });
  g.poly([[116, 414], [196, 414], [188, 392], [124, 392]], "#8a5c2a");
  // Middle stall: steaming bowls and a row of sauce jars (one jar vanishes).
  for (let i = 0; i < 3; i++) {
    const bx = 248 + i * 52;
    g.ellipse(bx, 402, 23, 9, "#e8e2d4");
    g.poly([[bx - 23, 402], [bx + 23, 402], [bx + 13, 416], [bx - 13, 416]], "#b84a5e");
    g.ellipse(bx, 400, 19, 6, "#f2c14e");
    for (let s = 0; s < 3; s++) {
      g.c.beginPath();
      g.c.moveTo(bx - 9 + s * 9, 392);
      g.c.quadraticCurveTo(bx - 14 + s * 9, 378, bx - 8 + s * 9, 366);
      g.c.strokeStyle = "rgba(240,240,255,0.55)"; g.c.lineWidth = 3; g.c.stroke();
    }
  }
  const jarCount = v("jar", 5, 4);
  for (let i = 0; i < 5; i++) {
    if (i < jarCount) g.jar(232 + i * 34, 362, 24, 40, "rgba(200,230,235,0.5)",
      ["#c93b4a", "#e8a13c", "#5f8f3e", "#7a4fd0", "#2a7f8f"][i]);
  }
  g.bunting(214, 322, 386, 322, 20, ["#e0453a", "#f2c14e", "#2a9d8f", "#e86aa8"], 7);
  // Right stall: silk bolts and hanging scarves.
  const silks = ["#c93b6e", "#2a7f8f", "#e8a13c", "#5f4fd0", "#3e9d6e", "#b84a2a"];
  silks.forEach((col, i) => {
    g.roundRect(424 + i * 24, 356, 19, 58, 8, col);
    g.ellipse(433 + i * 24, 358, 9, 5, "rgba(255,255,255,0.5)");
    g.line(428 + i * 24, 366, 428 + i * 24, 408, "rgba(0,0,0,0.22)", 3);
  });
  for (let i = 0; i < 3; i++) {
    g.poly([[440 + i * 52, 318], [468 + i * 52, 318], [462 + i * 52, 352], [446 + i * 52, 352]],
      ["#e86aa8", "#9adbe8", "#ffd97a"][i]);
    g.star(454 + i * 52, 334, 6, "rgba(255,255,255,0.75)");
  }
  // Crates, sacks and the market cat (its tail curls the other way).
  g.crate(18, 468, 62, 52, "#8a5c2a");
  g.crate(84, 484, 52, 40, "#75501f");
  g.ellipse(160, 500, 26, 22, "#a8834f");
  g.poly([[146, 484], [174, 484], [166, 470], [154, 470]], "#8a6a38");
  g.crate(486, 478, 66, 46, "#8a5c2a");
  g.cat(524, 460, 1.3, "#9a7ab0", "#ffd97a", v("cat", true, false));
  g.crate(392, 492, 54, 36, "#75501f");
  g.jar(418, 492, 26, 44, "rgba(200,230,235,0.5)", "#e86aa8");
  // Cobblestone lane with puddle reflections.
  g.gradient(0, 464, W, 76, [[0, "#33204a"], [1, "#1d1230"]]);
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 15; i++) {
      const cx = 22 + i * 41 + (row % 2) * 20, cy = 478 + row * 17;
      g.ellipse(cx, cy, 18, 7, row % 2 ? "#3d2856" : "#452e60");
      g.ellipse(cx - 5, cy - 2, 7, 2.4, "rgba(255,220,170,0.16)");
    }
  }
  g.ellipse(300, 516, 74, 10, "rgba(255,170,90,0.30)");
  g.ellipse(104, 504, 52, 8, "rgba(255,120,110,0.26)");
  g.ellipse(500, 522, 58, 8, "rgba(120,200,220,0.24)");
  // Shoppers as soft silhouettes.
  for (const [px, ps, col] of [[206, 1, "#1c1230"], [368, 0.9, "#241636"], [44, 0.82, "#1c1230"]]) {
    g.circle(px, 448 - 34 * ps, 11 * ps, col);
    g.poly([[px - 13 * ps, 452], [px + 13 * ps, 452], [px + 8 * ps, 448 - 22 * ps], [px - 8 * ps, 448 - 22 * ps]], col);
    g.ellipse(px + 16 * ps, 438, 8 * ps, 11 * ps, "#c9973f");
  }
}

// ---------------------------------------------------------------- scene 2
function drawClockmaker(g, v) {
  const W = LR.PANEL_W, H = LR.PANEL_H;
  g.gradient(0, 0, W, H, [[0, "#173a3a"], [0.7, "#1e4a44"], [1, "#12302e"]]);
  for (let i = 0; i < 6; i++) g.rect(i * 100, 0, 3, 452, "rgba(0,0,0,0.22)");
  g.scatterStars(0, 0, W, 440, 70, "rgba(255,235,190,0.10)", 1.4);
  g.rect(0, 448, W, 92, "#4a3220");
  for (let i = 0; i < 9; i++) g.line(0, 458 + i * 10, W, 458 + i * 10, "rgba(20,10,4,0.5)", 2);
  g.ellipse(300, 508, 230, 26, "#6e2434");
  g.ellipse(300, 508, 196, 19, "#8a3049");
  g.ellipse(300, 508, 150, 13, "#6e2434");
  // Grand wall clock; its hands tell a different time on panel B.
  g.glow(300, 118, 110, "rgba(255,205,110,0.22)");
  g.circle(300, 118, 66, "#5a3a14");
  g.circle(300, 118, 57, "#f3e6c8");
  g.ring(300, 118, 57, "#c9973f", 4);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    g.line(300 + Math.cos(a) * 47, 118 + Math.sin(a) * 47, 300 + Math.cos(a) * 53, 118 + Math.sin(a) * 53, "#4a2c14", i % 3 ? 2 : 4);
  }
  const hourA = v("clock", -2.2, -0.7), minA = v("clock", 0.9, 2.6);
  g.line(300, 118, 300 + Math.cos(hourA) * 32, 118 + Math.sin(hourA) * 32, "#2a1a08", 7);
  g.line(300, 118, 300 + Math.cos(minA) * 46, 118 + Math.sin(minA) * 46, "#2a1a08", 4);
  g.circle(300, 118, 6, "#c9973f");
  g.text("XII", 300, 78, 15, "#6e4a22");
  g.text("VI", 300, 160, 15, "#6e4a22");
  // Shelves of clocks, jars and books on both sides.
  const shelfClock = (x, y, r, face, handA) => {
    g.circle(x, y, r, "#6e4a22"); g.circle(x, y, r - 4, face);
    g.line(x, y, x + Math.cos(handA) * (r - 9), y + Math.sin(handA) * (r - 9), "#2a1a08", 3);
    g.line(x, y, x + Math.cos(handA + 2.1) * (r - 13), y + Math.sin(handA + 2.1) * (r - 13), "#2a1a08", 2);
    g.circle(x, y, 3, "#c9973f");
  };
  for (const sy of [150, 238, 326]) {
    g.rect(24, sy, 168, 10, "#5a3a14");
    g.rect(408, sy, 168, 10, "#5a3a14");
    g.poly([[36, sy + 10], [52, sy + 10], [36, sy + 30]], "#4a2c14");
    g.poly([[548, sy + 10], [564, sy + 10], [564, sy + 30]], "#4a2c14");
  }
  shelfClock(58, 124, 24, "#f3e6c8", 1.2);
  shelfClock(112, 128, 19, "#cfe4e0", 3.4);
  g.jar(156, 150, 30, 52, "rgba(200,230,235,0.45)", "#c9973f");
  shelfClock(448, 122, 26, "#f3e6c8", 5.1);
  shelfClock(508, 128, 19, "#f6d9e0", 0.4);
  g.jar(552, 150, 28, 50, "rgba(200,230,235,0.45)", "#7a9d5f");
  // Book rows; one book is missing from the left middle shelf.
  g.bookRow(34, 238, 9, ["#a83a44", "#2a6e7f", "#c9973f", "#5f4f9d", "#3e7d4e"], v("book", -1, 4));
  shelfClock(160, 212, 22, "#f3e6c8", 2.2);
  g.bookRow(420, 238, 8, ["#3e7d4e", "#a83a44", "#2a6e7f", "#c9973f"], -1);
  g.jar(556, 238, 26, 46, "rgba(200,230,235,0.45)", "#b84a7a");
  // Blueprint poster with a catalogue number that changes.
  g.roundRect(40, 258, 104, 62, 4, "#274d6e");
  g.ring(72, 289, 20, "rgba(220,240,255,0.8)", 2);
  g.ring(72, 289, 11, "rgba(220,240,255,0.55)", 2);
  g.line(72, 289, 86, 276, "rgba(220,240,255,0.8)", 2);
  g.text(v("poster", "No. 7", "No. 9"), 118, 282, 19, "#dcefff");
  g.line(100, 300, 136, 300, "rgba(220,240,255,0.6)", 2);
  g.line(100, 309, 128, 309, "rgba(220,240,255,0.45)", 2);
  // Gear cluster on the right wall; the brass gear turns copper.
  const gear = (x, y, r, teeth, color, rot) => {
    for (let i = 0; i < teeth; i++) {
      const a = rot + (i * Math.PI * 2) / teeth;
      g.rect(x + Math.cos(a) * r - 4, y + Math.sin(a) * r - 4, 8, 8, color);
    }
    g.circle(x, y, r, color);
    g.circle(x, y, r * 0.55, "#173a3a");
    g.circle(x, y, r * 0.24, color);
  };
  gear(468, 292, 30, 10, v("gear", "#d9a441", "#b85c38"), 0.2);
  gear(524, 272, 21, 8, "#9aa5ad", 0.7);
  gear(516, 318, 16, 8, "#c9973f", 0.1);
  // Tall pendulum clock on the left; the bob changes shape.
  g.roundRect(216, 196, 52, 252, 8, "#4a2c14");
  g.circle(242, 228, 21, "#f3e6c8");
  g.line(242, 228, 252, 218, "#2a1a08", 3);
  g.line(242, 228, 236, 242, "#2a1a08", 2);
  g.roundRect(228, 258, 28, 150, 6, "#2a1c10");
  g.line(242, 262, 232, 382, "#c9973f", 3);
  if (v("bob", "round", "star") === "round") g.circle(231, 392, 14, "#e8b84b");
  else g.star(231, 392, 17, "#e8b84b");
  g.rect(210, 444, 64, 10, "#3a2210");
  // Rainy window on the right with a moon behind glass.
  g.roundRect(330, 196, 58, 150, 26, "#16283e");
  g.scatterStars(336, 204, 46, 130, 26, "rgba(230,240,255,0.8)", 1.2);
  g.circle(366, 226, 13, "#f7e8b8");
  g.circle(360, 222, 11, "#16283e");
  for (let i = 0; i < 16; i++) {
    const rx = 336 + g.rng() * 46, ry = 206 + g.rng() * 128;
    g.line(rx, ry, rx - 3, ry + 12, "rgba(170,210,240,0.55)", 2);
  }
  g.stroke("#5a3a14", 5); g.c.strokeRect(330, 196, 58, 150);
  g.line(359, 196, 359, 346, "#5a3a14", 4);
  // Workbench with tools, lamp (shade colour changes) and a spare key.
  g.rect(150, 402, 320, 16, "#6e4a22");
  g.rect(164, 418, 14, 62, "#4a2c14");
  g.rect(442, 418, 14, 62, "#4a2c14");
  g.rect(150, 452, 320, 8, "#54371a");
  g.line(196, 402, 214, 348, "#2a2a32", 6);
  g.line(214, 348, 240, 336, "#2a2a32", 6);
  g.poly([[228, 322], [268, 334], [252, 362], [218, 350]], v("lamp", "#2a9d8f", "#e86aa8"));
  g.glow(244, 356, 66, "rgba(255,220,150,0.4)");
  g.circle(244, 354, 8, "#ffe9bb");
  shelfClock(316, 378, 23, "#f3e6c8", 4.4);
  gear(368, 384, 15, 8, "#c9973f", 0.4);
  gear(396, 392, 11, 7, "#9aa5ad", 0.9);
  g.line(272, 398, 300, 388, "#b8c4cc", 4);
  g.line(420, 398, 448, 386, "#b8c4cc", 4);
  g.circle(452, 384, 7, "none");
  g.ring(452, 384, 8, "#b8c4cc", 3);
  for (let i = 0; i < 5; i++) g.circle(282 + i * 13, 404 - (i % 2) * 5, 3.4, "#e8b84b");
  if (v("key", true, false)) {
    g.ring(128, 372, 10, "#e8b84b", 4);
    g.line(128, 382, 128, 408, "#e8b84b", 5);
    g.line(128, 400, 140, 400, "#e8b84b", 4);
    g.line(128, 408, 138, 408, "#e8b84b", 4);
    g.circle(128, 356, 4, "#c9973f");
  }
  g.cat(516, 462, 0.95, "#10181c", "#a8e6b0", true);
  g.bulbString(196, 44, 404, 44, 26, 7, ["#ffd97a", "#ffb35c"]);
}

LR.SCENES.push({
  id: "lantern-row", name: "Lantern Row", place: "the night market",
  seed: 1103, seconds: 100, draw: drawLanternRow,
  diffs: [
    { id: "lantern", x: 62, y: 128, r: 36, label: "the big lantern changed colour" },
    { id: "moon", x: 516, y: 62, r: 34, label: "the moon's shadow flipped" },
    { id: "awning", x: 300, y: 234, r: 40, label: "the noodle stall awning changed colour" },
    { id: "sign", x: 300, y: 288, r: 38, label: "the sign lost its final S" },
    { id: "oranges", x: 186, y: 366, r: 30, label: "an orange went missing" },
    { id: "jar", x: 368, y: 342, r: 28, label: "a sauce jar vanished" },
    { id: "cat", x: 512, y: 458, r: 34, label: "the cat's tail curls the other way" },
  ],
});
LR.SCENES.push({
  id: "clockmaker", name: "The Clockmaker", place: "the workshop",
  seed: 2207, seconds: 95, draw: drawClockmaker,
  diffs: [
    { id: "clock", x: 300, y: 118, r: 44, label: "the grand clock tells another time" },
    { id: "book", x: 92, y: 216, r: 30, label: "a book is missing from the shelf" },
    { id: "poster", x: 118, y: 282, r: 30, label: "the blueprint number changed" },
    { id: "gear", x: 468, y: 292, r: 38, label: "the brass gear turned copper" },
    { id: "bob", x: 231, y: 392, r: 28, label: "the pendulum bob became a star" },
    { id: "lamp", x: 242, y: 340, r: 34, label: "the lamp shade changed colour" },
    { id: "key", x: 128, y: 388, r: 30, label: "the spare key is gone" },
  ],
});
