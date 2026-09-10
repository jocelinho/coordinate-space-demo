# Coordinate Space Lab

A small Swift PR-review exercise with an offline HTML spatial debugger. All image content and values are synthetic demonstration data; no production code or user photos.

Open `demo/index.html` directly in Chrome. No server, dependencies or network required. Run the Swift suite on macOS with `swift test` and the visualization math checks with `node --test demo/math.test.cjs`.

If your selected developer directory is Command Line Tools and XCTest is unavailable, use `env DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer swift test`. For the reveal use `env DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer REVEAL_BUG=1 swift test`.

## Review exercise

`main` preserves screen-coordinate storage. The `normalized-transforms` draft PR introduces normalized persistence and a shared image/editor/export pipeline in eight Swift files. It intentionally contains one rotation-order defect for a teaching exercise. Do not merge or use in production. The initially green suite tests zero sticker rotation and deliberately misses the invariant needed to expose the defect.

The HTML is a mathematical reference and defect reproduction, not a Swift runtime bridge. The editor shows the editable composition; export renders only the draft PR's output, with no corrected overlay or explanatory hints. The Swift regression can be enabled using `REVEAL_BUG=1 swift test` on the PR branch. That command is expected to fail.

## Coordinate contract

- Column vectors, top-left origin, x right / y down. Positive angles appear clockwise.
- Decode and bake EXIF orientation before entering this API. Image size and crop refer to those upright pixels. This exercise does not decode image files or implement the eight EXIF raster operations.
- Normalize against the entire upright image, **never against crop**. Values outside 0…1 are permitted.
- Crop is an axis-aligned rectangle in upright image pixels. Rotate/zoom that selected region about its center, fit/fill its rotated bounds into the target, and clip in target space. Rotated corners may expose empty regions; this is not a maximal-inscribed-rectangle auto-crop implementation.
- Editor and export share crop, image rotation, zoom and content mode, but derive their own target transforms. Different target aspect ratios can reveal different regions under fill. To export precisely the same visible composition, use matching target aspect ratios.
- Sticker width is normalized by full image width; sticker height derives from the sticker asset aspect ratio. Scaling both dimensions independently by image dimensions would distort stickers.
- Raster renderer draws into a caller-provided, top-left/y-down CGContext; configure the pixel bitmap and UIKit/AppKit context orientation at the integration boundary.
- The photo is clipped to its selected crop. Stickers are separate collage layers and are clipped to the final canvas, so they may extend beyond the photo into letterboxing.

## Reviewer workflow

Open the HTML, drag the sticker, adjust rotation and scale, then click **輸出預覽**. The exported image is a snapshot: subsequent edits require another export. **下載 PNG** saves that exact snapshot at the selected resolution.

Additional canvas, fit/fill, crop, photo rotation/zoom, and export resolution options are collapsed under **畫布設定**. Arrow keys move the sticker when the editor canvas is focused; Shift moves ten points at a time. Reset returns to zero sticker rotation and clears the export.

The UI contains no coordinate tables, transform lessons, corrected output, bug labels, or answer reveal. Review the resulting behavior as you would an ordinary editor.

## Feedback

Ctrl+Shift+F (or `#f`) enables element annotations; Esc exits. “Copy for Claude” exports feedback. This demo-only helper stores feedback history in browser localStorage and sends nothing to a server.

Suggested prompts:

> normalized coordinate 是相對於完整原圖還是 crop？把兩個範圍同時畫出來。

> 選一個 sticker，顯示 screen → canvas → image → normalized → export 的每一步計算。

> 根據這個模型檢查 PR 的 transform order，指出 tests 缺少的非零旋轉案例。
