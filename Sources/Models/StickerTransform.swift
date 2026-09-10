import Foundation

/// Persistence has no device-point or export-pixel dimensions.
/// Width uses image width; height uses asset aspect ratio to avoid distortion.
public struct StickerTransform: Codable {
    public var center: NormalizedPoint
    public var normalizedWidth: CGFloat
    public var assetAspectRatio: CGFloat
    public var scale: CGFloat
    /// Radians in a top-left / y-down coordinate system (clockwise positive).
    public var rotation: CGFloat

    public init(center: NormalizedPoint, normalizedWidth: CGFloat = 0.12,
                assetAspectRatio: CGFloat = 10.0 / 7.0,
                scale: CGFloat = 1, rotation: CGFloat = 0) {
        precondition(normalizedWidth.isFinite && normalizedWidth > 0)
        precondition(assetAspectRatio.isFinite && assetAspectRatio > 0)
        precondition(scale.isFinite && scale > 0 && rotation.isFinite)
        self.center = center
        self.normalizedWidth = normalizedWidth
        self.assetAspectRatio = assetAspectRatio
        self.scale = scale
        self.rotation = rotation
    }

    public func imageWidth(in size: CGSize) -> CGFloat {
        normalizedWidth * size.width * scale
    }
}
