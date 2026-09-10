(function (root) {
  const I = () => [1, 0, 0, 1, 0, 0];
  // Column vectors: mul(A, B) applies B first, then A.
  const mul = (a, b) => [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5],
  ];
  const T = (x, y) => [1, 0, 0, 1, x, y];
  const S = (s) => [s, 0, 0, s, 0, 0];
  const R = (r) => [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0];
  const point = (m, p) => ({
    x: m[0] * p.x + m[2] * p.y + m[4],
    y: m[1] * p.x + m[3] * p.y + m[5],
  });
  const inverse = (m) => {
    const d = m[0] * m[3] - m[1] * m[2];
    if (Math.abs(d) < 1e-12) throw Error("Singular transform");
    return [
      m[3] / d,
      -m[1] / d,
      -m[2] / d,
      m[0] / d,
      (m[2] * m[5] - m[3] * m[4]) / d,
      (m[1] * m[4] - m[0] * m[5]) / d,
    ];
  };
  function crop(w, h, ratio) {
    if (!ratio) return { x: 0, y: 0, w, h };
    const cw = Math.min(w, h * ratio),
      ch = cw / ratio;
    return { x: (w - cw) / 2, y: (h - ch) / 2, w: cw, h: ch };
  }
  function mapper(c, w, h, mode, angle = 0, zoom = 1) {
    const bw =
      Math.abs(Math.cos(angle)) * c.w + Math.abs(Math.sin(angle)) * c.h;
    const bh =
      Math.abs(Math.sin(angle)) * c.w + Math.abs(Math.cos(angle)) * c.h;
    const scale =
      (mode === "fill" ? Math.max(w / bw, h / bh) : Math.min(w / bw, h / bh)) *
      zoom;
    return mul(
      T(w / 2, h / 2),
      mul(R(angle), mul(S(scale), T(-c.x - c.w / 2, -c.y - c.h / 2))),
    );
  }
  function sticker(center, width, angle, bug = false) {
    return bug
      ? mul(R(angle), mul(T(center.x, center.y), S(width)))
      : mul(T(center.x, center.y), mul(R(angle), S(width)));
  }
  root.Geometry = { I, mul, T, S, R, point, inverse, crop, mapper, sticker };
  if (typeof module !== "undefined") module.exports = root.Geometry;
})(typeof globalThis !== "undefined" ? globalThis : this);
