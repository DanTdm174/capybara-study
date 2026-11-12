// Entry point (top-level code must live in main.swift).
import Cocoa

// ---------------------------------------------------------------------------
// main:  DopamineCasino [--web <folder>] [--selftest <folder with steps.json>] [--persistent-store]
// ---------------------------------------------------------------------------
var webRoot = Bundle.main.resourceURL?.appendingPathComponent("web") ?? URL(fileURLWithPath: "dist")
var selfTest: URL?
var persistentStore = false
var args = CommandLine.arguments.dropFirst().makeIterator()
while let a = args.next() {
  if a == "--web", let p = args.next() { webRoot = URL(fileURLWithPath: p) }
  if a == "--selftest", let p = args.next() { selfTest = URL(fileURLWithPath: p) }
  if a == "--persistent-store" { persistentStore = true }
}
guard FileManager.default.fileExists(atPath: webRoot.appendingPathComponent("index.html").path) else {
  FileHandle.standardError.write(Data("No built game at \(webRoot.path). Run: npm run build\n".utf8))
  exit(1)
}
let app = NSApplication.shared
let delegate = AppDelegate(webRoot: webRoot, selfTestDir: selfTest, persistentStore: persistentStore)
app.delegate = delegate
app.setActivationPolicy(selfTest == nil ? .regular : .accessory)
app.run()
