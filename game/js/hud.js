// hud.js — owns every DOM element around the board: the big LEFT counter,
// timer bar, score and streak, scene dots, found tray and the overlay.
"use strict";

LR.Hud = class Hud {
  constructor() {
    this.el = {};
    for (const id of ["sceneName", "sceneDots", "leftCount", "timerText", "timerFill",
                      "scoreText", "streakText", "foundTray", "message",
                      "overlay", "overlayTitle", "overlayBody", "overlayStars",
                      "overlayBtn", "btnHint", "btnMute"]) {
      this.el[id] = document.getElementById(id);
    }
    this.messageTimer = 0;
  }
  formatTime(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }
  showScene(index, total, scene, cleared) {
    this.el.sceneName.textContent =
      "Scene " + (index + 1) + "/" + total + " · " + scene.name;
    this.el.sceneDots.innerHTML = "";
    for (let i = 0; i < total; i++) {
      const dot = document.createElement("span");
      if (cleared.has(i)) dot.className = "done";
      else if (i === index) dot.className = "now";
      this.el.sceneDots.appendChild(dot);
    }
  }
  showTray(total, foundNumbers) {
    this.el.foundTray.innerHTML = "";
    for (let i = 1; i <= total; i++) {
      const slot = document.createElement("span");
      slot.textContent = foundNumbers.includes(i) ? String(i) : "·";
      if (foundNumbers.includes(i)) slot.className = "found";
      this.el.foundTray.appendChild(slot);
    }
  }
  update(state) {
    this.el.leftCount.textContent = String(state.left);
    this.el.timerText.textContent = this.formatTime(state.timeLeft);
    const frac = Math.max(0, Math.min(1, state.timeLeft / state.timeTotal));
    this.el.timerFill.style.width = (frac * 100).toFixed(1) + "%";
    const low = state.timeLeft <= 15 && state.playing;
    this.el.timerText.className = low ? "low" : "";
    this.el.timerFill.className = low ? "low" : "";
    this.el.scoreText.textContent = state.score.toLocaleString("en-US");
    this.el.streakText.textContent =
      state.streak > 1 ? "streak ×" + state.streak + " 🔥" : "streak ×1";
    this.el.btnHint.disabled = !state.playing || state.hintCooldown > 0;
    this.el.btnHint.innerHTML = state.hintCooldown > 0
      ? "Hint " + Math.ceil(state.hintCooldown) + "s"
      : 'Hint <span class="key">H</span>';
  }
  say(text, holdSeconds) {
    this.el.message.textContent = text;
    this.messageTimer = holdSeconds || 3.2;
  }
  tickMessage(dt, fallback) {
    if (this.messageTimer > 0) {
      this.messageTimer -= dt;
      if (this.messageTimer <= 0 && fallback) this.el.message.textContent = fallback;
    }
  }
  showOverlay(title, body, stars, buttonLabel) {
    this.el.overlayTitle.textContent = title;
    this.el.overlayBody.innerHTML = body;
    this.el.overlayStars.textContent = stars || "";
    this.el.overlayBtn.textContent = buttonLabel;
    this.el.overlay.classList.remove("hidden");
  }
  hideOverlay() {
    this.el.overlay.classList.add("hidden");
  }
  setMuted(muted) {
    this.el.btnMute.innerHTML = muted
      ? 'Muted <span class="key">M</span>'
      : 'Sound <span class="key">M</span>';
  }
};
