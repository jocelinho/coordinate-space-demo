const { test } = require("node:test");
const assert = require("node:assert/strict");
const G = require("./math.js");
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} != ${b}`);
test("image → target → image round trip across crops, modes and rotations", () => {
  for (const mode of ["fit", "fill"])
    for (const ratio of [0, 1, 4 / 3, 16 / 9])
      for (const angle of [0, 0.3, Math.PI / 2]) {
        const c = G.crop(4032, 3024, ratio),
          m = G.mapper(c, 390, 600, mode, angle, 1.5),
          p = { x: 2330, y: 1420 };
        const q = G.point(G.inverse(m), G.point(m, p));
        near(q.x, p.x);
        near(q.y, p.y);
      }
});
test("resolution doubles every target coordinate with same aspect ratio", () => {
  const c = G.crop(4032, 3024, 1),
    p = { x: 2330, y: 1420 };
  const a = G.point(G.mapper(c, 1024, 1024, "fill"), p),
    b = G.point(G.mapper(c, 2048, 2048, "fill"), p);
  near(b.x, 2 * a.x);
  near(b.y, 2 * a.y);
});
test("correct rotation preserves center; draft passes zero but fails nonzero rotation", () => {
  const p = { x: 2330, y: 1420 };
  for (const r of [0, 0.3, Math.PI / 4]) {
    const q = G.point(G.sticker(p, 600, r), { x: 0, y: 0 });
    near(q.x, p.x);
    near(q.y, p.y);
  }
  const zero = G.point(G.sticker(p, 600, 0, true), { x: 0, y: 0 });
  near(zero.x, p.x);
  const bad = G.point(G.sticker(p, 600, Math.PI / 4, true), { x: 0, y: 0 });
  assert.ok(Math.hypot(bad.x - p.x, bad.y - p.y) > 100);
});
test("crop center maps to target center and normalization stays full-image relative", () => {
  const c = G.crop(4032, 3024, 1),
    p = { x: c.x, y: c.y },
    m = G.mapper(c, 2048, 2048, "fill");
  near(G.point(m, p).x, 0);
  assert.equal(p.x / 4032, 0.125);
  const center = G.point(m, { x: c.x + c.w / 2, y: c.y + c.h / 2 });
  near(center.x, 1024);
  near(center.y, 1024);
});
