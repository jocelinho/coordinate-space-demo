/* JavaScript reference for the Swift PR, using the same matrix convention. */
const G = Geometry;
const $ = (id) => document.getElementById(id);
const W = 4032,
  H = 3024;
const editor = $("editor"),
  preview = $("export");
const state = { x: 0.578, y: 0.47 };
let rendered = null,
  drag = null;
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
}
function matrices(width, height, exporting) {
  const crop = G.crop(W, H, Number($("crop").value));
  const rotation = (Number($("imageAngle").value) * Math.PI) / 180;
  const image = G.mapper(
    crop,
    width,
    height,
    $("mode").value,
    rotation,
    Number($("zoom").value),
  );
  const center = G.point(image, { x: state.x * W, y: state.y * H });
  const size =
    W * 0.12 * Number($("scale").value) * Math.hypot(image[0], image[1]);
  // Export mirrors CollageRenderer.stickerMatrix's order of operations.
  const sticker = G.sticker(
    center,
    size,
    (Number($("angle").value) * Math.PI) / 180 + rotation,
    exporting,
  );
  return { image, sticker, crop };
}
function draw(canvas, exporting) {
  const c = canvas.getContext("2d"),
    m = matrices(canvas.width, canvas.height, exporting);
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = "#eef0f4";
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.save();
  c.transform(...m.image);
  c.beginPath();
  c.rect(m.crop.x, m.crop.y, m.crop.w, m.crop.h);
  c.clip();
  photo(c);
  c.restore();
  c.save();
  c.transform(...m.sticker);
  c.fillStyle = "#0e9488";
  c.fillRect(-0.5, -0.35, 1, 0.7);
  c.strokeStyle = "#fff";
  c.lineWidth = 0.025;
  c.strokeRect(-0.5, -0.35, 1, 0.7);
  c.fillStyle = "#fff";
  c.font = ".16px sans-serif";
  c.textAlign = "center";
  c.fillText("HELLO", 0, 0.05);
  c.restore();
}
function update() {
  editor.width = Number($("device").value);
  draw(editor, false);
  for (const [id, suffix] of [
    ["angle", "°"],
    ["scale", "×"],
    ["imageAngle", "°"],
    ["zoom", "×"],
  ])
    $(id + "Value").textContent = $(id).value + suffix;
  if (rendered) $("status").textContent = "編輯內容已變更，請重新輸出。";
}
function exportImage() {
  rendered = document.createElement("canvas");
  rendered.width = rendered.height = Number($("size").value);
  draw(rendered, true);
  const c = preview.getContext("2d");
  c.clearRect(0, 0, preview.width, preview.height);
  c.drawImage(rendered, 0, 0, preview.width, preview.height);
  $("status").textContent = rendered.width + " × " + rendered.height + " px";
  $("download").disabled = false;
}
function pointer(event) {
  const rect = editor.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) * editor.width) / rect.width,
    y: ((event.clientY - rect.top) * editor.height) / rect.height,
  };
}
editor.addEventListener("pointerdown", (event) => {
  const p = pointer(event),
    m = matrices(editor.width, editor.height, false);
  const local = G.point(G.inverse(m.sticker), p);
  if (Math.abs(local.x) > 0.5 || Math.abs(local.y) > 0.35) return;
  const image = G.point(G.inverse(m.image), p);
  drag = { x: image.x - state.x * W, y: image.y - state.y * H };
  editor.setPointerCapture(event.pointerId);
  editor.focus();
});
editor.addEventListener("pointermove", (event) => {
  if (!drag) return;
  const m = matrices(editor.width, editor.height, false);
  const p = G.point(G.inverse(m.image), pointer(event));
  state.x = (p.x - drag.x) / W;
  state.y = (p.y - drag.y) / H;
  update();
});
for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
  editor.addEventListener(type, () => {
    drag = null;
  });
editor.addEventListener("keydown", (event) => {
  const deltas = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  };
  if (!deltas[event.key]) return;
  event.preventDefault();
  const m = matrices(editor.width, editor.height, false),
    p = G.point(m.image, { x: state.x * W, y: state.y * H });
  const amount = event.shiftKey ? 10 : 1;
  p.x += deltas[event.key][0] * amount;
  p.y += deltas[event.key][1] * amount;
  const image = G.point(G.inverse(m.image), p);
  state.x = image.x / W;
  state.y = image.y / H;
  update();
});
for (const element of document.querySelectorAll("input,select"))
  element.addEventListener("input", update);
$("exportButton").onclick = exportImage;
$("download").onclick = () => {
  if (!rendered) return;
  const link = document.createElement("a");
  link.download = "collage.png";
  link.href = rendered.toDataURL("image/png");
  link.click();
};
$("reset").onclick = () => {
  state.x = 0.578;
  state.y = 0.47;
  for (const [id, value] of Object.entries({
    angle: 0,
    scale: 1.5,
    imageAngle: 0,
    zoom: 1,
    crop: 0,
    mode: "fill",
    device: 390,
    size: 2048,
  }))
    $(id).value = value;
  rendered = null;
  preview.getContext("2d").clearRect(0, 0, preview.width, preview.height);
  $("download").disabled = true;
  $("status").textContent = "尚未輸出";
  update();
};
update();
