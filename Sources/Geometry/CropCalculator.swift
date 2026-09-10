import Foundation

public enum ContentMode { case fit, fill }

public enum CropCalculator {
    /// Center crop in upright-image pixels. Selection precedes image rotation.
    public static func centered(imageSize: CGSize, aspectRatio: CGFloat?) -> CGRect {
        precondition(imageSize.width.isFinite && imageSize.height.isFinite)
        precondition(imageSize.width > 0 && imageSize.height > 0)
        guard let ratio = aspectRatio else {
            return CGRect(origin: .zero, size: imageSize)
        }
        precondition(ratio.isFinite && ratio > 0)
        let width = min(imageSize.width, imageSize.height * ratio)
        let height = width / ratio
        return CGRect(
            x: (imageSize.width - width) / 2,
            y: (imageSize.height - height) / 2,
            width: width, height: height)
    }

    /// Bounding box after rotating the crop about its center.
    public static func rotatedBounds(_ size: CGSize, radians: CGFloat) -> CGSize {
        let c = abs(cos(radians))
        let s = abs(sin(radians))
        return CGSize(
            width: c * size.width + s * size.height,
            height: s * size.width + c * size.height)
    }

    public static func scale(content: CGSize, target: CGSize, mode: ContentMode) -> CGFloat {
        let x = target.width / content.width
        let y = target.height / content.height
        return mode == .fill ? max(x, y) : min(x, y)
    }
}
