// Aurora Mail Run — game state, flight model, scoring and the main loop.
"use strict";
(() => {
  const canvas = document.getElementById("sky");
  const ctx = canvas.getContext("2d");
  const g = {
    state: "title", routeIndex: 0, world: AMR.makeWorld(0),
    dist: 0, x: 0, alt: AMR.PLANE.startAlt, speed: AMR.PLANE.cruise,
    bank: 0, pitchVis: 0, heading: 352, fuel: 100, hull: 100,
    score: 0, combo: 1, bestCombo: 1, hoopsTaken: 0, deliveries: 0,
    particles: [], message: "", messageT: 0, flash: 0, stall: false,
    boosting: false, crashReason: "", time: 0
  };
  function say(text) { g.message = text; g.messageT = 2.2; }
  function burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      g.particles.push({ x, y, vx: (Math.random() - 0.5) * 260,
        vy: (Math.random() - 0.5) * 260, r: 2 + Math.random() * 4,
        life: 0.7 + Math.random() * 0.5, color });
    }
  }
  function startRoute(index, keepScore) {
    g.routeIndex = index; g.world = AMR.makeWorld(index);
    g.dist = 0; g.x = 0; g.alt = AMR.PLANE.startAlt;
    g.speed = AMR.PLANE.cruise; g.bank = 0; g.heading = 352;
    g.fuel = 100; g.hull = Math.min(100, g.hull + 30);
    g.combo = 1; g.hoopsTaken = 0; g.deliveries = 0; g.particles = [];
    if (!keepScore) { g.score = 0; g.bestCombo = 1; g.hull = 100; }
    g.state = "playing"; say(g.world.route.name + " — mail away!");
  }
  function crash(reason) {
    g.state = "crashed"; g.crashReason = reason; g.flash = 1;
    AMR.audio.thud(); AMR.audio.setEngine(0, false);
    burst(AMR.VIEW.w / 2, AMR.VIEW.h * 0.68, "#ffb347", 42);
  }
  function crossCheck(prev, now, itemDist) {
    return prev < itemDist && now >= itemDist;
  }
  function step(dt) {
    const input = AMR.input.axis();
    const P = AMR.PLANE;
    g.boosting = input.boost && g.fuel > 0;
    const targetSpeed = g.boosting ? P.maxSpeed
      : P.cruise + input.pitch * -26;
    g.speed = AMR.lerp(g.speed, AMR.clamp(targetSpeed, P.minSpeed, P.maxSpeed), dt * 1.4);
    g.stall = g.speed < 74 && input.pitch > 0.4;
    if (g.stall && Math.floor(g.time * 3) !== Math.floor((g.time - dt) * 3)) AMR.audio.stall();
    g.bank = AMR.lerp(g.bank, input.bank, dt * 5);
    g.pitchVis = AMR.lerp(g.pitchVis, input.pitch, dt * 5);
    g.x = AMR.clamp(g.x + g.bank * dt * 0.85, -1.35, 1.35);
    g.heading = (g.heading + g.bank * dt * 22 + 360) % 360;
    const climb = g.stall ? -P.sinkRate * 1.6
      : input.pitch > 0 ? input.pitch * P.climbRate : input.pitch * P.sinkRate;
    g.alt += climb * dt * (g.speed / P.cruise);
    g.fuel -= dt * (g.boosting ? P.boostBurn : P.fuelBurn);
    const prev = g.dist;
    g.dist += g.speed * dt * 2.6;
    AMR.audio.setEngine(g.speed / P.maxSpeed, true);
    if (g.alt <= P.minAlt) return crash("You ditched in the fjord!");
    if (g.alt > P.maxAlt) { g.alt = P.maxAlt; say("Ceiling — the aurora is not a runway"); }
    if (g.fuel <= 0) return crash("Out of fuel over the ice!");
    for (const h of g.world.hoops) {
      if (h.taken || h.missed || !crossCheck(prev, g.dist, h.dist)) continue;
      const dx = Math.abs(g.x - h.x), da = Math.abs(g.alt - h.alt);
      if (dx < 0.30 && da < 150) {
        h.taken = true; g.hoopsTaken++;
        g.score += AMR.SCORE.ring * g.combo;
        say(`✉ Hoop! +${AMR.SCORE.ring * g.combo}  combo ×${g.combo}`);
        AMR.audio.hoop(g.combo);
        burst(AMR.VIEW.w / 2, AMR.VIEW.h * 0.6, "#ffd34d", 26);
        g.combo = Math.min(AMR.SCORE.comboCap, g.combo + 1);
        g.bestCombo = Math.max(g.bestCombo, g.combo);
        g.fuel = Math.min(100, g.fuel + 4);
      } else {
        h.missed = true; g.combo = 1; say("Hoop missed — combo reset");
      }
    }
    for (const sp of g.world.spires) {
      if (sp.grazed || !crossCheck(prev, g.dist, sp.dist)) continue;
      if (Math.abs(g.x - sp.x) < 0.16 && g.alt < sp.height) {
        sp.grazed = true; g.hull -= 34; g.flash = 1; g.combo = 1;
        AMR.audio.thud(); say("Ice spire! Hull damaged");
        burst(AMR.VIEW.w / 2, AMR.VIEW.h * 0.68, "#bfe6f7", 30);
        if (g.hull <= 0) return crash("The ice claimed the mail plane!");
      } else if (Math.abs(g.x - sp.x) < 0.34 && g.alt < sp.height + 90) {
        sp.grazed = true; g.score += AMR.SCORE.nearMiss;
        say(`Near miss +${AMR.SCORE.nearMiss}`);
      }
    }
    for (const v of g.world.villages) {
      if (v.delivered || !crossCheck(prev, g.dist, v.dist)) continue;
      v.delivered = true; g.deliveries++;
      g.score += AMR.SCORE.village; g.fuel = Math.min(100, g.fuel + 12);
      AMR.audio.bell(); say(`✉ Village mail delivered +${AMR.SCORE.village}`);
    }
    if (g.dist >= g.world.route.goal) {
      g.score += Math.round(g.fuel) * 2 + Math.round(g.hull);
      AMR.audio.setEngine(0, false);
      g.state = g.routeIndex >= AMR.ROUTES.length - 1 ? "won" : "routeDone";
    }
  }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    g.time += dt;
    const keys = AMR.input.consume();
    if (keys.mute) say(AMR.audio.toggleMute() ? "Muted" : "Sound on");
    if (g.state === "playing") {
      if (keys.pause) { g.state = "paused"; AMR.audio.setEngine(0, false); }
      else if (keys.restart) startRoute(g.routeIndex, true);
      else if (!g.frozen) step(dt);
    } else if (g.state === "paused") {
      if (keys.pause || keys.confirm) g.state = "playing";
      if (keys.restart) startRoute(g.routeIndex, true);
    } else if (keys.confirm) {
      AMR.audio.unlock();
      if (g.state === "title" || g.state === "won") startRoute(0, false);
      else if (g.state === "routeDone") startRoute(g.routeIndex + 1, true);
      else if (g.state === "crashed") startRoute(g.routeIndex, true);
    }
    if (g.messageT > 0) g.messageT -= dt;
    if (g.flash > 0) g.flash = Math.max(0, g.flash - dt * 2.4);
    for (const p of g.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; p.life -= dt;
    }
    g.particles = g.particles.filter(p => p.life > 0);
    AMR.render.draw(ctx, g, g.time);
    if (g.state !== "title") AMR.hud.drawHud(ctx, g);
    AMR.hud.overlay(ctx, g);
    requestAnimationFrame(frame);
  }
  // Deterministic demo hooks for screenshots: ?demo=route,dist,alt,x,score
  const demo = new URLSearchParams(location.search).get("demo");
  if (demo) {
    const [r, d, a, x, s] = demo.split(",").map(Number);
    startRoute(AMR.clamp(r || 0, 0, 2), false);
    g.dist = d || 900; g.alt = a || 420; g.x = x || 0; g.score = s || 0;
    g.hoopsTaken = g.world.hoops.filter(h => h.dist < g.dist).length;
    g.world.hoops.forEach(h => { if (h.dist < g.dist) h.taken = true; });
    g.combo = 4; g.fuel = 78; g.hull = 88; g.speed = 152; g.frozen = true;
    say("✉ Hoop! +480  combo ×4");
  }
  requestAnimationFrame(frame);
})();
