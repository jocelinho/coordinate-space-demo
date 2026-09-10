import Foundation
import CoreGraphics

public enum CollageRenderer {
    /// Maps sticker-local units (width 1, centered at zero) to output pixels.
    public static func stickerMatrix(_ state: StickerTransform,
                                     mapper: CoordinateMapper) -> CGAffineTransform {
        let center = mapper.targetPoint(state.center)
        let width = state.imageWidth(in: mapper.image.imageSize) * mapper.pixelsPerImagePixel
        let rotation = state.rotation + mapper.image.rotation
        return CGAffineTransform(rotationAngle: rotation)
            .translatedBy(x: center.x, y: center.y)
            .scaledBy(x: width, y: width)
    }

    /// The caller supplies a pixel-sized, top-left / y-down context.
    /// Closures draw decoded upright image pixels and centered local stickers.
    public static func render(in context: CGContext, mapper: CoordinateMapper,
                              stickers: [StickerTransform],
                              drawImage: (CGContext) -> Void,
                              drawSticker: (CGContext, StickerTransform, CGRect) -> Void) {
        context.saveGState()
        defer { context.restoreGState() }
        context.clip(to: CGRect(origin: .zero, size: mapper.targetSize))
        context.saveGState()
        context.concatenate(mapper.imageToTarget)
        context.clip(to: mapper.image.crop)
        drawImage(context)
        context.restoreGState()

        for state in stickers {
            context.saveGState()
            context.concatenate(stickerMatrix(state, mapper: mapper))
            let height = 1 / state.assetAspectRatio
            let rect = CGRect(x: -0.5, y: -height / 2, width: 1, height: height)
            drawSticker(context, state, rect)
            context.restoreGState()
        }
    }
}
