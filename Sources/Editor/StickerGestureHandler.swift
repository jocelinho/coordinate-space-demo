import Foundation

public enum StickerGestureHandler {
    public static func moved(_ state: StickerTransform, to point: CGPoint) -> StickerTransform {
        var result = state
        result.center = point
        return result
    }
}
