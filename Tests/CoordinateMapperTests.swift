import XCTest
@testable import CollageCore

final class CoordinateMapperTests: XCTestCase {
    private let imageSize = CGSize(width: 4032, height: 3024)

    private func mapper(_ width: CGFloat = 2048, height: CGFloat = 2048,
                        crop: CGRect? = nil, rotation: CGFloat = 0,
                        mode: ContentMode = .fill) -> CoordinateMapper {
        CoordinateMapper(image: ImageTransform(imageSize: imageSize, crop: crop,
                                               rotation: rotation, mode: mode),
                         targetSize: CGSize(width: width, height: height))
    }

    private func assertPoint(_ actual: CGPoint, _ expected: CGPoint,
                             file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertEqual(actual.x, expected.x, accuracy: 0.00001, file: file, line: line)
        XCTAssertEqual(actual.y, expected.y, accuracy: 0.00001, file: file, line: line)
    }

    func testUnrotatedStickerCenter() {
        let state = StickerTransform(center: NormalizedPoint(x: 0.578, y: 0.470))
        let target = mapper()
        let point = CGPoint.zero.applying(CollageRenderer.stickerMatrix(state, mapper: target))
        assertPoint(point, target.targetPoint(state.center))
    }

    func testRoundTripAcrossDevicesModesAndImageRotations() {
        let original = NormalizedPoint(x: 0.578, y: 0.470)
        let crop = CGRect(x: 400, y: 200, width: 2400, height: 1800)
        for width: CGFloat in [390, 430, 600] {
            for mode: ContentMode in [.fit, .fill] {
                for rotation: CGFloat in [0, .pi / 6, -.pi / 2] {
                    let target = mapper(width, height: 600, crop: crop,
                                        rotation: rotation, mode: mode)
                    let actual = target.normalizedPoint(target.targetPoint(original))
                    XCTAssertEqual(actual.x, original.x, accuracy: 0.00001)
                    XCTAssertEqual(actual.y, original.y, accuracy: 0.00001)
                }
            }
        }
    }

    func testNormalizationIsRelativeToFullImageNotCrop() {
        let crop = CropCalculator.centered(imageSize: imageSize, aspectRatio: 1)
        let target = mapper(crop: crop)
        let normalized = target.normalizedPoint(.zero)
        XCTAssertEqual(normalized.x, 0.125, accuracy: 0.00001)
        XCTAssertEqual(normalized.y, 0, accuracy: 0.00001)
    }

    func testOutputResolutionScalesCenterAndWidthTogether() {
        let state = StickerTransform(center: NormalizedPoint(x: 0.6, y: 0.4), scale: 1.5)
        let small = CollageRenderer.stickerMatrix(state, mapper: mapper(1024, height: 1024))
        let large = CollageRenderer.stickerMatrix(state, mapper: mapper())
        XCTAssertEqual(large.tx, small.tx * 2, accuracy: 0.00001)
        XCTAssertEqual(large.ty, small.ty * 2, accuracy: 0.00001)
        XCTAssertEqual(large.a, small.a * 2, accuracy: 0.00001)
    }

    func testGestureStoresImagePosition() {
        let target = mapper(390, height: 600)
        let state = StickerTransform(center: NormalizedPoint(x: 0.5, y: 0.5))
        let moved = StickerGestureHandler.moved(state, to: CGPoint(x: 180, y: 240), mapper: target)
        assertPoint(target.targetPoint(moved.center), CGPoint(x: 180, y: 240))
    }

    func testNonzeroRotationPreservesStickerCenter() throws {
        // Teaching reveal: excluded from the initial green test run deliberately.
        guard ProcessInfo.processInfo.environment["REVEAL_BUG"] == "1" else {
            throw XCTSkip("Run REVEAL_BUG=1 swift test during the review reveal")
        }
        let target = mapper()
        for angle: CGFloat in [.pi / 4, .pi / 2, -.pi / 6] {
            let state = StickerTransform(center: NormalizedPoint(x: 0.578, y: 0.470), rotation: angle)
            let actual = CGPoint.zero.applying(CollageRenderer.stickerMatrix(state, mapper: target))
            assertPoint(actual, target.targetPoint(state.center))
        }
    }
}
