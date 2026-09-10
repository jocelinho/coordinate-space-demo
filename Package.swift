// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "CoordinateSpaceDemo",
    platforms: [.macOS(.v13)],
    products: [.library(name: "CollageCore", targets: ["CollageCore"])],
    targets: [
        .target(name: "CollageCore", path: "Sources"),
        .testTarget(name: "CollageCoreTests", dependencies: ["CollageCore"], path: "Tests")
    ]
)
