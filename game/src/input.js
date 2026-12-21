// Keyboard + mouse steering. Mouse position banks and pitches the plane.
"use strict";
AMR.input = (() => {
  const down = new Set();
  const mouse = { x: 0, y: 0, active: false, down: false };
  const pressed = new Set();
  addEventListener("keydown", e => {
    if (!down.has(e.code)) pressed.add(e.code);
    down.add(e.code);
    if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
    AMR.audio.unlock();
  });
  addEventListener("keyup", e => down.delete(e.code));
  addEventListener("mousemove", e => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = (e.clientY / innerHeight) * 2 - 1;
    mouse.active = true;
  });
  addEventListener("mousedown", () => { mouse.down = true; AMR.audio.unlock(); });
  addEventListener("mouseup", () => { mouse.down = false; });
  const any = codes => codes.some(c => down.has(c));
  const hit = codes => codes.some(c => pressed.has(c));
  return {
    axis() {
      let bank = (any(AMR.KEYS.right) ? 1 : 0) - (any(AMR.KEYS.left) ? 1 : 0);
      let pitch = (any(AMR.KEYS.up) ? 1 : 0) - (any(AMR.KEYS.down) ? 1 : 0);
      if (mouse.active && Math.abs(mouse.x) > 0.08) bank += mouse.x * 1.15;
      if (mouse.active && Math.abs(mouse.y) > 0.1) pitch += -mouse.y * 1.05;
      return { bank: AMR.clamp(bank, -1, 1), pitch: AMR.clamp(pitch, -1, 1),
        boost: any(AMR.KEYS.boost) || mouse.down };
    },
    consume() {
      const out = { pause: hit(AMR.KEYS.pause), mute: hit(AMR.KEYS.mute),
        restart: hit(AMR.KEYS.restart),
        confirm: hit(["Enter", "Space", "KeyE"]) || mouse.down };
      pressed.clear(); return out;
    }
  };
})();
