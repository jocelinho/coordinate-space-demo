import Foundation

public enum StickerGestureHandler {
    /// The UI converts screen coordinates into its canvas before calling this.
    public static func moved(_ state: StickerTransform, to canvasPoint: CGPoint,
                             mapper: CoordinateMapper) -> StickerTransform {
        var result = state
        result.center = mapper.normalizedPoint(canvasPoint)
        return result
    }

    /// Deltas are incremental, not recognizer totals since gesture start.
    public static func transformed(_ state: StickerTransform, scaleDelta: CGFloat,
                                   rotationDelta: CGFloat) -> StickerTransform {
        precondition(scaleDelta.isFinite && scaleDelta > 0 && rotationDelta.isFinite)
        var result = state
        result.scale *= scaleDelta
        result.rotation += rotationDelta
        return result
    }
}
