import Foundation
import CoreGraphics

public enum CollageRenderer {
    /// Legacy output assumes the editor's point coordinates are output pixels.
    public static func stickerMatrix(_ state: StickerTransform) -> CGAffineTransform {
        CGAffineTransform(translationX: state.center.x, y: state.center.y)
            .rotated(by: state.rotation)
            .scaledBy(x: state.scale, y: state.scale)
    }
}
