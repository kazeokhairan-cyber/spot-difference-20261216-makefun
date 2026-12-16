// paint-kit.js — seeded randomness and the shared drawing vocabulary.
// Every scene painter receives a Kit bound to one panel canvas plus a
// variant lookup v(id, plain, changed): panel A always sees `plain`,
// panel B sees `changed` for each registered difference. That is how the
// two pictures stay pixel-identical except where a difference lives.
"use strict";
window.LR = window.LR || {};
LR.PANEL_W = 600;
LR.PANEL_H = 540;
LR.SCENES = [];

// Deterministic PRNG so both panels scatter stars, grain and clutter alike.
LR.seededRandom = function (seed) {
  let s = (seed >>> 0) || 1;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

LR.Kit = class Kit {
  constructor(ctx, seed) {
    this.c = ctx;
    this.rng = LR.seededRandom(seed);
  }
  rand(a, b) { return a + this.rng() * (b - a); }
  pick(list) { return list[Math.floor(this.rng() * list.length) % list.length]; }
  fill(color) { this.c.fillStyle = color; return this; }
  stroke(color, width) { this.c.strokeStyle = color; this.c.lineWidth = width || 2; return this; }
  rect(x, y, w, h, color) { this.c.fillStyle = color; this.c.fillRect(x, y, w, h); }
  roundRect(x, y, w, h, r, color) {
    const c = this.c;
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
    if (color) { c.fillStyle = color; c.fill(); }
  }
  circle(x, y, r, color) {
    const c = this.c;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    if (color) { c.fillStyle = color; c.fill(); }
  }
  ring(x, y, r, color, width) {
    const c = this.c;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    c.strokeStyle = color; c.lineWidth = width || 3; c.stroke();
  }
  ellipse(x, y, rx, ry, color, rot) {
    const c = this.c;
    c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
    if (color) { c.fillStyle = color; c.fill(); }
  }
  line(x1, y1, x2, y2, color, width) {
    const c = this.c;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.strokeStyle = color; c.lineWidth = width || 2; c.lineCap = "round"; c.stroke();
  }
  poly(points, color) {
    const c = this.c;
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) c.lineTo(points[i][0], points[i][1]);
    c.closePath();
    if (color) { c.fillStyle = color; c.fill(); }
  }
  gradient(x, y, w, h, stops) {
    const g = this.c.createLinearGradient(x, y, x, y + h);
    for (const [at, color] of stops) g.addColorStop(at, color);
    this.c.fillStyle = g;
    this.c.fillRect(x, y, w, h);
  }
  glow(x, y, r, color) {
    const g = this.c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    this.c.fillStyle = g;
    this.c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  text(str, x, y, size, color, align, weight) {
    const c = this.c;
    c.font = (weight || "bold") + " " + size + "px Georgia, serif";
    c.textAlign = align || "center";
    c.textBaseline = "middle";
    c.fillStyle = color;
    c.fillText(str, x, y);
  }
  star(x, y, r, color, rot) {
    const c = this.c;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const a = (rot || -Math.PI / 2) + (i * Math.PI) / 5;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    c.fillStyle = color; c.fill();
  }
  sparkle(x, y, r, color) {
    this.poly([[x, y - r], [x + r * 0.22, y - r * 0.22], [x + r, y], [x + r * 0.22, y + r * 0.22],
               [x, y + r], [x - r * 0.22, y + r * 0.22], [x - r, y], [x - r * 0.22, y - r * 0.22]], color);
  }
  heart(x, y, r, color) {
    const c = this.c;
    c.beginPath();
    c.moveTo(x, y + r * 0.85);
    c.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.75, y - r * 1.15, x, y - r * 0.35);
    c.bezierCurveTo(x + r * 0.75, y - r * 1.15, x + r * 1.5, y - r * 0.1, x, y + r * 0.85);
    c.fillStyle = color; c.fill();
  }
  // A paper lantern with ribs, caps and a tassel; the market's signature.
  lantern(x, y, r, body, rib) {
    this.glow(x, y, r * 2.6, "rgba(255,190,90,0.28)");
    this.ellipse(x, y, r * 0.82, r, body);
    const c = this.c;
    c.save();
    c.beginPath(); c.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2); c.clip();
    for (let i = -2; i <= 2; i++) {
      c.beginPath();
      c.ellipse(x, y, Math.abs(i) * r * 0.34 + 2, r, 0, 0, Math.PI * 2);
      c.strokeStyle = rib; c.lineWidth = 1.6; c.stroke();
    }
    this.ellipse(x - r * 0.3, y - r * 0.35, r * 0.22, r * 0.4, "rgba(255,255,255,0.35)");
    c.restore();
    this.rect(x - r * 0.34, y - r - 4, r * 0.68, 6, "#5a3a14");
    this.rect(x - r * 0.34, y + r - 2, r * 0.68, 6, "#5a3a14");
    this.line(x, y + r + 4, x, y + r + 13, "#c9973f", 2);
    this.poly([[x - 4, y + r + 13], [x + 4, y + r + 13], [x, y + r + 26]], "#e0453a");
  }
  // A sitting cat silhouette with ears, tail curl and eyes.
  cat(x, y, s, color, eyeColor, tailUp) {
    this.ellipse(x, y, 17 * s, 13 * s, color);
    this.circle(x + 12 * s, y - 13 * s, 10 * s, color);
    this.poly([[x + 4 * s, y - 20 * s], [x + 7 * s, y - 29 * s], [x + 11 * s, y - 21 * s]], color);
    this.poly([[x + 14 * s, y - 21 * s], [x + 19 * s, y - 29 * s], [x + 21 * s, y - 19 * s]], color);
    const c = this.c;
    c.beginPath();
    if (tailUp) { c.moveTo(x - 15 * s, y + 6 * s); c.quadraticCurveTo(x - 30 * s, y - 6 * s, x - 24 * s, y - 26 * s); }
    else { c.moveTo(x - 15 * s, y + 8 * s); c.quadraticCurveTo(x - 32 * s, y + 12 * s, x - 34 * s, y - 2 * s); }
    c.strokeStyle = color; c.lineWidth = 6 * s; c.lineCap = "round"; c.stroke();
    this.circle(x + 9 * s, y - 14 * s, 1.8 * s, eyeColor || "#ffd97a");
    this.circle(x + 16 * s, y - 14 * s, 1.8 * s, eyeColor || "#ffd97a");
  }
  // Triangular bunting strung between two points with a gentle sag.
  bunting(x1, y1, x2, y2, sag, colors, count) {
    const c = this.c;
    const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + sag;
    c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx, my, x2, y2);
    c.strokeStyle = "rgba(20,12,30,0.8)"; c.lineWidth = 2; c.stroke();
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
      const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
      this.poly([[px - 11, py], [px + 11, py], [px, py + 24]], colors[i % colors.length]);
    }
  }
  // String of small round bulbs along a sagging wire.
  bulbString(x1, y1, x2, y2, sag, count, colors) {
    const c = this.c;
    const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + sag;
    c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx, my, x2, y2);
    c.strokeStyle = "rgba(15,10,25,0.85)"; c.lineWidth = 2; c.stroke();
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
      const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
      const col = colors[i % colors.length];
      this.line(px, py, px, py + 6, "#2a1c10", 2);
      this.glow(px, py + 12, 17, "rgba(255,205,110,0.35)");
      this.circle(px, py + 12, 6, col);
      this.circle(px - 2, py + 10, 2, "rgba(255,255,255,0.8)");
    }
  }
  jar(x, y, w, h, glass, contents) {
    this.roundRect(x - w / 2, y - h, w, h, 6, glass);
    this.roundRect(x - w / 2 + 3, y - h * 0.62, w - 6, h * 0.58, 5, contents);
    this.rect(x - w / 2 - 2, y - h - 6, w + 4, 8, "#8a5c14");
    this.rect(x - w / 2 + 4, y - h + 5, 5, h - 14, "rgba(255,255,255,0.35)");
  }
  bookRow(x, y, count, palette, skipIndex) {
    let bx = x;
    for (let i = 0; i < count; i++) {
      const w = 13 + this.rng() * 8, h = 40 + this.rng() * 16;
      if (i !== skipIndex) {
        this.rect(bx, y - h, w, h, palette[i % palette.length]);
        this.rect(bx + 2, y - h + 6, w - 4, 3, "rgba(255,235,190,0.75)");
        this.rect(bx + 2, y - 10, w - 4, 3, "rgba(255,235,190,0.5)");
      }
      bx += w + 2;
    }
    return bx;
  }
  crate(x, y, w, h, wood) {
    this.rect(x, y, w, h, wood);
    this.stroke("rgba(60,35,10,0.65)", 2);
    this.c.strokeRect(x + 2, y + 2, w - 4, h - 4);
    this.line(x, y, x + w, y + h, "rgba(60,35,10,0.4)", 2);
    this.line(x + w, y, x, y + h, "rgba(60,35,10,0.4)", 2);
  }
  // Scattered tiny stars / dust so no sky or wall is ever empty.
  scatterStars(x, y, w, h, count, color, maxR) {
    for (let i = 0; i < count; i++) {
      const px = x + this.rng() * w, py = y + this.rng() * h;
      const r = 0.8 + this.rng() * (maxR || 1.8);
      this.circle(px, py, r, color);
      if (this.rng() > 0.86) this.sparkle(px, py, r * 3.2, color);
    }
  }
  // Wooden sign board with painted lettering.
  sign(x, y, w, h, board, edge, label, ink, size) {
    this.roundRect(x - w / 2, y - h / 2, w, h, 7, board);
    this.stroke(edge, 3);
    this.c.strokeRect(x - w / 2 + 4, y - h / 2 + 4, w - 8, h - 8);
    this.text(label, x, y + 1, size || 19, ink);
    this.circle(x - w / 2 + 9, y, 2.6, edge);
    this.circle(x + w / 2 - 9, y, 2.6, edge);
  }
};
