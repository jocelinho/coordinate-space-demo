import XCTest
@testable import CollageCore

final class CoordinateMapperTests: XCTestCase {
    func testUnrotatedStickerCenter() {
        let state = StickerTransform(center: CGPoint(x: 180, y: 240))
        let point = CGPoint.zero.applying(CollageRenderer.stickerMatrix(state))
        XCTAssertEqual(point.x, 180, accuracy: 0.001)
        XCTAssertEqual(point.y, 240, accuracy: 0.001)
    }
}
