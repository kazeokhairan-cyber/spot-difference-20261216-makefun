// differences.js — turns a scene definition into two rendered panels and
// answers the hunt questions: which difference (if any) was clicked, and
// how the numbered gold markers are drawn over both pictures.
"use strict";

// Build the variant lookup for one panel. Panel A ("plain") never swaps;
// panel B ("changed") swaps every registered difference of the scene.
LR.variantLookup = function (scene, changed) {
  const active = new Set(changed ? scene.diffs.map((d) => d.id) : []);
  return function (id, plain, altered) {
    return active.has(id) ? altered : plain;
  };
};

// Render one panel of a scene onto its own offscreen canvas, once.
LR.renderPanel = function (scene, changed) {
  const canvas = document.createElement("canvas");
  canvas.width = LR.PANEL_W;
  canvas.height = LR.PANEL_H;
  const ctx = canvas.getContext("2d");
  const kit = new LR.Kit(ctx, scene.seed);
  scene.draw(kit, LR.variantLookup(scene, changed));
  // A soft inner vignette so the picture sits in its frame.
  const shade = ctx.createRadialGradient(300, 270, 240, 300, 270, 460);
  shade.addColorStop(0, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(10,5,20,0.28)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, LR.PANEL_W, LR.PANEL_H);
  return canvas;
};

// Nearest unfound difference within its radius of a panel-space point.
LR.differenceAt = function (scene, foundIds, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of scene.diffs) {
    if (foundIds.has(diff.id)) continue;
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist <= diff.r + 10 && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
};

// A big numbered gold marker: dark halo, gold ring, numbered badge on top.
// Sized to stay readable when the whole board is shrunk to a thumbnail.
LR.drawFoundMarker = function (ctx, x, y, r, number, pop) {
  const scale = pop ? 1 + 0.35 * pop : 1;
  const radius = Math.max(26, r) * scale;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius + 5, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(20,10,0,0.55)";
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffd23e";
  ctx.lineWidth = 6;
  ctx.shadowColor = "rgba(255,190,40,0.9)";
  ctx.shadowBlur = 14;
  ctx.stroke();
  ctx.shadowBlur = 0;
  const bx = x + radius * 0.72;
  const by = y - radius * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 17, 0, Math.PI * 2);
  const gold = ctx.createRadialGradient(bx - 5, by - 6, 2, bx, by, 18);
  gold.addColorStop(0, "#fff3c4");
  gold.addColorStop(1, "#f2a81e");
  ctx.fillStyle = gold;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#7a4d12";
  ctx.stroke();
  ctx.font = "bold 20px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#4a2c00";
  ctx.fillText(String(number), bx, by + 1);
  ctx.restore();
};

// Pulsing hint ring shown on both panels for a few seconds.
LR.drawHintRing = function (ctx, x, y, r, phase) {
  const radius = r + 14 + Math.sin(phase * 6) * 7;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(80,230,255,0.95)";
  ctx.lineWidth = 5;
  ctx.setLineDash([12, 8]);
  ctx.lineDashOffset = -phase * 40;
  ctx.shadowColor = "rgba(80,230,255,0.9)";
  ctx.shadowBlur = 12;
  ctx.stroke();
  ctx.restore();
};

// Red X splash for a misclick.
LR.drawMisclick = function (ctx, x, y, age) {
  const s = 16 + age * 26;
  ctx.save();
  ctx.globalAlpha = Math.max(0, 1 - age * 1.6);
  ctx.strokeStyle = "#ff3b30";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s);
  ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s);
  ctx.stroke();
  ctx.restore();
};
