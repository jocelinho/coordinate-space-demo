import Foundation
import CoreGraphics

/// Input pixels must already have EXIF orientation baked in by the decoder.
/// The crop belongs to that upright image and is independent of the target.
public struct ImageTransform {
    public let imageSize: CGSize
    public let crop: CGRect
    public let rotation: CGFloat
    public let zoom: CGFloat
    public let mode: ContentMode

    public init(imageSize: CGSize, crop: CGRect? = nil,
                rotation: CGFloat = 0, zoom: CGFloat = 1,
                mode: ContentMode = .fill) {
        precondition(imageSize.width.isFinite && imageSize.height.isFinite)
        precondition(imageSize.width > 0 && imageSize.height > 0)
        precondition(rotation.isFinite && zoom.isFinite && zoom > 0)
        let bounds = CGRect(origin: .zero, size: imageSize)
        let selected = crop ?? bounds
        precondition(selected.width > 0 && selected.height > 0)
        precondition(bounds.contains(selected))
        self.imageSize = imageSize
        self.crop = selected
        self.rotation = rotation
        self.zoom = zoom
        self.mode = mode
    }

    /// Column-vector interpretation: T(target) × R × S × T(-crop center).
    /// A point encounters the rightmost operation first.
    /// Target clipping is performed separately by the renderer.
    public func matrix(to target: CGSize) -> CGAffineTransform {
        precondition(target.width.isFinite && target.height.isFinite)
        precondition(target.width > 0 && target.height > 0)
        let bounds = CropCalculator.rotatedBounds(crop.size, radians: rotation)
        let scale = CropCalculator.scale(content: bounds, target: target, mode: mode) * zoom
        return CGAffineTransform.identity
            .translatedBy(x: target.width / 2, y: target.height / 2)
            .rotated(by: rotation)
            .scaledBy(x: scale, y: scale)
            .translatedBy(x: -crop.midX, y: -crop.midY)
    }
}
