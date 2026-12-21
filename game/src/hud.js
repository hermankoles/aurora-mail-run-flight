// HUD: lit instruments (ALT / SPD / HDG), compass tape, bars, menus.
"use strict";
AMR.hud = (() => {
  const { w: W, h: H } = AMR.VIEW;
  function panel(ctx, x, y, w, h) {
    ctx.fillStyle = "rgba(6,26,42,.78)";
    ctx.strokeStyle = "rgba(140,220,255,.55)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke();
  }
  function gauge(ctx, x, y, label, value, unit, frac, color) {
    panel(ctx, x, y, 148, 74);
    ctx.fillStyle = "#8fd8ff"; ctx.font = "bold 15px sans-serif"; ctx.textAlign = "left";
    ctx.fillText(label, x + 14, y + 24);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 30px sans-serif";
    ctx.fillText(value, x + 14, y + 56);
    ctx.fillStyle = "#bfe9ff"; ctx.font = "13px sans-serif";
    ctx.fillText(unit, x + 14 + ctx.measureText(value).width + 34, y + 56);
    ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(x + 14, y + 63, 120, 5);
    ctx.fillStyle = color; ctx.fillRect(x + 14, y + 63, 120 * AMR.clamp(frac, 0, 1), 5);
  }
  function compass(ctx, g) {
    const cx = W / 2, y = 18, wdt = 420;
    panel(ctx, cx - wdt / 2, y, wdt, 46);
    ctx.save(); ctx.beginPath(); ctx.rect(cx - wdt / 2 + 6, y + 4, wdt - 12, 38); ctx.clip();
    ctx.textAlign = "center"; ctx.font = "bold 16px sans-serif";
    const names = { 0: "N", 45: "NE", 90: "E", 135: "SE", 180: "S", 225: "SW", 270: "W", 315: "NW" };
    for (let d = -90; d <= 90; d += 15) {
      const heading = ((Math.round(g.heading / 15) * 15 + d) % 360 + 360) % 360;
      const x = cx + (d - (g.heading % 15)) * 3.4;
      ctx.fillStyle = names[heading] ? "#ffd34d" : "rgba(200,235,255,.7)";
      ctx.fillText(names[heading] || String(heading), x, y + 30);
      ctx.fillRect(x - 1, y + 36, 2, 6);
    }
    ctx.restore();
    ctx.fillStyle = "#ff5a4d";
    ctx.beginPath(); ctx.moveTo(cx - 7, y + 46); ctx.lineTo(cx + 7, y + 46);
    ctx.lineTo(cx, y + 56); ctx.closePath(); ctx.fill();
  }
  function bar(ctx, x, y, label, frac, color) {
    ctx.fillStyle = "#dff4ff"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "left";
    ctx.fillText(label, x, y - 6);
    ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(x, y, 170, 12);
    ctx.fillStyle = frac < 0.22 ? "#ff5a4d" : color;
    ctx.fillRect(x, y, 170 * AMR.clamp(frac, 0, 1), 12);
    ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.strokeRect(x, y, 170, 12);
  }
  function drawHud(ctx, g) {
    compass(ctx, g);
    gauge(ctx, 22, H - 96, "ALT", String(Math.round(g.alt)), "ft",
      g.alt / AMR.PLANE.maxAlt, "#57ffb0");
    gauge(ctx, 182, H - 96, "SPD", String(Math.round(g.speed)), "kt",
      g.speed / AMR.PLANE.maxSpeed, "#6ef2ff");
    gauge(ctx, W - 170, H - 96, "HDG",
      String(Math.round(g.heading)).padStart(3, "0") + "°", "",
      (g.heading % 360) / 360, "#ffd34d");
    panel(ctx, 22, 18, 252, 118);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 19px sans-serif"; ctx.textAlign = "left";
    ctx.fillText(g.world.route.name, 38, 46);
    ctx.font = "16px sans-serif"; ctx.fillStyle = "#bfe9ff";
    ctx.fillText(`Score ${g.score}   Combo ×${g.combo}`, 38, 72);
    ctx.fillText(`✉ Hoops ${g.hoopsTaken}/${g.world.hoops.length}   Villages ${g.deliveries}`, 38, 96);
    const prog = AMR.clamp(g.dist / g.world.route.goal, 0, 1);
    ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(38, 108, 220, 10);
    ctx.fillStyle = "#57ffb0"; ctx.fillRect(38, 108, 220 * prog, 10);
    ctx.fillStyle = "#dff4ff"; ctx.font = "13px sans-serif";
    ctx.fillText(`${Math.max(0, Math.round(g.world.route.goal - g.dist))} m to the dock`, 38, 132);
    bar(ctx, W - 196, 52, "FUEL", g.fuel / 100, "#ffb347");
    bar(ctx, W - 196, 96, "HULL", g.hull / 100, "#57ffb0");
    if (g.message && g.messageT > 0) {
      ctx.textAlign = "center"; ctx.font = "bold 34px sans-serif";
      ctx.fillStyle = "rgba(0,0,0,.45)";
      ctx.fillText(g.message, W / 2 + 2, 150);
      ctx.fillStyle = "#ffe9a8"; ctx.fillText(g.message, W / 2, 148);
    }
    if (g.stall) {
      ctx.textAlign = "center"; ctx.font = "bold 26px sans-serif";
      ctx.fillStyle = "#ff5a4d"; ctx.fillText("⚠ STALL — nose down / boost!", W / 2, 196);
    }
  }
  function centerText(ctx, lines) {
    ctx.textAlign = "center";
    let y = H / 2 - lines.length * 26;
    for (const [text, size, color] of lines) {
      ctx.font = `bold ${size}px sans-serif`; ctx.fillStyle = color;
      ctx.fillText(text, W / 2, y); y += size + 16;
    }
  }
  function overlay(ctx, g) {
    if (g.state === "playing") return;
    ctx.fillStyle = "rgba(4,18,32,.55)"; ctx.fillRect(0, 0, W, H);
    if (g.state === "title") {
      centerText(ctx, [
        ["✉ AURORA MAIL RUN ✉", 58, "#ffe9a8"],
        ["Fly the dawn fjords. Thread the mail hoops. Mind the ice.", 24, "#dff4ff"],
        ["← → / A D or mouse — bank      ↑ ↓ / W S — climb & sink", 21, "#bfe9ff"],
        ["SHIFT / SPACE / hold mouse — boost      P pause · M mute · R restart", 21, "#bfe9ff"],
        ["Press ENTER or click to take off", 28, "#57ffb0"]
      ]);
    } else if (g.state === "paused") {
      centerText(ctx, [["⏸ PAUSED", 48, "#ffe9a8"],
        ["P / ESC to resume · R to restart route", 22, "#dff4ff"]]);
    } else if (g.state === "routeDone") {
      centerText(ctx, [[`🛬 ${g.world.route.name} delivered!`, 44, "#57ffb0"],
        [`Score ${g.score} · Hoops ${g.hoopsTaken}/${g.world.hoops.length} · Villages ${g.deliveries}`, 24, "#ffffff"],
        ["ENTER for the next route", 26, "#ffe9a8"]]);
    } else if (g.state === "won") {
      centerText(ctx, [["🏆 ALL MAIL DELIVERED!", 52, "#ffe9a8"],
        [`Final score ${g.score} · best combo ×${g.bestCombo}`, 26, "#ffffff"],
        ["ENTER to fly again", 26, "#57ffb0"]]);
    } else if (g.state === "crashed") {
      centerText(ctx, [[`💥 ${g.crashReason}`, 44, "#ff8a7a"],
        [`Score ${g.score} on ${g.world.route.name}`, 24, "#ffffff"],
        ["ENTER to retry the route", 26, "#ffe9a8"]]);
    }
  }
  return { drawHud, overlay };
})();
