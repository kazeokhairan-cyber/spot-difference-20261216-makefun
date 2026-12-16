// scenes-fair.js — Scene 5 "The Puppet Theatre" and Scene 6
// "The Midnight Bakery", the two hardest hunts. Variant contract as
// before: v(id, plain, changed) paints the change only on panel B.
"use strict";

// ---------------------------------------------------------------- scene 5
function drawPuppetTheatre(g, v) {
  const W = LR.PANEL_W, H = LR.PANEL_H;
  g.gradient(0, 0, W, H, [[0, "#2c1a3e"], [0.6, "#3e2450"], [1, "#241430"]]);
  g.scatterStars(0, 0, W, 430, 60, "rgba(255,225,180,0.10)", 1.4);
  // Painted backdrop: a storybook castle hill.
  g.roundRect(86, 66, 428, 330, 10, "#7fb2d9");
  g.gradient(86, 66, 428, 330, [[0, "#8fc3e8"], [0.65, "#cfe8d8"], [1, "#8fbf7a"]]);
  g.scatterStars(96, 76, 408, 120, 34, "rgba(255,255,255,0.65)", 1.3);
  g.circle(452, 116, 26, "#ffd97a");
  g.glow(452, 116, 62, "rgba(255,220,130,0.5)");
  for (const [clx, cly] of [[150, 112], [268, 92], [380, 140]]) {
    g.ellipse(clx, cly, 34, 15, "rgba(255,255,255,0.92)");
    g.ellipse(clx + 24, cly + 5, 26, 12, "rgba(255,255,255,0.85)");
    g.ellipse(clx - 26, cly + 6, 24, 11, "rgba(255,255,255,0.85)");
  }
  g.poly([[86, 396], [210, 268], [360, 396]], "#6aa85e");
  g.poly([[260, 396], [420, 282], [514, 396]], "#7fbc6e");
  // Castle with towers; one tower flag changes, one window darkens.
  g.rect(252, 238, 96, 118, "#d8cfc0");
  g.rect(232, 208, 40, 148, "#c9bda6");
  g.rect(328, 208, 40, 148, "#c9bda6");
  g.poly([[228, 210], [252, 164], [276, 210]], "#b84a5e");
  g.poly([[324, 210], [348, 164], [372, 210]], "#b84a5e");
  g.poly([[246, 240], [300, 196], [354, 240]], "#a83a4e");
  g.line(252, 164, 252, 138, "#4a3418", 3);
  g.poly([[252, 138], [252, 154], [274, 146]], v("flag", "#e0453a", "#2a9d8f"));
  g.line(348, 164, 348, 138, "#4a3418", 3);
  g.poly([[348, 138], [348, 154], [370, 146]], "#f2a13c");
  for (const [wx, wy] of [[246, 248], [342, 248], [288, 262], [288, 296]]) {
    const dark = wx === 342 && v("window", false, true);
    g.roundRect(wx, wy, 16, 24, 7, dark ? "#3a3448" : "#ffe9a8");
    g.line(wx + 8, wy, wx + 8, wy + 24, "rgba(90,60,30,0.6)", 2);
  }
  g.roundRect(284, 316, 32, 40, 14, "#6e4a22");
  g.circle(308, 338, 3.4, "#ffd97a");
  for (let i = 0; i < 26; i++) {
    const fx = 100 + g.rng() * 400, fy = 336 + g.rng() * 52;
    g.circle(fx, fy, 3.6, g.pick(["#e86aa8", "#ffd97a", "#ffffff", "#b48ae8"]));
    g.line(fx, fy + 3, fx, fy + 10, "#3e7d42", 2);
  }
  // Stage floor boards and footlights.
  g.rect(60, 396, 480, 66, "#7a5228");
  for (let i = 0; i < 12; i++) g.line(60 + i * 40, 396, 60 + i * 40, 462, "rgba(40,24,8,0.55)", 3);
  for (let i = 0; i < 9; i++) {
    const fx = 92 + i * 52;
    const dark = i === 6 && v("footlight", false, true);
    if (!dark) g.glow(fx, 452, 30, "rgba(255,205,110,0.5)");
    g.circle(fx, 452, 9, dark ? "#5a4a3a" : "#ffe9bb");
    g.ellipse(fx, 462, 12, 5, "#4a3418");
  }
  // Velvet curtains with folds, gold trim and tiebacks.
  const curtain = (side) => {
    const x0 = side < 0 ? 0 : W;
    for (let i = 0; i < 7; i++) {
      const cx = x0 + side * (14 + i * 15);
      g.poly([[cx, 0], [cx + side * 16, 0], [cx + side * (10 + i * 3), 470], [cx - side * 4, 470]],
        i % 2 ? "#8f2438" : "#a82c44");
    }
    g.poly([[x0, 0], [x0 + side * 150, 0], [x0 + side * 96, 66], [x0, 96]], "#7d1f31");
    for (let i = 0; i < 8; i++) {
      g.circle(x0 + side * (12 + i * 13), 60 + i * 5, 5, "#e8b84b");
    }
    g.ellipse(x0 + side * 66, 330, 30, 12, "#e8b84b", side * 0.5);
    g.circle(x0 + side * 88, 344, 8, "#c9973f");
  };
  curtain(-1); curtain(1);
  g.rect(0, 0, W, 34, "#7d1f31");
  for (let i = 0; i < 20; i++) g.circle(16 + i * 30, 36, 11, i % 2 ? "#8f2438" : "#a82c44");
  for (let i = 0; i < 20; i++) g.circle(16 + i * 30, 47, 3.4, "#e8b84b");
  g.sign(300, 18, 210, 30, "#3e2450", "#e8b84b", v("marquee", "THE PUPPET SHOW", "THE PUPPET SHOW!"), "#ffd97a", 16);
  // Marionettes on strings: a knight, a dragon and a jester.
  const puppet = (x, y, body, hat, kind) => {
    for (const dx of [-16, 0, 16]) g.line(x + dx, 34, x + dx * 0.8, y - 26, "rgba(240,235,220,0.55)", 1.4);
    g.circle(x, y - 34, 15, "#f2c9a0");
    if (kind === "knight") {
      g.poly([[x - 16, y - 40], [x + 16, y - 40], [x + 10, y - 66], [x - 10, y - 66]], "#b8c4cc");
      g.rect(x - 3, y - 82, 6, 18, "#e0453a");
      g.roundRect(x - 17, y - 20, 34, 46, 8, body);
      g.poly([[x + 20, y - 14], [x + 42, y - 6], [x + 42, y + 24], [x + 31, y + 36], [x + 20, y + 24]], "#c9973f");
      g.star(x + 31, y + 8, 8, "#a83a4e");
      g.line(x - 17, y - 12, x - 40, y + 8, body, 9);
      g.line(x - 40, y + 8, x - 58, y - 22, "#dfe8ee", 5);
    } else if (kind === "jester") {
      for (const dx of [-14, 0, 14]) {
        g.poly([[x + dx - 7, y - 44], [x + dx + 7, y - 44], [x + dx * 1.5, y - 70]], hat);
        g.circle(x + dx * 1.5, y - 72, 5, "#ffd97a");
      }
      g.roundRect(x - 16, y - 20, 32, 44, 9, body);
      g.circle(x, y - 4, 5, "#ffd97a"); g.circle(x, y + 12, 5, "#ffd97a");
      g.line(x - 16, y - 10, x - 38, y - 30, body, 9);
      g.line(x + 16, y - 10, x + 38, y + 14, body, 9);
      g.star(x - 42, y - 36, 9, "#ffd97a");
    }
    g.line(x - 8, y + 26, x - 14, y + 58, "#3a2c50", 9);
    g.line(x + 8, y + 26, x + 16, y + 58, "#3a2c50", 9);
    g.ellipse(x - 16, y + 62, 10, 5, "#241430");
    g.ellipse(x + 18, y + 62, 10, 5, "#241430");
    g.circle(x - 5, y - 36, 2.2, "#241430");
    g.circle(x + 5, y - 36, 2.2, "#241430");
    g.c.beginPath(); g.c.arc(x, y - 30, 6, 0.25, Math.PI - 0.25);
    g.c.strokeStyle = "#8a4a3a"; g.c.lineWidth = 2.2; g.c.stroke();
  };
  puppet(168, 330, "#3a6ea8", "#e8b84b", "knight");
  puppet(438, 336, v("jester", "#7a4fd0", "#2a9d8f"), "#e0453a", "jester");
  // Dragon puppet centre; its belly scales / horn count changes.
  const dx = 304, dy = 322;
  for (const ox of [-30, 0, 34]) g.line(dx + ox, 34, dx + ox * 0.9, dy - 52, "rgba(240,235,220,0.55)", 1.4);
  g.poly([[dx - 8, dy - 26], [dx - 78, dy - 84], [dx - 58, dy - 18], [dx - 92, dy - 34], [dx - 40, dy + 8]], "#3e9d6e");
  g.poly([[dx + 8, dy - 26], [dx + 78, dy - 84], [dx + 58, dy - 18], [dx + 92, dy - 34], [dx + 40, dy + 8]], "#357f5a");
  g.ellipse(dx, dy + 6, 34, 46, "#43a873");
  g.ellipse(dx, dy + 16, 20, 34, v("dragonBelly", "#f2e2a8", "#f2b8c9"));
  for (let i = 0; i < 4; i++) g.line(dx - 16, dy - 4 + i * 15, dx + 16, dy - 4 + i * 15, "rgba(140,110,40,0.55)", 3);
  g.circle(dx, dy - 52, 24, "#43a873");
  g.ellipse(dx + 16, dy - 44, 17, 11, "#57bc85");
  g.circle(dx + 26, dy - 48, 3, "#1d4028");
  g.circle(dx - 4, dy - 58, 4.4, "#17301c");
  g.circle(dx - 5, dy - 59, 1.6, "#ffffff");
  const horns = v("horns", 2, 1);
  g.poly([[dx - 16, dy - 70], [dx - 8, dy - 70], [dx - 18, dy - 92]], "#f2e2a8");
  if (horns === 2) g.poly([[dx + 4, dy - 74], [dx + 12, dy - 72], [dx + 8, dy - 94]], "#f2e2a8");
  for (let i = 0; i < 3; i++) g.poly([[dx - 26 + i * 4, dy - 34 + i * 22], [dx - 40 + i * 4, dy - 22 + i * 22], [dx - 24 + i * 4, dy - 12 + i * 22]], "#2f7d52");
  g.line(dx - 30, dy + 34, dx - 66, dy + 66, "#43a873", 13);
  g.poly([[dx - 66, dy + 66], [dx - 88, dy + 52], [dx - 84, dy + 78]], "#357f5a");
  // Audience silhouettes along the bottom; one child raises a hand / not.
  g.rect(0, 462, W, 78, "#170e26");
  for (let i = 0; i < 11; i++) {
    const ax = 34 + i * 54, ay = 512 + (i % 2) * 10;
    g.circle(ax, ay - 26, 17, "#0e0819");
    g.ellipse(ax, ay + 16, 26, 22, "#0e0819");
    if (i === 5 && v("audience", true, false)) {
      g.line(ax + 18, ay + 2, ax + 34, ay - 40, "#0e0819", 11);
      g.circle(ax + 36, ay - 44, 8, "#0e0819");
    }
  }
  g.bunting(120, 56, 480, 56, 30, ["#e0453a", "#f2c14e", "#2a9d8f", "#e86aa8"], 9);
}

// ---------------------------------------------------------------- scene 6
function drawMidnightBakery(g, v) {
  const W = LR.PANEL_W, H = LR.PANEL_H;
  g.gradient(0, 0, W, H, [[0, "#3a2438"], [0.7, "#4a2c3a"], [1, "#2e1a28"]]);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) {
    g.rect(i * 76 + (j % 2) * 38 - 20, j * 64, 72, 60, "rgba(255,220,190,0.045)");
  }
  g.scatterStars(0, 0, W, 440, 50, "rgba(255,225,190,0.09)", 1.3);
  // Frosty window with falling snow and a moon.
  g.roundRect(24, 40, 168, 216, 12, "#1c2c4a");
  g.scatterStars(34, 50, 148, 196, 40, "rgba(235,242,255,0.85)", 1.4);
  g.circle(150, 84, 22, "#f7e8b8");
  g.circle(141, 78, 19, "#1c2c4a");
  g.poly([[24, 256], [90, 196], [150, 232], [192, 206], [192, 256]], "#e8eef4");
  for (let i = 0; i < 46; i++) g.circle(32 + g.rng() * 152, 48 + g.rng() * 198, 1.6 + g.rng() * 2.2, "rgba(255,255,255,0.9)");
  g.stroke("#6e4a22", 7); g.c.strokeRect(24, 40, 168, 216);
  g.line(108, 40, 108, 256, "#6e4a22", 6);
  g.line(24, 148, 192, 148, "#6e4a22", 6);
  for (const [sx, sy] of [[40, 56], [176, 56], [40, 240], [176, 240]]) {
    g.sparkle(sx, sy, 13, "rgba(220,240,255,0.8)");
  }
  // Menu chalkboard; a price changes.
  g.roundRect(226, 40, 176, 150, 8, "#24382e");
  g.stroke("#8a5c2a", 6); g.c.strokeRect(226, 40, 176, 150);
  g.text("— MENU —", 314, 66, 19, "#ffe9bb");
  const menu = [["Sourdough", "6"], ["Croissant", v("price", "4", "5")], ["Cinnamon roll", "5"], ["Plum tart", "7"]];
  menu.forEach(([item, price], i) => {
    g.text(item, 244, 98 + i * 24, 15.5, "#e8f0e4", "left", "normal");
    g.text(price, 384, 98 + i * 24, 16, "#ffd97a", "right");
    g.line(338, 102 + i * 24, 366, 102 + i * 24, "rgba(232,240,228,0.4)", 2);
  });
  // Wall clock and hanging utensils.
  g.circle(478, 84, 40, "#5a3a14");
  g.circle(478, 84, 33, "#f3e6c8");
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    g.line(478 + Math.cos(a) * 26, 84 + Math.sin(a) * 26, 478 + Math.cos(a) * 30, 84 + Math.sin(a) * 30, "#4a2c14", 2.4);
  }
  g.line(478, 84, 478, 60, "#2a1a08", 4);
  g.line(478, 84, 496, 92, "#2a1a08", 3.4);
  g.circle(478, 84, 4, "#c9973f");
  g.rect(430, 150, 140, 7, "#6e4a22");
  for (let i = 0; i < 4; i++) {
    const ux = 448 + i * 34;
    g.line(ux, 157, ux, 182, "#b8c4cc", 4);
    if (i % 2) g.ellipse(ux, 196, 10, 14, "#b8c4cc");
    else { g.ring(ux, 196, 11, "#b8c4cc", 3.4); g.line(ux - 8, 190, ux + 8, 202, "#b8c4cc", 2.4); }
  }
  // Bread shelves: loaves, croissants, pretzels (counts change).
  const loaf = (x, y, s, crust) => {
    g.ellipse(x, y, 30 * s, 17 * s, crust);
    g.ellipse(x - 6 * s, y - 6 * s, 20 * s, 9 * s, "rgba(255,235,200,0.35)");
    for (let i = -1; i <= 1; i++) g.line(x + i * 14 * s - 6 * s, y - 10 * s, x + i * 14 * s + 4 * s, y - 2 * s, "rgba(120,70,25,0.7)", 3);
  };
  const croissant = (x, y, s) => {
    g.ellipse(x, y, 22 * s, 12 * s, "#e0a04e");
    g.ellipse(x - 20 * s, y + 5 * s, 11 * s, 7 * s, "#d18f3c", 0.6);
    g.ellipse(x + 20 * s, y + 5 * s, 11 * s, 7 * s, "#d18f3c", -0.6);
    for (let i = -1; i <= 1; i++) g.line(x + i * 13 * s, y - 10 * s, x + i * 13 * s, y + 9 * s, "rgba(140,85,30,0.6)", 3);
  };
  const pretzel = (x, y, s) => {
    g.ring(x, y, 17 * s, "#b87333", 8 * s);
    g.line(x - 13 * s, y + 12 * s, x + 13 * s, y - 8 * s, "#b87333", 7 * s);
    g.line(x + 13 * s, y + 12 * s, x - 13 * s, y - 8 * s, "#a8662c", 7 * s);
    for (let i = 0; i < 6; i++) g.circle(x + (g.rng() - 0.5) * 26 * s, y + (g.rng() - 0.5) * 24 * s, 1.8, "#fff3d8");
  };
  for (const sy of [262, 352]) {
    g.rect(24, sy, 552, 11, "#6e4a22");
    g.poly([[44, sy + 11], [62, sy + 11], [44, sy + 34]], "#54371a");
    g.poly([[538, sy + 11], [556, sy + 11], [556, sy + 34]], "#54371a");
  }
  loaf(76, 244, 1, "#c98a4a"); loaf(148, 246, 0.9, "#b87333"); loaf(216, 244, 1, "#d89a55");
  const croissantCount = v("croissants", 4, 3);
  for (let i = 0; i < 4; i++) if (i < croissantCount) croissant(300 + i * 58, 246, 0.95);
  pretzel(540, 238, 1);
  pretzel(84, 328, 1); pretzel(150, 330, 0.9);
  loaf(238, 334, 1.05, "#c98a4a"); loaf(322, 336, 0.92, "#a8662c");
  // Cake stand with a layered cake; the cherry count / candle changes.
  g.ellipse(452, 350, 62, 10, "#d8cfc0");
  g.rect(446, 350, 12, 4, "#b8ac96");
  g.roundRect(404, 306, 96, 42, 8, "#f2b8c9");
  g.roundRect(416, 276, 72, 34, 8, "#f7d3de");
  for (let i = 0; i < 7; i++) g.ellipse(412 + i * 14, 310, 7, 9, "#fff3f6");
  const cherries = v("cherries", 5, 4);
  for (let i = 0; i < 5; i++) if (i < cherries) {
    g.circle(428 + i * 13, 270, 6.4, "#c93b4a");
    g.circle(426 + i * 13, 268, 2, "rgba(255,255,255,0.7)");
  }
  if (v("candle", true, false)) {
    g.rect(449, 240, 6, 26, "#9adbe8");
    g.ellipse(452, 233, 5, 8, "#ffb35c");
    g.glow(452, 233, 30, "rgba(255,190,100,0.55)");
  }
  g.jar(552, 352, 34, 62, "rgba(220,235,240,0.45)", "#e86aa8");
  // Counter with till, scale, paper bags and the bakery cat.
  g.rect(24, 436, 552, 18, "#8a5c2a");
  g.rect(36, 454, 528, 86, "#5f3d1e");
  for (let i = 0; i < 6; i++) {
    g.stroke("rgba(30,18,6,0.6)", 3);
    g.c.strokeRect(52 + i * 88, 466, 72, 58);
  }
  g.roundRect(52, 384, 74, 52, 7, "#3e5e54");
  g.roundRect(64, 366, 50, 24, 5, "#2f4a42");
  g.text("$", 89, 378, 17, "#ffd97a");
  for (let r = 0; r < 3; r++) for (let cix = 0; cix < 4; cix++)
    g.circle(66 + cix * 15, 400 + r * 12, 4.4, "#d8cfc0");
  g.line(196, 436, 196, 392, "#8a6a38", 6);
  g.line(158, 392, 234, 392, "#8a6a38", 5);
  g.line(158, 392, 146, 414, "#8a6a38", 3); g.line(158, 392, 170, 414, "#8a6a38", 3);
  g.ellipse(158, 418, 20, 7, "#c9973f");
  if (v("scale", true, false)) loaf(158, 408, 0.55, "#d89a55");
  g.line(234, 392, 222, 414, "#8a6a38", 3); g.line(234, 392, 246, 414, "#8a6a38", 3);
  g.ellipse(234, 418, 20, 7, "#c9973f");
  g.circle(234, 408, 9, "#9aa5ad");
  for (let i = 0; i < 3; i++) {
    g.poly([[282 + i * 44, 436], [318 + i * 44, 436], [312 + i * 44, 392], [288 + i * 44, 392]], "#d8b98a");
    g.rect(288 + i * 44, 392, 24, 8, "#c2a06e");
    g.heart(300 + i * 44, 416, 7, i === 2 ? v("bag", "#c93b4a", "#2a9d8f") : "#c93b4a");
  }
  g.cat(492, 414, 1.2, "#a87a86", "#ffb35c", v("cat", false, true));
  g.ellipse(492, 436, 44, 8, "#7a3a4e");
  g.bulbString(210, 18, 590, 26, 30, 9, ["#ffd97a", "#ffb3d9", "#9adbe8"]);
  g.sign(108, 292, 132, 32, "#6e2434", "#e8b84b", v("sign", "FRESH DAILY", "FRESH DAILY!"), "#ffe9bb", 16);
}

LR.SCENES.push({
  id: "puppet-theatre", name: "The Puppet Theatre", place: "the little stage",
  seed: 5521, seconds: 85, draw: drawPuppetTheatre,
  diffs: [
    { id: "marquee", x: 300, y: 18, r: 34, label: "the marquee gained an exclamation" },
    { id: "flag", x: 262, y: 146, r: 28, label: "the castle flag changed colour" },
    { id: "window", x: 350, y: 260, r: 28, label: "a castle window went dark" },
    { id: "jester", x: 438, y: 336, r: 38, label: "the jester's costume changed colour" },
    { id: "dragonBelly", x: 304, y: 338, r: 36, label: "the dragon's belly turned pink" },
    { id: "horns", x: 312, y: 238, r: 30, label: "the dragon lost a horn" },
    { id: "audience", x: 338, y: 462, r: 36, label: "a child lowered their hand" },
    { id: "footlight", x: 404, y: 452, r: 28, label: "a footlight burned out" },
  ],
});
LR.SCENES.push({
  id: "midnight-bakery", name: "The Midnight Bakery", place: "the bakehouse",
  seed: 6637, seconds: 80, draw: drawMidnightBakery,
  diffs: [
    { id: "price", x: 384, y: 122, r: 30, label: "the croissant price went up" },
    { id: "croissants", x: 474, y: 246, r: 34, label: "a croissant was sold" },
    { id: "cherries", x: 480, y: 270, r: 30, label: "a cherry is missing from the cake" },
    { id: "candle", x: 452, y: 248, r: 28, label: "the cake candle vanished" },
    { id: "sign", x: 108, y: 292, r: 38, label: "the fresh-daily sign gained a shout" },
    { id: "cat", x: 478, y: 412, r: 34, label: "the bakery cat's tail curled up" },
    { id: "scale", x: 158, y: 408, r: 30, label: "the loaf left the scales" },
    { id: "bag", x: 388, y: 416, r: 28, label: "a paper-bag heart turned teal" },
  ],
});
