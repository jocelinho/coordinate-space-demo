import Foundation

/// Legacy persistence: points measured in the editor that created this state.
public struct StickerTransform {
    public var center: CGPoint
    public var scale: CGFloat
    public var rotation: CGFloat

    public init(center: CGPoint, scale: CGFloat = 1, rotation: CGFloat = 0) {
        self.center = center
        self.scale = scale
        self.rotation = rotation
    }
}
