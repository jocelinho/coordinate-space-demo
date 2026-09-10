# Coordinate Space Lab

A small Swift PR-review exercise with an offline HTML spatial debugger. All image content and values are synthetic demonstration data; no production code or user photos.

Open `demo/index.html` directly in Chrome. No server, dependencies or network required. Run the Swift suite on macOS with `swift test` and the visualization math checks with `node --test demo/math.test.cjs`.

If your selected developer directory is Command Line Tools and XCTest is unavailable, use `env DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer swift test`. For the reveal use `env DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer REVEAL_BUG=1 swift test`.

## Review exercise

`main` preserves screen-coordinate storage. The `normalized-transforms` draft PR introduces normalized persistence and a shared image/editor/export pipeline in eight Swift files. It intentionally contains one rotation-order defect for a teaching exercise. Do not merge or use in production. The initially green suite tests zero sticker rotation and deliberately misses the invariant needed to expose the defect.

The HTML is a mathematical reference and defect reproduction, not a Swift runtime bridge. Its orange marker follows the draft renderer, and its teal marker follows the corrected matrix. The Swift regression can be enabled using `REVEAL_BUG=1 swift test` on the PR branch. That command is expected to fail.

## Coordinate contract

- Column vectors, top-left origin, x right / y down. Positive angles appear clockwise.
- Decode and bake EXIF orientation before entering this API. Image size and crop refer to those upright pixels. This exercise does not decode image files or implement the eight EXIF raster operations.
- Normalize against the entire upright image, **never against crop**. Values outside 0…1 are permitted.
- Crop is an axis-aligned rectangle in upright image pixels. Rotate/zoom that selected region about its center, fit/fill its rotated bounds into the target, and clip in target space. Rotated corners may expose empty regions; this is not a maximal-inscribed-rectangle auto-crop implementation.
- Editor and export share crop, image rotation, zoom and content mode, but derive their own target transforms. Different target aspect ratios can reveal different regions under fill. To export precisely the same visible composition, use matching target aspect ratios.
- Sticker width is normalized by full image width; sticker height derives from the sticker asset aspect ratio. Scaling both dimensions independently by image dimensions would distort stickers.
- Raster renderer draws into a caller-provided, top-left/y-down CGContext; configure the pixel bitmap and UIKit/AppKit context orientation at the integration boundary.
- The photo is clipped to its selected crop. Stickers are separate collage layers and are clipped to the final canvas, so they may extend beyond the photo into letterboxing.

## 7-minute walkthrough

1. **0:00–1:00** Open the draft PR. Ask: “每一行都看得懂，但旋轉到底繞哪裡？” Show the green zero-rotation test.
2. **1:00–2:30** Open HTML, use rotation 0°, then 45°. The draft sticker center orbits the canvas origin. Toggle the corrected pipeline.
3. **2:30–4:00** Change fit/fill and crop. Inspect full-image coordinates beside crop coordinates. Drag the editor sticker or use normalized sliders.
4. **4:00–5:00** Play the transform steps. Read the current matrix and the computed point. Explain that code chaining and point application order need an explicit convention.
5. **5:00–6:00** Compare translate→rotate against rotate→translate. Show the center trajectory; T×R ≠ R×T.
6. **6:00–7:00** Reveal the test checklist, then run `REVEAL_BUG=1 swift test`. Ask AI to review `CollageRenderer.swift` against this model.

For a 5-minute demo skip step playback; for 10 minutes add Feedback Mode and ask for one visual improvement live.

## Feedback

Ctrl+Shift+F (or `#f`) enables element annotations; Esc exits. “Copy for Claude” exports feedback. This demo-only helper stores feedback history in browser localStorage and sends nothing to a server.

Suggested prompts:

> normalized coordinate 是相對於完整原圖還是 crop？把兩個範圍同時畫出來。

> 選一個 sticker，顯示 screen → canvas → image → normalized → export 的每一步計算。

> 根據這個模型檢查 PR 的 transform order，指出 tests 缺少的非零旋轉案例。
