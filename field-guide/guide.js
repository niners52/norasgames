"use strict";
/* Shared bits for every page of the field guide:
   drifting ash, the current tab, and a small sound helper. */

/* ---------- ash falling upward, the wrong way ---------- */
(function ash() {
  const c = document.createElement("canvas");
  c.id = "ash";
  document.body.prepend(c);
  const x = c.getContext("2d");
  let W, H, bits = [];
  function size() {
    W = c.width = innerWidth; H = c.height = innerHeight;
    bits = Array.from({ length: Math.round(W * H / 14000) }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: .6 + Math.random() * 2.2, vy: -(.12 + Math.random() * .4),
      vx: (Math.random() - .5) * .25, ph: Math.random() * 6.3,
      a: .2 + Math.random() * .5,
    }));
  }
  addEventListener("resize", size);
  size();
  (function loop() {
    x.clearRect(0, 0, W, H);
    for (const b of bits) {
      b.y += b.vy; b.ph += .01;
      b.x += b.vx + Math.sin(b.ph) * .2;
      if (b.y < -10) { b.y = H + 10; b.x = Math.random() * W; }
      x.fillStyle = `rgba(200,212,226,${b.a})`;
      x.beginPath(); x.arc(b.x, b.y, b.r, 0, 6.3); x.fill();
    }
    requestAnimationFrame(loop);
  })();
})();

/* ---------- which page are we on ---------- */
(function tabs() {
  const here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".tabs a").forEach(a => {
    if (a.getAttribute("href") === here) a.classList.add("here");
  });
})();

/* ---------- small sounds, no files ---------- */
let _ac = null;
function tone(f, dur, type, vol) {
  try {
    _ac = _ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = _ac.createOscillator(), g = _ac.createGain();
    o.type = type || "sine"; o.frequency.value = f; g.gain.value = vol == null ? .05 : vol;
    g.gain.exponentialRampToValueAtTime(.0001, _ac.currentTime + dur);
    o.connect(g); g.connect(_ac.destination); o.start(); o.stop(_ac.currentTime + dur);
  } catch (e) {}
}
const pageTurn = () => { for (let i = 0; i < 5; i++) setTimeout(() => tone(1800 + Math.random() * 900, .03, "square", .012), i * 18); };

/* ---------- the guide's own save, kept per person ---------- */
const FG = {
  get(k, d) { try { const v = localStorage.getItem("fg_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("fg_" + k, JSON.stringify(v)); } catch (e) {} },
};

/* ---------- photo slots ----------
   When Nora's own photos arrive in photos/, put the filename next to its slot here
   and that frame fills in. Until then each frame says the evidence is still pending. */
/* each slot: [file, photographer (Unsplash), which part of the picture to keep in the frame, keep its own colours?] */
const PHOTOS = {
  cover: ["cover.jpg", "Marvin Zettl"],
  gate: ["gate.jpg", "Roger Starnes Sr"],
  lights: ["lights.jpg", "Karan Nagpal"],
  tracks: ["tracks.jpg", "Lydia Verbeke"],
  footprints: ["footprints.jpg", "Anna Keibalo", "", true],  /* Nora asked for red skin, vines and cracks — keep the red */
  bats: ["bats.jpg", "Zoha Gohar"],
  storm: ["storm.jpg", "Felix Mittermeier"],
  bike: ["bike.jpg", "Galen Crout"],
  vines: ["vines.jpg", "Ed Stone"],
  lamp: ["lamp.jpg", "Adrian Mag", "50% 30%"],
};
function photoFrame(slot, caption, tilt) {
  const [file, by, pos, keep] = Array.isArray(PHOTOS[slot]) ? PHOTOS[slot] : [PHOTOS[slot]];
  return `<div class="photo" style="--tilt:${tilt == null ? -2 : tilt}deg">
    <span class="tape"></span>
    <div class="frame">${file
      ? `<img src="photos/${file}" alt="${caption}"${keep ? ` class="keep"` : ""}${pos ? ` style="object-position:${pos}"` : ""}>` +
        (by ? `<span class="by">photo: ${by} / Unsplash</span>` : "")
      : `<div class="missing">EVIDENCE<br>PENDING<br><span style="font-size:.7rem;opacity:.7">photo not yet taken</span></div>`}</div>
    <div class="cap">${caption}</div>
  </div>`;
}
