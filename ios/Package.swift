// swift-tools-version:6.1
import PackageDescription

let package = Package(
    name: "Looscid",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [
        .library(name: "LooscidCore", targets: ["LooscidCore"])
    ],
    dependencies: [
        .package(url: "https://github.com/21-DOT-DEV/swift-secp256k1", .upToNextMinor(from: "0.25.1"))
    ],
    targets: [
        .target(
            name: "LooscidCore",
            dependencies: [
                .product(name: "P256K", package: "swift-secp256k1")
            ],
            path: "Looscid/Core"
        ),
        .testTarget(name: "LooscidCoreTests", dependencies: ["LooscidCore"], path: "Tests/LooscidCoreTests")
    ],
    swiftLanguageModes: [.v5]
)
