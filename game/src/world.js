// World generation: mail hoops, ice spires, villages and the fjord spine.
"use strict";
AMR.makeWorld = function makeWorld(routeIndex) {
  const route = AMR.ROUTES[routeIndex];
  AMR.reseed(9100 + routeIndex * 733);
  const hoops = [], spires = [], villages = [], bergs = [];
  for (let i = 0; i < route.rings; i++) {
    hoops.push({
      dist: 700 + i * ((route.goal - 1200) / route.rings) + AMR.rand() * 260,
      x: (AMR.rand() * 2 - 1) * 0.62,
      alt: 180 + AMR.rand() * 560,
      taken: false, missed: false
    });
  }
  for (let i = 0; i < route.spires; i++) {
    spires.push({
      dist: 900 + i * ((route.goal - 1400) / route.spires) + AMR.rand() * 380,
      x: (AMR.rand() * 2 - 1) * 0.8,
      height: 200 + AMR.rand() * 420, grazed: false
    });
  }
  for (let d = 1400; d < route.goal; d += 1700) {
    villages.push({ dist: d + AMR.rand() * 300, side: AMR.rand() < 0.5 ? -1 : 1,
      houses: 5 + Math.floor(AMR.rand() * 6), delivered: false });
  }
  for (let i = 0; i < 46; i++) {
    bergs.push({ dist: AMR.rand() * route.goal, x: (AMR.rand() * 2 - 1) * 1.5,
      size: 0.4 + AMR.rand() * 1.3 });
  }
  return { route, hoops, spires, villages, bergs,
    bendAt: d => Math.sin(d * 0.00042 + routeIndex) * 0.34 };
};
AMR.fjordHalfWidth = function fjordHalfWidth(dist) {
  return 0.86 + Math.sin(dist * 0.0011) * 0.14;
};
