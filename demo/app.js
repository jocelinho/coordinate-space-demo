/* Reference model for the Swift PR. Canvas preview coordinates are display-only. */
const G = Geometry,
  $ = (id) => document.getElementById(id),
  W = 4032,
  H = 3024;
const scene = $("scene"),
  ctx = scene.getContext("2d");
const colors = {
  image: "#4f56c4",
  crop: "#e0891f",
  good: "#0e9488",
  canvas: "#d15b78",
  norm: "#8b5cf6",
};
let step = 0,
  timer = null,
  orderFrame = null,
  current;
const n = (id) => Number($(id).value),
  fmt = (v) => Number(v).toFixed(2),
  pair = (p) => `(${fmt(p.x)}, ${fmt(p.y)})`;
const apply = (c, m) => c.transform(...m);
function line(c, x, y, xx, yy, color) {
  c.strokeStyle = color;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(xx, yy);
  c.stroke();
}
function dot(c, p, color, r = 5) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(p.x, p.y, r, 0, Math.PI * 2);
  c.fill();
}
function axes(c, m, length = 100) {
  const o = G.point(m, { x: 0, y: 0 }),
    x = G.point(m, { x: length, y: 0 }),
    y = G.point(m, { x: 0, y: length });
  line(c, o.x, o.y, x.x, x.y, colors.image);
  line(c, o.x, o.y, y.x, y.y, colors.canvas);
  c.fillStyle = "#26273a";
  c.fillText("x", x.x + 3, x.y);
  c.fillText("y", y.x, y.y + 12);
  dot(c, o, colors.image, 3);
}
function photo(c) {
  c.fillStyle = "#d9e5f3";
  c.fillRect(0, 0, W, H);
  c.fillStyle = "#abbde5";
  c.beginPath();
  c.moveTo(0, 2400);
  c.lineTo(1000, 900);
  c.lineTo(2200, 2400);
  c.lineTo(3100, 1300);
  c.lineTo(W, 2500);
  c.lineTo(W, H);
  c.lineTo(0, H);
  c.fill();
  c.fillStyle = "#668c89";
  c.fillRect(0, 2450, W, 574);
  c.fillStyle = "#f7d286";
  c.beginPath();
  c.arc(3200, 600, 230, 0, Math.PI * 2);
  c.fill();
  c.lineWidth = 10;
  for (let i = 0; i <= 4; i++) {
    line(c, (i * W) / 4, 0, (i * W) / 4, H, "#8b5cf655");
    line(c, 0, (i * H) / 4, W, (i * H) / 4, "#8b5cf655");
  }
  c.strokeStyle = colors.image;
  c.lineWidth = 25;
  c.strokeRect(0, 0, W, H);
  c.fillStyle = colors.image;
  c.font = "100px sans-serif";
  c.fillText("UP ↑ · upright image", 100, 180);
}
function sticker(c, m, color) {
  c.save();
  apply(c, m);
  c.fillStyle = color;
  c.fillRect(-0.5, -0.35, 1, 0.7);
  c.strokeStyle = "#ffffff";
  c.lineWidth = 0.025;
  c.strokeRect(-0.5, -0.35, 1, 0.7);
  c.fillStyle = "#fff";
  c.font = ".16px sans-serif";
  c.textAlign = "center";
  c.fillText("HELLO", 0, 0.05);
  c.restore();
}
function target(
  c,
  x,
  y,
  w,
  h,
  targetW,
  targetH,
  m,
  bug,
  label,
  p,
  width,
  angle,
) {
  const d = G.mul(G.T(x, y), G.S(w / targetW)),
    mapped = G.point(m, p),
    scale = Math.hypot(m[0], m[1]);
  c.fillStyle = "#26273a";
  c.font = "16px sans-serif";
  c.fillText(label, x, y - 18);
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.fillStyle = "#eef0f4";
  c.fillRect(x, y, w, h);
  c.save();
  apply(c, G.mul(d, m));
  c.beginPath();
  c.rect(current.c.x, current.c.y, current.c.w, current.c.h);
  c.clip();
  photo(c);
  c.restore();
  // Editor uses correct placement. Draft export rotates the target-space center.
  const correct = G.mul(
    d,
    G.sticker(mapped, width * scale, angle + Math.atan2(m[1], m[0])),
  );
  sticker(c, correct, colors.good);
  if (bug) {
    const bad = G.mul(
      d,
      G.sticker(mapped, width * scale, angle + Math.atan2(m[1], m[0]), true),
    );
    sticker(c, bad, colors.crop);
  }
  c.restore();
  c.strokeStyle = colors.canvas;
  c.lineWidth = 2;
  c.strokeRect(x, y, w, h);
  axes(c, d, Math.min(targetW, targetH) * 0.18);
  return { d, mapped };
}
function render() {
  const p = { x: n("nx") * W, y: n("ny") * H },
    a = (n("angle") * Math.PI) / 180,
    ia = (n("imageAngle") * Math.PI) / 180;
  const c = G.crop(W, H, n("crop")),
    ew = n("device"),
    eh = 600,
    ex = n("size"),
    mode = $("mode").value;
  const em = G.mapper(c, ew, eh, mode, ia, n("zoom")),
    xm = G.mapper(c, ex, ex, mode, ia, n("zoom")),
    width = W * 0.12 * n("scale");
  current = { p, a, ia, c, ew, eh, ex, em, xm, width };
  for (const id of ["angle", "scale", "nx", "ny", "imageAngle", "zoom"])
    $(id + "Value").textContent =
      $(id).value + (["angle", "imageAngle"].includes(id) ? "°" : "");
  ctx.clearRect(0, 0, 1100, 510);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 1100, 510);
  ctx.font = "16px sans-serif";
  ctx.fillStyle = "#26273a";
  ctx.fillText("完整原圖 / normalized grid", 25, 30);
  const overview = G.mul(G.T(25, 100), G.S(300 / W));
  ctx.save();
  apply(ctx, overview);
  photo(ctx);
  ctx.lineWidth = 35;
  ctx.strokeStyle = colors.crop;
  ctx.strokeRect(c.x, c.y, c.w, c.h);
  sticker(ctx, G.sticker(p, width, a), colors.good);
  ctx.restore();
  axes(ctx, overview, 700);
  ctx.fillStyle = colors.norm;
  ctx.font = "14px monospace";
  ctx.fillText("(0,0)", 25, 85);
  ctx.fillText("(1,1)", 285, 345);
  ctx.fillText("crop ≠ normalized bounds", 25, 380);
  const previewH = 390,
    previewW = (ew / eh) * previewH;
  current.editor = target(
    ctx,
    375,
    70,
    previewW,
    previewH,
    ew,
    eh,
    em,
    false,
    `Editor · ${ew} × ${eh} pt`,
    p,
    width,
    a,
  );
  target(
    ctx,
    790,
    100,
    285,
    285,
    ex,
    ex,
    xm,
    $("bug").checked,
    `Export · ${ex} × ${ex} px`,
    p,
    width,
    a,
  );
  const ep = G.point(em, p),
    xp = G.point(xm, p),
    bad = G.point(G.sticker(xp, width, a + ia, true), { x: 0, y: 0 });
  $("delta").textContent = $("bug").checked
    ? `Draft PR 中心偏差 ${fmt(Math.hypot(bad.x - xp.x, bad.y - xp.y))} px。橘色若消失，代表已轉到輸出畫布外。正確位置 ${pair(xp)}；draft ${pair(bad)}。`
    : "已切換正確 pipeline：貼紙繞自己的中心旋轉；輸出解析度改變時，位置與尺寸一起等比例改變。";
  updateCoords();
  $("cropText").textContent =
    `Crop rect：(${fmt(c.x)}, ${fmt(c.y)}, ${fmt(c.w)}, ${fmt(c.h)}) px；貼紙相對 crop = ${pair({ x: (p.x - c.x) / c.w, y: (p.y - c.y) / c.h })}，但儲存值仍為 (${n("nx").toFixed(3)}, ${n("ny").toFixed(3)})。`;
  renderStep();
  renderOrder(a);
}
function updateCoords() {
  if (!current) return;
  const { p, em, xm, editor } = current,
    ep = G.point(em, p),
    xp = G.point(xm, p),
    sp = G.point(editor.d, ep),
    rect = scene.getBoundingClientRect();
  const screen = {
    x: rect.left + (sp.x * rect.width) / 1100,
    y: rect.top + (sp.y * rect.height) / 510,
  };
  const rows = [
    [
      "Screen (CSS px)",
      pair(screen),
      "canvas DOM rect + preview scale × canvas point",
    ],
    [
      "Editor canvas (pt)",
      pair(ep),
      "inverse preview transform × (screen − DOM origin)",
    ],
    ["Upright image (px)", pair(p), "inverse(imageToCanvas) × canvasPoint"],
    [
      "Normalized image",
      `(${(p.x / W).toFixed(4)}, ${(p.y / H).toFixed(4)})`,
      `imagePoint ÷ (${W}, ${H})`,
    ],
    [
      "Export (px), correct",
      pair(xp),
      "imageToExport × (normalized × imageSize)",
    ],
  ];
  $("coords").innerHTML = rows
    .map(
      (r, i) =>
        `<tr><td style="color:${Object.values(colors)[i]}">${r[0]}</td><td><code>${r[1]}</code></td><td>${r[2]}</td></tr>`,
    )
    .join("");
}
function renderStep() {
  const { p, c, em, xm, ew, eh, ia } = current,
    s = Math.hypot(em[0], em[1]);
  const center = G.T(-c.x - c.w / 2, -c.y - c.h / 2),
    scaled = G.mul(G.S(s), center),
    rotated = G.mul(G.R(ia), scaled);
  const stages = [
    [
      "原始 image coordinate",
      G.I(),
      "let imagePoint = normalized.imagePoint(in: imageSize)",
    ],
    [
      "移動原點到 crop 中心",
      center,
      ".translatedBy(x: -crop.midX, y: -crop.midY)",
    ],
    ["Scale", scaled, ".scaledBy(x: fitScale * zoom, y: fitScale * zoom)"],
    ["Rotate（照片）", rotated, ".rotated(by: imageRotation)"],
    ["Translate 到 canvas", em, "T(canvasCenter) × R × S × T(-cropCenter)"],
    [
      "Clip canvas",
      em,
      "context.clip(to: viewport) // clip 不是 affine matrix",
    ],
    [
      "轉換到 export pixels",
      xm,
      "imageToExport × inverse(imageToCanvas) × canvasPoint",
    ],
  ];
  const [title, m, code] = stages[step],
    q = G.point(m, p);
  $("stepTitle").textContent = `${step + 1}/7 · ${title}`;
  $("matrix").textContent =
    `[ ${fmt(m[0])}  ${fmt(m[2])}  ${fmt(m[4])} ]\n[ ${fmt(m[1])}  ${fmt(m[3])}  ${fmt(m[5])} ]\n[ 0.00  0.00  1.00 ]\n\npoint = ${pair(q)}`;
  $("code").textContent =
    `ImageTransform.swift / CoordinateMapper.swift\n${code}\n\n這裡是點的套用順序；Swift 的 .translatedBy/.rotated/.scaled 鏈式呼叫則從外層矩陣建立。`;
  const canvas = $("steps"),
    ct = canvas.getContext("2d");
  ct.clearRect(0, 0, 780, 330);
  ct.fillStyle = "#fff";
  ct.fillRect(0, 0, 780, 330);
  const corners = [
    { x: 0, y: 0 },
    { x: W, y: 0 },
    { x: W, y: H },
    { x: 0, y: H },
  ].map((p) => G.point(m, p));
  const points = [...corners, q, { x: 0, y: 0 }],
    minx = Math.min(...points.map((p) => p.x)),
    maxx = Math.max(...points.map((p) => p.x)),
    miny = Math.min(...points.map((p) => p.y)),
    maxy = Math.max(...points.map((p) => p.y));
  const z = Math.min(660 / (maxx - minx || 1), 250 / (maxy - miny || 1)),
    view = G.mul(G.T(60 - minx * z, 40 - miny * z), G.S(z));
  ct.save();
  if (step === 5) {
    const o = G.point(view, { x: 0, y: 0 });
    ct.beginPath();
    ct.rect(o.x, o.y, ew * z, eh * z);
    ct.clip();
  }
  ct.save();
  apply(ct, G.mul(view, m));
  photo(ct);
  ct.strokeStyle = colors.crop;
  ct.lineWidth = 20;
  ct.strokeRect(c.x, c.y, c.w, c.h);
  ct.restore();
  dot(ct, G.point(view, q), colors.good, 7);
  ct.restore();
  ct.font = "13px monospace";
  axes(ct, G.mul(view, m), 700);
  ct.fillStyle = "#26273a";
  ct.fillText(`100 display px = ${fmt(100 / z)} units`, 440, 315);
}
function renderOrder(a) {
  const ct = $("order").getContext("2d");
  ct.clearRect(0, 0, 780, 290);
  ct.fillStyle = "#fff";
  ct.fillRect(0, 0, 780, 290);
  ct.font = "15px sans-serif";
  for (const [i, bug] of [true, false].entries()) {
    const base = G.T(120 + i * 390, 105),
      m = G.mul(base, G.sticker({ x: 100, y: 60 }, 48, a, bug));
    axes(ct, base, 140);
    ct.strokeStyle = bug ? colors.crop : colors.good;
    ct.beginPath();
    for (let j = 0; j <= 90; j++) {
      const p = G.point(
        G.mul(base, G.sticker({ x: 100, y: 60 }, 1, (j * Math.PI) / 180, bug)),
        { x: 0, y: 0 },
      );
      j ? ct.lineTo(p.x, p.y) : ct.moveTo(p.x, p.y);
    }
    ct.stroke();
    sticker(ct, m, bug ? colors.crop : colors.good);
    ct.fillStyle = "#26273a";
    ct.fillText(
      bug ? "Translate → Rotate · R × T" : "Rotate → Translate · T × R",
      35 + i * 390,
      25,
    );
    ct.fillText(
      pair(G.point(G.sticker({ x: 100, y: 60 }, 1, a, bug), { x: 0, y: 0 })),
      35 + i * 390,
      270,
    );
  }
}
for (const el of document.querySelectorAll("input,select"))
  el.addEventListener("input", render);
$("zero").onclick = () => {
  $("angle").value = 0;
  render();
};
$("reveal").onclick = () => {
  $("angle").value = 45;
  render();
};
$("reset").onclick = () => {
  clearInterval(timer);
  timer = null;
  cancelAnimationFrame(orderFrame);
  $("play").textContent = "播放";
  step = 0;
  for (const [k, v] of Object.entries({
    angle: 30,
    scale: 1.5,
    nx: 0.578,
    ny: 0.47,
    mode: "fill",
    crop: 0,
    device: 390,
    size: 2048,
    imageAngle: 0,
    zoom: 1,
  }))
    $(k).value = v;
  $("bug").checked = true;
  render();
};
$("prev").onclick = () => {
  step = (step + 6) % 7;
  renderStep();
};
$("next").onclick = () => {
  step = (step + 1) % 7;
  renderStep();
};
$("play").onclick = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
    $("play").textContent = "播放";
  } else {
    $("play").textContent = "暫停";
    timer = setInterval(() => {
      step = (step + 1) % 7;
      renderStep();
    }, 1400);
  }
};
$("animateOrder").onclick = () => {
  cancelAnimationFrame(orderFrame);
  const start = performance.now();
  function tick(t) {
    const progress = Math.min(1, (t - start) / 2500);
    renderOrder((progress * Math.PI) / 2);
    if (progress < 1) orderFrame = requestAnimationFrame(tick);
  }
  orderFrame = requestAnimationFrame(tick);
};
let dragging = false;
scene.addEventListener("pointerdown", (e) => {
  const r = scene.getBoundingClientRect(),
    x = ((e.clientX - r.left) * 1100) / r.width,
    y = ((e.clientY - r.top) * 510) / r.height;
  const w = (current.ew / 600) * 390;
  if (x >= 375 && x <= 375 + w && y >= 70 && y <= 460) {
    dragging = true;
    scene.setPointerCapture(e.pointerId);
    move(e);
  }
});
function move(e) {
  if (!dragging) return;
  const r = scene.getBoundingClientRect(),
    d = {
      x: ((e.clientX - r.left) * 1100) / r.width,
      y: ((e.clientY - r.top) * 510) / r.height,
    },
    p = G.point(G.inverse(G.mul(current.editor.d, current.em)), d);
  $("nx").value = Math.max(0, Math.min(1, p.x / W));
  $("ny").value = Math.max(0, Math.min(1, p.y / H));
  render();
}
scene.addEventListener("pointermove", move);
scene.addEventListener("pointerup", () => (dragging = false));
scene.addEventListener("pointercancel", () => (dragging = false));
window.addEventListener("scroll", updateCoords, { passive: true });
window.addEventListener("resize", updateCoords);
render();
