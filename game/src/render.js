// Canvas renderer: aurora sky, fjord water, snow banks, hoops, seaplane.
"use strict";
AMR.render = (() => {
  const { w: W, h: H, horizon: HOR } = AMR.VIEW;
  function sky(ctx, g, t) {
    const grad = ctx.createLinearGradient(0, 0, 0, HOR + 60);
    grad.addColorStop(0, g.world.route.sky[0]);
    grad.addColorStop(0.62, g.world.route.sky[1]);
    grad.addColorStop(1, g.world.route.sky[2]);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, HOR + 2);
    // stars
    ctx.fillStyle = "rgba(255,255,255,.8)";
    for (let i = 0; i < 90; i++) {
      const sx = (i * 173.3 + g.dist * 0.4) % W, sy = (i * 97.7) % (HOR - 90);
      ctx.globalAlpha = 0.25 + ((i * 37) % 10) / 14;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
    // aurora ribbons
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 32) {
        const y = 52 + band * 34 + Math.sin(x * 0.004 + t * 0.35 + band * 1.7) * 26
          + Math.sin(x * 0.011 - t * 0.2) * 9;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = g.world.route.aurora;
      ctx.globalAlpha = 0.34 - band * 0.09;
      ctx.lineWidth = 26 - band * 6; ctx.lineCap = "round"; ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // low sun disc
    const sun = ctx.createRadialGradient(W * 0.72, HOR - 34, 4, W * 0.72, HOR - 34, 120);
    sun.addColorStop(0, "rgba(255,236,190,.95)");
    sun.addColorStop(0.25, "rgba(255,190,110,.55)");
    sun.addColorStop(1, "rgba(255,170,90,0)");
    ctx.fillStyle = sun; ctx.fillRect(W * 0.72 - 130, HOR - 170, 260, 190);
  }
  function mountains(ctx, g, side, layer) {
    const base = HOR + 4, amp = layer === 0 ? 150 : 96;
    const shift = g.dist * (layer === 0 ? 0.12 : 0.3) + g.x * (layer === 0 ? 40 : 90);
    ctx.beginPath(); ctx.moveTo(0, base);
    for (let x = 0; x <= W; x += 24) {
      const n = Math.sin((x + shift) * 0.006 + side * 2.1 + layer) * 0.6
        + Math.sin((x + shift) * 0.017 + layer * 3) * 0.4;
      const edge = side < 0 ? AMR.clamp(1 - x / (W * 0.62), 0, 1)
        : AMR.clamp((x - W * 0.38) / (W * 0.62), 0, 1);
      ctx.lineTo(x, base - Math.max(0, (0.55 + n * 0.45)) * amp * edge);
    }
    ctx.lineTo(W, base); ctx.closePath();
    ctx.fillStyle = layer === 0 ? "rgba(38,74,104,.85)" : "rgba(24,52,80,.95)";
    ctx.fill();
    ctx.strokeStyle = "rgba(220,242,255,.5)"; ctx.lineWidth = 2; ctx.stroke();
  }
  function project(g, dist, x, alt) {
    const dz = dist - g.dist;
    if (dz < 6) return null;
    const s = 900 / dz;
    const bend = g.world.bendAt(dist) - g.world.bendAt(g.dist);
    return {
      x: W / 2 + (x - g.x + bend) * 430 * s,
      y: HOR + (g.alt - alt) * 0.62 * s + 26 * s,
      s, dz
    };
  }
  function fjord(ctx, g) {
    // water base
    const grad = ctx.createLinearGradient(0, HOR, 0, H);
    grad.addColorStop(0, "#2e7fa8"); grad.addColorStop(0.4, "#17557e");
    grad.addColorStop(1, "#0a3355");
    ctx.fillStyle = grad; ctx.fillRect(0, HOR, W, H - HOR);
    // perspective strips: snow banks either side of the water lane
    const step = 90, start = Math.floor(g.dist / step) * step;
    for (let i = 26; i >= 0; i--) {
      const d0 = start + i * step, d1 = d0 + step;
      const p = (d, x) => project(g, d, x, 0);
      const half0 = AMR.fjordHalfWidth(d0), half1 = AMR.fjordHalfWidth(d1);
      const a = p(d0, -half0), b = p(d0, half0), c = p(d1, half1), e = p(d1, -half1);
      if (!a || !b || !c || !e) continue;
      const shade = i % 2 ? "rgba(255,255,255,.05)" : "rgba(0,40,80,.10)";
      ctx.fillStyle = shade;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      ctx.lineTo(c.x, c.y); ctx.lineTo(e.x, e.y); ctx.closePath(); ctx.fill();
      // banks
      ctx.fillStyle = i % 2 ? "#dceef8" : "#c8e2f2";
      ctx.beginPath(); ctx.moveTo(0, a.y); ctx.lineTo(a.x, a.y);
      ctx.lineTo(e.x, e.y); ctx.lineTo(0, e.y); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(W, b.y); ctx.lineTo(b.x, b.y);
      ctx.lineTo(c.x, c.y); ctx.lineTo(W, c.y); ctx.closePath(); ctx.fill();
    }
    // sun glitter lane
    ctx.fillStyle = "rgba(255,205,130,.16)";
    ctx.beginPath();
    ctx.moveTo(W * 0.66, HOR); ctx.lineTo(W * 0.78, HOR);
    ctx.lineTo(W * 0.92, H); ctx.lineTo(W * 0.52, H); ctx.closePath(); ctx.fill();
  }
  function berg(ctx, p, size) {
    const wdt = 90 * size * p.s, hgt = 54 * size * p.s;
    if (wdt < 3) return;
    ctx.fillStyle = "#eaf7ff";
    ctx.beginPath();
    ctx.moveTo(p.x - wdt, p.y); ctx.lineTo(p.x - wdt * 0.35, p.y - hgt);
    ctx.lineTo(p.x + wdt * 0.2, p.y - hgt * 0.72); ctx.lineTo(p.x + wdt, p.y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(120,190,230,.55)";
    ctx.beginPath(); ctx.moveTo(p.x - wdt * 0.35, p.y - hgt);
    ctx.lineTo(p.x + wdt * 0.2, p.y - hgt * 0.72); ctx.lineTo(p.x + wdt, p.y);
    ctx.lineTo(p.x, p.y); ctx.closePath(); ctx.fill();
  }
  function village(ctx, g, v) {
    const p = project(g, v.dist, v.side * (AMR.fjordHalfWidth(v.dist) + 0.34), 0);
    if (!p || p.s > 2.4) return;
    for (let i = 0; i < v.houses; i++) {
      const hx = p.x + (i - v.houses / 2) * 26 * p.s;
      const hw = 20 * p.s, hh = 15 * p.s;
      ctx.fillStyle = ["#c0392b", "#e67e22", "#f1c40f", "#ecf0f1"][i % 4];
      ctx.fillRect(hx - hw / 2, p.y - hh, hw, hh);
      ctx.fillStyle = "#5d3a2a";
      ctx.beginPath(); ctx.moveTo(hx - hw * 0.62, p.y - hh);
      ctx.lineTo(hx, p.y - hh * 1.7); ctx.lineTo(hx + hw * 0.62, p.y - hh);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffe9a8";
      ctx.fillRect(hx - hw * 0.16, p.y - hh * 0.66, hw * 0.32, hh * 0.34);
    }
    if (!v.delivered && p.dz < 1500) {
      ctx.fillStyle = "#fff"; ctx.font = `bold ${Math.max(11, 15 * p.s)}px sans-serif`;
      ctx.textAlign = "center"; ctx.fillText("✉ MAIL", p.x, p.y - 46 * p.s);
    }
  }
  function hoop(ctx, g, h, t) {
    const p = project(g, h.dist, h.x, h.alt);
    if (!p || p.s > 3.2) return;
    const r = 76 * p.s;
    ctx.lineWidth = Math.max(2, 13 * p.s);
    ctx.strokeStyle = h.taken ? "rgba(120,255,170,.25)"
      : h.missed ? "rgba(255,120,120,.3)" : "#ffd34d";
    ctx.shadowColor = "#ffb300"; ctx.shadowBlur = h.taken || h.missed ? 0 : 18 * p.s;
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = Math.max(1, 3 * p.s);
    ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.86, t * 1.4, t * 1.4 + 4.2); ctx.stroke();
    if (!h.taken && !h.missed && p.dz < 900) {
      ctx.fillStyle = "#fff8dc"; ctx.textAlign = "center";
      ctx.font = `bold ${Math.max(12, 20 * p.s)}px sans-serif`;
      ctx.fillText("✉", p.x, p.y + 7 * p.s);
    }
  }
  function spire(ctx, g, sp) {
    const p = project(g, sp.dist, sp.x, 0);
    if (!p || p.s > 3) return;
    const hgt = sp.height * 0.62 * p.s, wdt = 46 * p.s;
    const grad = ctx.createLinearGradient(p.x - wdt, 0, p.x + wdt, 0);
    grad.addColorStop(0, "#bfe6f7"); grad.addColorStop(0.5, "#ffffff");
    grad.addColorStop(1, "#7fb8d8");
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(p.x - wdt, p.y); ctx.lineTo(p.x, p.y - hgt);
    ctx.lineTo(p.x + wdt, p.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,80,80,.9)";
    ctx.beginPath(); ctx.arc(p.x, p.y - hgt, Math.max(2, 5 * p.s), 0, Math.PI * 2); ctx.fill();
  }
  function plane(ctx, g, t) {
    const cx = W / 2, cy = H * 0.68 + Math.sin(t * 2.1) * 4 - g.pitchVis * 26;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(g.bank * 0.5);
    const s = 1.55;
    ctx.scale(s, s);
    // tail
    ctx.fillStyle = "#c0392b";
    ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(0, -58); ctx.lineTo(10, -34);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(-34, -30, 68, 9);
    // wings
    const wingGrad = ctx.createLinearGradient(-120, 0, 120, 0);
    wingGrad.addColorStop(0, "#e74c3c"); wingGrad.addColorStop(0.5, "#f5f6fa");
    wingGrad.addColorStop(1, "#e74c3c");
    ctx.fillStyle = wingGrad;
    ctx.beginPath(); ctx.moveTo(-128, 6); ctx.lineTo(-16, -12); ctx.lineTo(16, -12);
    ctx.lineTo(128, 6); ctx.lineTo(118, 16); ctx.lineTo(-118, 16); ctx.closePath(); ctx.fill();
    // fuselage
    const body = ctx.createLinearGradient(0, -30, 0, 34);
    body.addColorStop(0, "#ffffff"); body.addColorStop(1, "#b8c9d9");
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 0, 21, 40, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c0392b"; ctx.fillRect(-21, 12, 42, 8);
    // canopy
    ctx.fillStyle = "#1d4e6e";
    ctx.beginPath(); ctx.ellipse(0, -14, 13, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(160,225,255,.8)";
    ctx.beginPath(); ctx.ellipse(-4, -20, 5, 8, -0.4, 0, Math.PI * 2); ctx.fill();
    // floats + struts
    ctx.strokeStyle = "#7f8c9b"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-12, 22); ctx.lineTo(-30, 44);
    ctx.moveTo(12, 22); ctx.lineTo(30, 44); ctx.stroke();
    ctx.fillStyle = "#e67e22";
    ctx.beginPath(); ctx.ellipse(-32, 48, 9, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(32, 48, 9, 26, 0, 0, Math.PI * 2); ctx.fill();
    // mail sacks
    ctx.fillStyle = "#8a5a33";
    ctx.beginPath(); ctx.ellipse(-24, 4, 8, 11, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(24, 4, 8, 11, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // prop wash streaks when boosting
    if (g.boosting) {
      ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 3;
      for (let i = 0; i < 7; i++) {
        const y = cy - 60 + i * 26, len = 60 + ((t * 700 + i * 53) % 90);
        ctx.beginPath(); ctx.moveTo(cx - 190, y); ctx.lineTo(cx - 190 + len, y);
        ctx.moveTo(cx + 190, y); ctx.lineTo(cx + 190 - len, y); ctx.stroke();
      }
    }
  }
  function particles(ctx, g) {
    for (const p of g.particles) {
      ctx.globalAlpha = AMR.clamp(p.life, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  return {
    project,
    draw(ctx, g, t) {
      sky(ctx, g, t);
      mountains(ctx, g, -1, 0); mountains(ctx, g, 1, 0);
      mountains(ctx, g, -1, 1); mountains(ctx, g, 1, 1);
      fjord(ctx, g);
      const items = [];
      for (const b of g.world.bergs) items.push({ d: b.dist, f: () => {
        const p = project(g, b.dist, b.x, 0); if (p) berg(ctx, p, b.size); } });
      for (const v of g.world.villages) items.push({ d: v.dist, f: () => village(ctx, g, v) });
      for (const sp of g.world.spires) items.push({ d: sp.dist, f: () => spire(ctx, g, sp) });
      for (const h of g.world.hoops) items.push({ d: h.dist, f: () => hoop(ctx, g, h, t) });
      items.filter(i => i.d > g.dist + 4 && i.d < g.dist + 2600)
        .sort((a, b) => b.d - a.d).forEach(i => i.f());
      plane(ctx, g, t);
      particles(ctx, g);
      if (g.flash > 0) {
        ctx.fillStyle = `rgba(255,90,60,${g.flash * 0.35})`;
        ctx.fillRect(0, 0, W, H);
      }
    }
  };
})();
