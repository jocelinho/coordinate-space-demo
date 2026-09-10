import Foundation
import CoreGraphics

public struct CoordinateMapper {
    public let image: ImageTransform
    public let targetSize: CGSize
    public let imageToTarget: CGAffineTransform

    public init(image: ImageTransform, targetSize: CGSize) {
        self.image = image
        self.targetSize = targetSize
        self.imageToTarget = image.matrix(to: targetSize)
    }

    public func targetPoint(_ normalized: NormalizedPoint) -> CGPoint {
        normalized.imagePoint(in: image.imageSize).applying(imageToTarget)
    }

    public func normalizedPoint(_ targetPoint: CGPoint) -> NormalizedPoint {
        let pixel = targetPoint.applying(imageToTarget.inverted())
        return NormalizedPoint(imagePoint: pixel, imageSize: image.imageSize)
    }

    /// Uniform scaling preserves sticker asset aspect ratio.
    public var pixelsPerImagePixel: CGFloat {
        hypot(imageToTarget.a, imageToTarget.b)
    }

    public func map(_ targetPoint: CGPoint, to destination: CoordinateMapper) -> CGPoint {
        precondition(image.imageSize == destination.image.imageSize)
        return destination.targetPoint(normalizedPoint(targetPoint))
    }
}
