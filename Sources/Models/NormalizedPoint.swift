import Foundation

/// Relative to the complete EXIF-upright image, not the current crop.
/// Off-image sticker centers are valid, so coordinates are not clamped.
public struct NormalizedPoint: Equatable, Codable {
    public var x: CGFloat
    public var y: CGFloat

    public init(x: CGFloat, y: CGFloat) {
        precondition(x.isFinite && y.isFinite)
        self.x = x
        self.y = y
    }

    public init(imagePoint: CGPoint, imageSize: CGSize) {
        precondition(imageSize.width > 0 && imageSize.height > 0)
        self.init(x: imagePoint.x / imageSize.width, y: imagePoint.y / imageSize.height)
    }

    public func imagePoint(in size: CGSize) -> CGPoint {
        CGPoint(x: x * size.width, y: y * size.height)
    }
}
