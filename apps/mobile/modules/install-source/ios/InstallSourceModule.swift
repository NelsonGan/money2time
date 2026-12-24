import ExpoModulesCore

/**
 Whether this install came from TestFlight, so the app takes over-the-air
 updates from the `beta` channel there (services/otaUpdates.native.ts).
 TestFlight and the App Store install the same binary, so the channel cannot
 be decided when the app is built.

 A TestFlight install's App Store receipt is the sandbox one. Apple deprecated
 `appStoreReceiptURL` in iOS 18 in favour of StoreKit's asynchronous
 `AppTransaction`, but it still answers, synchronously and without a network
 call or a sign-in prompt, which is what a check made before every update
 check needs. A simulator has a sandbox receipt too and never reads as
 TestFlight.
 */
public class InstallSourceModule: Module {
  private static let isTestFlight: Bool = {
    #if targetEnvironment(simulator)
      return false
    #else
      return Bundle.main.appStoreReceiptURL?.lastPathComponent == "sandboxReceipt"
    #endif
  }()

  public func definition() -> ModuleDefinition {
    Name("InstallSource")

    Function("isTestFlight") { () -> Bool in
      InstallSourceModule.isTestFlight
    }
  }
}
