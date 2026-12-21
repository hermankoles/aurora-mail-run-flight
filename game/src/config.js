// Aurora Mail Run — route table, tuning and palette in one place.
"use strict";
const AMR = window.AMR = window.AMR || {};

AMR.VIEW = { w: 1280, h: 720, horizon: 318 };
AMR.PLANE = {
  minSpeed: 62, maxSpeed: 196, cruise: 128,
  climbRate: 46, sinkRate: 30, bankRate: 1.9,
  minAlt: 24, maxAlt: 980, startAlt: 360,
  fuelBurn: 0.55, boostBurn: 1.7
};
AMR.ROUTES = [
  { name: "Route 1 · Dawn Fjord", goal: 5200, rings: 9,  spires: 5,
    sky: ["#0b2a4a", "#1d5f7a", "#f2a65a"], aurora: "#57ffb0", fog: "#9fd4e8" },
  { name: "Route 2 · Aurora Strait", goal: 6800, rings: 12, spires: 8,
    sky: ["#071633", "#173a6e", "#7a4a9e"], aurora: "#6ef2ff", fog: "#8fb8dd" },
  { name: "Route 3 · Midnight Sun Run", goal: 8400, rings: 15, spires: 11,
    sky: ["#1a1440", "#5a2a6e", "#ff7e5f"], aurora: "#b0ff7a", fog: "#c9a8d8" }
];
AMR.SCORE = { ring: 120, nearMiss: 25, village: 200, comboCap: 8 };
AMR.KEYS = {
  left: ["ArrowLeft", "KeyA"], right: ["ArrowRight", "KeyD"],
  up: ["ArrowUp", "KeyW"], down: ["ArrowDown", "KeyS"],
  boost: ["ShiftLeft", "ShiftRight", "Space"],
  pause: ["KeyP", "Escape"], mute: ["KeyM"], restart: ["KeyR"]
};
AMR.clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
AMR.lerp = (a, b, t) => a + (b - a) * t;
AMR.reseed = seed => { let s = seed >>> 0;
  AMR.rand = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
AMR.reseed(20261220);
