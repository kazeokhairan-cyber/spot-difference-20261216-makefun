// scenes-atelier.js — Scene 3 "The Observatory" (rooftop telescopes) and
// Scene 4 "The Glasshouse" (botanical garden). Same variant contract:
// v(id, plain, changed) paints the changed version only on panel B.
"use strict";

// ---------------------------------------------------------------- scene 3
function drawObservatory(g, v) {
  const W = LR.PANEL_W, H = LR.PANEL_H;
  g.gradient(0, 0, W, H, [[0, "#0a1030"], [0.55, "#1a2450"], [0.8, "#2c2a58"], [1, "#181430"]]);
  g.scatterStars(0, 0, W, 400, 260, "rgba(240,244,255,0.9)", 1.8);
  // Constellations joined by faint lines; one star joins/leaves the Plough.
  const plough = [[70, 92], [112, 78], [152, 88], [188, 70], [226, 92], [262, 84], [292, 108]];
  g.c.beginPath();
  plough.forEach(([px, py], i) => (i ? g.c.lineTo(px, py) : g.c.moveTo(px, py)));
  g.c.strokeStyle = "rgba(160,190,255,0.4)"; g.c.lineWidth = 1.6; g.c.stroke();
  plough.forEach(([px, py], i) => {
    if (i === 3 && v("constellation", true, false) === false) return;
    g.sparkle(px, py, 9, "#ffe9bb");
    g.circle(px, py, 3, "#fff7dd");
  });
  const lyra = [[452, 66], [486, 92], [520, 80], [500, 122], [466, 118]];
  g.c.beginPath();
  lyra.forEach(([px, py], i) => (i ? g.c.lineTo(px, py) : g.c.moveTo(px, py)));
  g.c.closePath();
  g.c.strokeStyle = "rgba(160,190,255,0.35)"; g.c.lineWidth = 1.6; g.c.stroke();
  lyra.forEach(([px, py]) => { g.sparkle(px, py, 7, "#cfe0ff"); g.circle(px, py, 2.4, "#ffffff"); });
  // Comet with a tail that points the other way.
  const cometDir = v("comet", 1, -1);
  for (let i = 0; i < 7; i++) {
    g.ellipse(392 - cometDir * i * 17, 150 - i * 7, 26 - i * 3, 6 - i * 0.6,
      "rgba(150,220,255," + (0.34 - i * 0.04) + ")", cometDir * -0.38);
  }
  g.glow(392, 150, 44, "rgba(170,225,255,0.5)");
  g.circle(392, 150, 11, "#eaf7ff");
  g.circle(388, 146, 4, "#ffffff");
  // Moon-phase banner across the top.
  g.rect(196, 14, 208, 40, "#241a44");
  g.stroke("#c9973f", 2); g.c.strokeRect(196, 14, 208, 40);
  for (let i = 0; i < 5; i++) {
    const mx = 224 + i * 38;
    g.circle(mx, 34, 13, "#f7e8b8");
    if (i !== 2) g.circle(mx + (i - 2) * 6, 34, 12, "#241a44");
    if (i === 2 && v("phase", "full", "ringed") === "ringed") g.ring(mx, 34, 17, "#9adbe8", 3);
  }
  // Distant rooftops and chimneys with smoke curls.
  g.poly([[0, 402], [90, 356], [190, 402], [300, 362], [410, 402], [510, 358], [600, 402], [600, 452], [0, 452]], "#14102c");
  for (let i = 0; i < 26; i++) {
    if (g.rng() > 0.35) g.rect(14 + g.rng() * 560, 398 + g.rng() * 40, 11, 14, g.pick(["#ffca7a", "#ffe9bb", "#9adbe8"]));
  }
  for (const chx of [120, 470]) {
    g.rect(chx, 330, 20, 44, "#1d1638");
    for (let i = 0; i < 4; i++) g.circle(chx + 10 + i * 7, 322 - i * 15, 8 + i * 3, "rgba(200,200,230,0.20)");
  }
  // Two domes; the right dome's shutter slit opens wider.
  const dome = (cx, baseY, r, slit) => {
    g.rect(cx - r, baseY, r * 2, 96, "#3a3468");
    for (let i = 0; i < 4; i++) g.rect(cx - r + 14 + i * (r * 2 - 28) / 3, baseY + 30, 15, 24, "#ffca7a");
    g.c.beginPath(); g.c.arc(cx, baseY, r, Math.PI, 0); g.c.closePath();
    g.c.fillStyle = "#5a5494"; g.c.fill();
    for (let i = -2; i <= 2; i++) {
      g.c.beginPath(); g.c.arc(cx, baseY, r - Math.abs(i) * 4, Math.PI, 0);
      g.c.strokeStyle = "rgba(20,16,48,0.5)"; g.c.lineWidth = 2; g.c.stroke();
    }
    g.rect(cx - slit / 2, baseY - r, slit, r, "#14102c");
    g.rect(cx - r, baseY + 58, r * 2, 6, "rgba(20,16,48,0.45)");
    g.roundRect(cx - 15, baseY + 62, 30, 34, 13, "#241d4a");
    g.circle(cx + 8, baseY + 80, 3, "#ffd97a");
    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue;
      g.c.beginPath();
      g.c.ellipse(cx, baseY, Math.abs(i) * r * 0.26, r, 0, Math.PI, 0);
      g.c.strokeStyle = "rgba(20,16,48,0.35)"; g.c.lineWidth = 2; g.c.stroke();
    }
    g.circle(cx, baseY - r - 4, 6, "#ffd97a");
    g.line(cx, baseY - r - 4, cx, baseY - r - 22, "#c9973f", 3);
  };
  dome(112, 356, 78, 20);
  dome(488, 356, 78, v("shutter", 20, 40));
  // Big brass telescope on a tripod, centre stage; its finder scope vanishes.
  g.line(300, 392, 252, 486, "#4a3418", 9);
  g.line(300, 392, 348, 486, "#4a3418", 9);
  g.line(300, 392, 300, 492, "#4a3418", 9);
  g.circle(300, 388, 17, "#6e4a22");
  g.c.save();
  g.c.translate(300, 372); g.c.rotate(-0.62);
  g.roundRect(-118, -17, 236, 34, 15, "#b8862e");
  g.roundRect(-118, -17, 236, 13, 7, "#e8b84b");
  g.rect(-30, -20, 12, 40, "#6e4a22");
  g.rect(58, -20, 12, 40, "#6e4a22");
  g.ellipse(118, 0, 9, 17, "#8a5c14");
  g.ellipse(120, 0, 5, 12, "#9adbe8");
  g.roundRect(-140, -8, 24, 16, 6, "#4a3418");
  if (v("finder", true, false)) {
    g.roundRect(18, -34, 84, 13, 6, "#8a5c14");
    g.ellipse(102, -27, 4, 6, "#9adbe8");
    g.rect(34, -22, 6, 8, "#4a3418");
    g.rect(78, -22, 6, 8, "#4a3418");
  }
  g.c.restore();
  // Star-chart table with charts, lantern and an astrolabe.
  g.rect(196, 452, 208, 14, "#5a3a14");
  g.rect(210, 466, 12, 58, "#4a2c14");
  g.rect(378, 466, 12, 58, "#4a2c14");
  g.roundRect(222, 420, 76, 34, 3, "#f3e6c8");
  g.ring(248, 437, 13, "#6e4a22", 2);
  g.ring(248, 437, 7, "#6e4a22", 1.6);
  g.sparkle(278, 430, 6, "#b8862e");
  g.line(262, 446, 290, 446, "rgba(110,74,34,0.6)", 2);
  g.roundRect(308, 426, 62, 28, 3, "#e8dcc0");
  g.text(v("chart", "ORION", "LYRA"), 339, 441, 14, "#4a3418");
  g.lantern(196, 428, 15, v("tableLantern", "#e8a13c", "#e86aa8"), "#9c5410");
  if (v("astrolabe", true, false)) {
    g.ring(392, 436, 15, "#e8b84b", 4);
    g.line(392, 421, 392, 451, "#e8b84b", 3);
    g.line(377, 436, 407, 436, "#e8b84b", 3);
  }
  // Rooftop floor, crates of lenses, the astronomer's cat and a second scope.
  g.gradient(0, 452, W, 88, [[0, "#2c2450"], [1, "#1a1436"]]);
  for (let i = 0; i < 12; i++) g.line(i * 52, 452, i * 52 - 26, 540, "rgba(0,0,0,0.3)", 3);
  g.crate(28, 478, 58, 46, "#6e4a22");
  g.ring(57, 470, 15, "#9adbe8", 5);
  g.crate(508, 484, 62, 42, "#6e4a22");
  g.cat(540, 470, 0.95, "#0e0a20", "#9adbe8", true);
  g.c.save();
  g.c.translate(96, 440); g.c.rotate(-0.9);
  g.roundRect(-52, -9, 104, 18, 8, "#7a6ab0");
  g.ellipse(52, 0, 5, 9, "#9adbe8");
  g.c.restore();
  g.line(96, 448, 76, 500, "#3a2c50", 6);
  g.line(96, 448, 118, 500, "#3a2c50", 6);
  g.bulbString(20, 250, 580, 250, 34, 13, ["#ffd97a", "#9adbe8", "#ffb3d9"]);
}

// ---------------------------------------------------------------- scene 4
function drawGlasshouse(g, v) {
  const W = LR.PANEL_W, H = LR.PANEL_H;
  g.gradient(0, 0, W, H, [[0, "#bfe3d8"], [0.5, "#dff0dc"], [1, "#b9d9ae"]]);
  // Glass panes and arched ribs.
  for (let i = 0; i <= 6; i++) g.line(i * 100, 0, i * 100, 470, "rgba(70,110,95,0.35)", 3);
  for (let i = 0; i <= 4; i++) g.line(0, i * 92, W, i * 92, "rgba(70,110,95,0.28)", 3);
  for (const cx of [100, 300, 500]) {
    g.c.beginPath(); g.c.arc(cx, 300, 190, Math.PI, 0);
    g.c.strokeStyle = "rgba(52,92,76,0.55)"; g.c.lineWidth = 6; g.c.stroke();
  }
  g.scatterStars(0, 0, W, 300, 60, "rgba(255,255,240,0.5)", 1.3);
  g.glow(516, 66, 90, "rgba(255,240,170,0.55)");
  g.circle(516, 66, 30, "#ffe89a");
  // Distant tree canopy seen through the glass.
  for (let i = 0; i < 22; i++) {
    g.circle(g.rng() * W, 120 + g.rng() * 130, 26 + g.rng() * 34,
      g.pick(["rgba(90,150,90,0.35)", "rgba(70,130,80,0.32)", "rgba(120,170,100,0.3)"]));
  }
  // Hanging baskets; one basket's flowers change colour.
  const basket = (x, y, flower) => {
    g.line(x, 0, x - 26, y, "rgba(60,70,50,0.8)", 2);
    g.line(x, 0, x + 26, y, "rgba(60,70,50,0.8)", 2);
    g.line(x, 0, x, y, "rgba(60,70,50,0.8)", 2);
    g.poly([[x - 34, y], [x + 34, y], [x + 22, y + 30], [x - 22, y + 30]], "#8a5c2a");
    for (let i = 0; i < 9; i++) {
      const lx = x - 30 + g.rng() * 60, ly = y - 6 - g.rng() * 18;
      g.ellipse(lx, ly, 11, 6, g.pick(["#3e8f4e", "#57a85e", "#2f7d42"]), g.rng() * 3);
    }
    for (let i = 0; i < 6; i++) {
      const fx = x - 28 + g.rng() * 56, fy = y - 10 - g.rng() * 16;
      for (let p = 0; p < 5; p++) {
        const a = (p * Math.PI * 2) / 5;
        g.circle(fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 4.4, flower);
      }
      g.circle(fx, fy, 3.2, "#ffd97a");
    }
    for (let i = 0; i < 4; i++) {
      const vx = x - 26 + i * 17;
      g.c.beginPath(); g.c.moveTo(vx, y + 26);
      g.c.quadraticCurveTo(vx + 8, y + 52, vx - 4, y + 74);
      g.c.strokeStyle = "#3e8f4e"; g.c.lineWidth = 3; g.c.stroke();
      g.ellipse(vx - 4, y + 76, 8, 4.5, "#57a85e", 0.6);
    }
  };
  basket(92, 96, "#e86aa8");
  basket(300, 70, v("basket", "#e86aa8", "#7a6ae8"));
  basket(492, 104, "#f28c3c");
  // A leafy plant in a terracotta pot; drawn at several spots.
  const pottedPlant = (x, y, s, pot, leafCols, flowers) => {
    g.poly([[x - 26 * s, y], [x + 26 * s, y], [x + 19 * s, y + 40 * s], [x - 19 * s, y + 40 * s]], pot);
    g.rect(x - 29 * s, y - 8 * s, 58 * s, 11 * s, pot);
    g.rect(x - 29 * s, y - 8 * s, 58 * s, 4 * s, "rgba(255,255,255,0.25)");
    for (let i = 0; i < 11; i++) {
      const a = -Math.PI / 2 + (i - 5) * 0.34 + g.rng() * 0.14;
      const len = (44 + g.rng() * 30) * s;
      const tx = x + Math.cos(a) * len, ty = y - 8 * s + Math.sin(a) * len;
      g.line(x, y - 8 * s, tx, ty, "#2f6e3a", 3 * s);
      g.ellipse(tx, ty, 15 * s, 7 * s, leafCols[i % leafCols.length], a);
    }
    if (flowers) for (let i = 0; i < flowers; i++) {
      const fx = x + (g.rng() - 0.5) * 64 * s, fy = y - (34 + g.rng() * 40) * s;
      g.circle(fx, fy, 6 * s, "#e86aa8");
      g.circle(fx, fy, 2.6 * s, "#ffd97a");
    }
  };
  // Benches with rows of pots.
  for (const by of [330, 446]) {
    g.rect(16, by, 568, 12, "#7a5a34");
    g.rect(30, by + 12, 12, 44, "#5f4426");
    g.rect(558, by + 12, 12, 44, "#5f4426");
    for (let i = 0; i < 7; i++) g.line(24 + i * 84, by + 2, 24 + i * 84, by + 10, "rgba(40,26,10,0.5)", 3);
  }
  pottedPlant(66, 292, 0.95, "#c96a44", ["#3e8f4e", "#57a85e", "#2f7d42"], 3);
  pottedPlant(168, 296, 0.85, "#2a7f8f", ["#57a85e", "#3e8f4e"], 0);
  pottedPlant(268, 288, 1.0, "#c96a44", ["#2f7d42", "#6ab86e", "#3e8f4e"], 4);
  pottedPlant(372, 296, 0.85, "#7a5fd0", ["#3e8f4e", "#57a85e"], 2);
  pottedPlant(472, 290, 0.95, v("pot", "#c96a44", "#3a6ea8"), ["#57a85e", "#2f7d42"], 0);
  pottedPlant(552, 300, 0.8, "#3e7d8f", ["#3e8f4e", "#6ab86e"], 3);
  pottedPlant(80, 408, 0.9, "#8a5c8f", ["#57a85e", "#3e8f4e"], 2);
  pottedPlant(196, 412, 0.82, "#c96a44", ["#3e8f4e", "#2f7d42"], 0);
  pottedPlant(430, 410, 0.88, "#2a7f8f", ["#6ab86e", "#3e8f4e"], 3);
  pottedPlant(536, 414, 0.8, "#c96a44", ["#3e8f4e", "#57a85e"], 0);
  // Cactus corner; the tall cactus grows a flower / loses an arm.
  const cactus = (x, y, s, armSide, bloom) => {
    g.poly([[x - 20 * s, y], [x + 20 * s, y], [x + 15 * s, y + 30 * s], [x - 15 * s, y + 30 * s]], "#b85c38");
    g.roundRect(x - 11 * s, y - 74 * s, 22 * s, 76 * s, 11 * s, "#3e8f5e");
    if (armSide !== 0) {
      g.roundRect(x + armSide * 20 * s - 7 * s, y - 52 * s, 14 * s, 34 * s, 7 * s, "#3e8f5e");
      g.rect(x + Math.min(0, armSide * 20 * s) * s, y - 34 * s, 22 * s, 12 * s, "#3e8f5e");
    }
    for (let i = 0; i < 8; i++) g.circle(x + (g.rng() - 0.5) * 14 * s, y - g.rng() * 66 * s, 1.7, "#dff0dc");
    if (bloom) { g.circle(x, y - 80 * s, 8 * s, "#e86aa8"); g.circle(x, y - 80 * s, 3.4 * s, "#ffd97a"); }
  };
  cactus(312, 414, 1.0, v("cactus", 1, 0), v("cactusBloom", false, true));
  // Fountain centre-bottom with arcs of water; a frog sits on the rim.
  g.ellipse(300, 512, 108, 24, "#7fa8b8");
  g.ellipse(300, 506, 108, 24, "#a8cdd8");
  g.ellipse(300, 506, 88, 17, "#cdeaf2");
  g.rect(288, 462, 24, 42, "#8fb4c0");
  g.ellipse(300, 462, 40, 11, "#a8cdd8");
  for (let i = -2; i <= 2; i++) {
    g.c.beginPath(); g.c.moveTo(300, 452);
    g.c.quadraticCurveTo(300 + i * 34, 428, 300 + i * 52, 500);
    g.c.strokeStyle = "rgba(120,190,220,0.75)"; g.c.lineWidth = 3.4; g.c.stroke();
  }
  g.circle(300, 448, 8, "#eaf7ff");
  if (v("frog", true, false)) {
    g.ellipse(392, 498, 15, 10, "#57a85e");
    g.circle(384, 488, 5.5, "#57a85e"); g.circle(398, 488, 5.5, "#57a85e");
    g.circle(384, 487, 2.4, "#17301c"); g.circle(398, 487, 2.4, "#17301c");
    g.ellipse(391, 502, 9, 5, "#dff0c8");
  }
  // Butterflies; one changes colour, the watering can swaps sides of its spout.
  const butterfly = (x, y, wing) => {
    g.ellipse(x - 11, y - 6, 12, 8, wing, -0.6);
    g.ellipse(x + 11, y - 6, 12, 8, wing, 0.6);
    g.ellipse(x - 9, y + 7, 9, 6, wing, 0.5);
    g.ellipse(x + 9, y + 7, 9, 6, wing, -0.5);
    g.ellipse(x, y, 3.4, 11, "#2c2438");
    g.line(x, y - 10, x - 8, y - 20, "#2c2438", 2);
    g.line(x, y - 10, x + 8, y - 20, "#2c2438", 2);
    g.circle(x - 11, y - 6, 3.4, "rgba(255,255,255,0.75)");
    g.circle(x + 11, y - 6, 3.4, "rgba(255,255,255,0.75)");
  };
  butterfly(150, 196, v("butterfly", "#e86aa8", "#3ca8d8"));
  butterfly(452, 176, "#f2a13c");
  butterfly(352, 238, "#8a6ae8");
  const canDir = v("can", 1, -1);
  g.roundRect(96, 478, 52, 40, 8, "#2a8f7f");
  g.poly([[96 + (canDir > 0 ? 52 : 0), 490], [96 + (canDir > 0 ? 88 : -36), 466],
          [96 + (canDir > 0 ? 94 : -42), 476], [96 + (canDir > 0 ? 52 : 0), 504]], "#2a8f7f");
  g.ellipse(96 + (canDir > 0 ? 92 : -40), 470, 9, 6, "#1f6e60", canDir * 0.7);
  g.c.beginPath(); g.c.arc(122, 478, 20, Math.PI, 0);
  g.c.strokeStyle = "#1f6e60"; g.c.lineWidth = 6; g.c.stroke();
  g.text("FERNS", 122, 500, 13, "#dff0dc");
  g.sign(508, 250, 104, 32, "#2f5e46", "#c9973f", v("sign", "ORCHIDS", "ORCHID"), "#eaffea", 17);
  g.cat(64, 512, 0.8, "#4a3a30", "#a8e6b0", false);
}

LR.SCENES.push({
  id: "observatory", name: "The Observatory", place: "the rooftop",
  seed: 3313, seconds: 90, draw: drawObservatory,
  diffs: [
    { id: "constellation", x: 188, y: 70, r: 28, label: "a star left the constellation" },
    { id: "comet", x: 392, y: 150, r: 36, label: "the comet's tail swung round" },
    { id: "phase", x: 300, y: 34, r: 28, label: "the full moon gained a ring" },
    { id: "shutter", x: 488, y: 316, r: 36, label: "the dome shutter opened wider" },
    { id: "finder", x: 334, y: 315, r: 34, label: "the finder scope is missing" },
    { id: "chart", x: 339, y: 441, r: 34, label: "the star chart was relabelled" },
    { id: "astrolabe", x: 392, y: 436, r: 28, label: "the astrolabe is missing" },
    { id: "tableLantern", x: 196, y: 428, r: 28, label: "the table lantern turned pink" },
  ],
});
LR.SCENES.push({
  id: "glasshouse", name: "The Glasshouse", place: "the botanical garden",
  seed: 4417, seconds: 90, draw: drawGlasshouse,
  diffs: [
    { id: "basket", x: 300, y: 58, r: 40, label: "the hanging flowers turned violet" },
    { id: "butterfly", x: 150, y: 196, r: 30, label: "the butterfly changed colour" },
    { id: "cactus", x: 340, y: 380, r: 34, label: "the cactus lost an arm" },
    { id: "cactusBloom", x: 312, y: 334, r: 28, label: "the cactus bloomed" },
    { id: "frog", x: 392, y: 496, r: 30, label: "the frog hopped away" },
    { id: "can", x: 140, y: 492, r: 40, label: "the watering can turned around" },
    { id: "sign", x: 508, y: 250, r: 38, label: "the orchid sign lost its S" },
    { id: "pot", x: 472, y: 308, r: 32, label: "a terracotta pot turned blue" },
  ],
});
