// Dopamine Casino for macOS: a native shell around the web game.
//
// What the Swift side adds over a browser tab:
//   • serves the built game from inside the app bundle (works offline, no dev server)
//   • drives Music.app directly (Music.swift), so the jukebox works without `npm run dev`
//   • Dock badge = concepts due for review; a notification when the next one comes due
//   • native menus: ⌘1–⌘9 switch tabs, File → Export Save…, standard Edit shortcuts
//   • native Save/Open panels, alerts and confirms for the web UI
//
// Build: npm run mac   (scripts/build-mac.sh; needs only the Xcode Command Line Tools)
import Cocoa
import UserNotifications
import WebKit

let tabs: [(id: String, title: String)] = [
  ("lobby", "Lobby"), ("machine", "Reel"), ("camp", "Training Camp"), ("redzone", "Red Zone Rush"), ("arena", "Bosses"),
  ("playbook", "Playbook"), ("binder", "Wildcards"), ("film", "Film Room"), ("roster", "Roster"),
]

// ---------------------------------------------------------------------------
// app:// scheme: static files from the bundle + the native music API
// ---------------------------------------------------------------------------
final class GameSchemeHandler: NSObject, WKURLSchemeHandler {
  let root: URL
  private var live = Set<ObjectIdentifier>() // tasks WebKit has not cancelled (main thread only)
  init(root: URL) { self.root = root.standardizedFileURL }

  private static let mime: [String: String] = [
    "html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8", "css": "text/css; charset=utf-8",
    "json": "application/json", "webmanifest": "application/manifest+json", "svg": "image/svg+xml", "png": "image/png",
    "jpg": "image/jpeg", "ico": "image/x-icon", "woff2": "font/woff2", "woff": "font/woff", "txt": "text/plain; charset=utf-8",
  ]

  func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
    guard let url = task.request.url else { return task.didFailWithError(URLError(.badURL)) }
    if url.path.hasPrefix("/api/music") { return music(task, url) }
    var path = url.path
    if path.isEmpty || path == "/" { path = "/index.html" }
    let file = root.appendingPathComponent(String(path.dropFirst())).standardizedFileURL
    // never serve anything outside the bundled web folder
    guard file.path == root.path || file.path.hasPrefix(root.path + "/"), let data = try? Data(contentsOf: file) else {
      return respond(task, url, 404, "text/plain; charset=utf-8", Data("not found".utf8))
    }
    respond(task, url, 200, Self.mime[file.pathExtension.lowercased()] ?? "application/octet-stream", data)
  }

  func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) { live.remove(ObjectIdentifier(task)) }

  private func respond(_ task: WKURLSchemeTask, _ url: URL, _ status: Int, _ type: String, _ body: Data) {
    let headers = ["Content-Type": type, "Content-Length": String(body.count), "Cache-Control": "no-store"]
    task.didReceive(HTTPURLResponse(url: url, statusCode: status, httpVersion: "HTTP/1.1", headerFields: headers)!)
    task.didReceive(body)
    task.didFinish()
  }

  private func music(_ task: WKURLSchemeTask, _ url: URL) {
    var action = url.path.replacingOccurrences(of: "/api/music", with: "").trimmingCharacters(in: CharacterSet(charactersIn: "/"))
    if action.isEmpty { action = "state" }
    let id = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first { $0.name == "id" }?.value
    let method = task.request.httpMethod ?? "GET"
    let key = ObjectIdentifier(task)
    live.insert(key)
    DispatchQueue.global(qos: .userInitiated).async {
      let (status, body) = Music.handle(action: action, method: method, playlistID: id)
      let data = (try? JSONSerialization.data(withJSONObject: body)) ?? Data("{\"ok\":false}".utf8)
      DispatchQueue.main.async {
        guard self.live.remove(key) != nil else { return } // WebKit stopped this task; touching it now would throw
        self.respond(task, url, status, "application/json", data)
      }
    }
  }
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------
final class AppDelegate: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKUIDelegate, WKNavigationDelegate {
  var window: NSWindow!
  var web: WKWebView!
  let webRoot: URL
  let selfTestDir: URL?
  let persistentStore: Bool // self-test only: use the app's real data store (for the relaunch check)
  private var askedForNotifications = false
  // Notifications need a real app bundle, and the self-test must never prompt for them.
  private var canNotify: Bool { selfTestDir == nil && Bundle.main.bundleIdentifier != nil }

  init(webRoot: URL, selfTestDir: URL?, persistentStore: Bool = false) { self.webRoot = webRoot; self.selfTestDir = selfTestDir; self.persistentStore = persistentStore }

  func applicationDidFinishLaunching(_ note: Notification) {
    let cfg = WKWebViewConfiguration()
    cfg.setURLSchemeHandler(GameSchemeHandler(root: webRoot), forURLScheme: "app")
    cfg.userContentController.add(self, name: "dopamine")
    cfg.mediaTypesRequiringUserActionForPlayback = [] // 8-bit sound effects without a click first
    cfg.websiteDataStore = selfTestDir == nil || persistentStore ? .default() : .nonPersistent() // a self-test uses a throwaway store unless told otherwise

    web = WKWebView(frame: NSRect(x: 0, y: 0, width: 980, height: 860), configuration: cfg)
    web.uiDelegate = self
    web.navigationDelegate = self
    web.setValue(false, forKey: "drawsBackground")
    web.allowsBackForwardNavigationGestures = false

    window = NSWindow(contentRect: web.frame, styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
    window.title = "Dopamine Casino"
    window.backgroundColor = NSColor(red: 0.02, green: 0.027, blue: 0.059, alpha: 1)
    window.minSize = NSSize(width: 420, height: 560)
    window.contentView = web
    window.center()
    window.setFrameAutosaveName("DopamineCasinoMain")
    window.isReleasedWhenClosed = false

    NSApp.mainMenu = buildMenu()
    web.load(URLRequest(url: URL(string: "app://game/index.html")!))
    if selfTestDir == nil { window.makeKeyAndOrderFront(nil); NSApp.activate(ignoringOtherApps: true) } else { runSelfTest() }
  }

  func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

  // ---- menus ----
  private func buildMenu() -> NSMenu {
    let main = NSMenu()
    func add(_ title: String, _ items: [NSMenuItem]) {
      let top = NSMenuItem()
      let menu = NSMenu(title: title)
      items.forEach(menu.addItem)
      top.submenu = menu
      main.addItem(top)
    }
    func item(_ title: String, _ sel: Selector?, _ key: String = "", mods: NSEvent.ModifierFlags = .command, target: AnyObject? = nil) -> NSMenuItem {
      let it = NSMenuItem(title: title, action: sel, keyEquivalent: key)
      it.keyEquivalentModifierMask = mods
      it.target = target
      return it
    }
    add("Dopamine Casino", [
      item("About Dopamine Casino", #selector(NSApplication.orderFrontStandardAboutPanel(_:))),
      .separator(),
      item("Hide Dopamine Casino", #selector(NSApplication.hide(_:)), "h"),
      item("Quit Dopamine Casino", #selector(NSApplication.terminate(_:)), "q"),
    ])
    add("File", [
      item("Export Save…", #selector(exportSave), "e", target: self),
      .separator(),
      item("Close Window", #selector(NSWindow.performClose(_:)), "w"),
    ])
    add("Edit", [
      item("Undo", Selector(("undo:")), "z"), item("Redo", Selector(("redo:")), "z", mods: [.command, .shift]), .separator(),
      item("Cut", #selector(NSText.cut(_:)), "x"), item("Copy", #selector(NSText.copy(_:)), "c"),
      item("Paste", #selector(NSText.paste(_:)), "v"), item("Select All", #selector(NSText.selectAll(_:)), "a"),
    ])
    var go: [NSMenuItem] = tabs.enumerated().map { i, t in
      let it = item(t.title, #selector(switchTab(_:)), String(i + 1), target: self)
      it.representedObject = t.id
      return it
    }
    let challenge = item("Challenge a Friend", #selector(switchTab(_:)), "0", target: self)
    challenge.representedObject = "challenge"
    go.append(challenge)
    go += [.separator(), item("Reload", #selector(reload), "r", target: self), item("Enter Full Screen", #selector(NSWindow.toggleFullScreen(_:)), "f", mods: [.command, .control])]
    add("Go", go)
    add("Window", [item("Minimize", #selector(NSWindow.performMiniaturize(_:)), "m"), item("Zoom", #selector(NSWindow.performZoom(_:)))])
    return main
  }

  private func emit(_ event: String, detail: String? = nil) {
    let d = detail.map { "{detail: \(jsString($0))}" } ?? "{}"
    web.evaluateJavaScript("window.dispatchEvent(new CustomEvent(\(jsString(event)), \(d)))", completionHandler: nil)
  }
  private func jsString(_ s: String) -> String {
    let data = (try? JSONSerialization.data(withJSONObject: [s])) ?? Data("[\"\"]".utf8)
    return String(String(data: data, encoding: .utf8)!.dropFirst().dropLast())
  }

  @objc func switchTab(_ sender: NSMenuItem) { if let id = sender.representedObject as? String { emit("native:tab", detail: id) } }
  @objc func exportSave() { emit("native:export") }
  @objc func reload() { web.reload() }

  // ---- messages from the game ----
  func userContentController(_ c: WKUserContentController, didReceive message: WKScriptMessage) {
    guard let body = message.body as? [String: Any], let type = body["type"] as? String else { return }
    switch type {
    case "reviews":
      let due = body["due"] as? Int ?? 0
      if selfTestDir == nil { NSApp.dockTile.badgeLabel = due > 0 ? String(due) : nil }
      scheduleReviewNotification(nextDueMs: body["nextDue"] as? Double, dueNow: due)
    case "exportSave":
      guard let json = body["json"] as? String else { return }
      let panel = NSSavePanel()
      panel.nameFieldStringValue = body["name"] as? String ?? "dopamine-casino-save.json"
      panel.allowedContentTypes = [.json]
      panel.beginSheetModal(for: window) { r in
        if r == .OK, let url = panel.url { try? json.write(to: url, atomically: true, encoding: .utf8) }
      }
    case "copy":
      guard let text = body["text"] as? String else { return }
      NSPasteboard.general.clearContents()
      NSPasteboard.general.setString(text, forType: .string)
    default: break
    }
  }

  /// One pending notification at a time: fires when the next concept comes due for review.
  private func scheduleReviewNotification(nextDueMs: Double?, dueNow: Int) {
    guard canNotify else { return }
    let center = UNUserNotificationCenter.current()
    center.removePendingNotificationRequests(withIdentifiers: ["next-review"])
    guard let ms = nextDueMs else { return }
    let seconds = ms / 1000 - Date().timeIntervalSince1970
    guard seconds > 60 else { return }
    let schedule = {
      let content = UNMutableNotificationContent()
      content.title = "A concept is due for review"
      content.body = dueNow > 0 ? "That makes \(dueNow + 1) waiting. One rep each keeps them in your review boxes." : "One quick rep keeps it in your review boxes."
      content.sound = .default
      let trigger = UNTimeIntervalNotificationTrigger(timeInterval: seconds, repeats: false)
      center.add(UNNotificationRequest(identifier: "next-review", content: content, trigger: trigger))
    }
    if askedForNotifications { return schedule() }
    askedForNotifications = true
    center.requestAuthorization(options: [.alert, .badge, .sound]) { granted, _ in if granted { schedule() } }
  }

  // ---- web UI needs: links, alerts, confirms, prompts, file pickers ----
  func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
    if let url = action.request.url, let scheme = url.scheme, ["http", "https", "mailto"].contains(scheme), action.targetFrame?.isMainFrame != false {
      NSWorkspace.shared.open(url) // real links open in the browser, the game stays put
      return decisionHandler(.cancel)
    }
    decisionHandler(.allow)
  }

  func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
    let a = NSAlert()
    a.messageText = message
    a.beginSheetModal(for: window) { _ in completionHandler() }
  }

  func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
    let a = NSAlert()
    a.messageText = message
    a.addButton(withTitle: "OK")
    a.addButton(withTitle: "Cancel")
    a.beginSheetModal(for: window) { r in completionHandler(r == .alertFirstButtonReturn) }
  }

  func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
    let a = NSAlert()
    a.messageText = prompt
    let field = NSTextField(frame: NSRect(x: 0, y: 0, width: 320, height: 24))
    field.stringValue = defaultText ?? ""
    a.accessoryView = field
    a.addButton(withTitle: "OK")
    a.addButton(withTitle: "Cancel")
    a.beginSheetModal(for: window) { r in completionHandler(r == .alertFirstButtonReturn ? field.stringValue : nil) }
  }

  func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
    let panel = NSOpenPanel()
    panel.allowsMultipleSelection = parameters.allowsMultipleSelection
    panel.canChooseDirectories = false
    panel.beginSheetModal(for: window) { r in completionHandler(r == .OK ? panel.urls : nil) }
  }

  // ---- self-test: load the real build, visit every screen, save screenshots, report as JSON ----
  private func js(_ script: String, _ done: @escaping (Any?) -> Void) {
    web.callAsyncJavaScript(script, arguments: [:], in: nil, in: .page) { result in
      switch result {
      case .success(let v): done(v)
      case .failure(let e): done("ERROR: \(e.localizedDescription)")
      }
    }
  }
  private func snapshot(_ name: String, _ done: @escaping () -> Void) {
    let cfg = WKSnapshotConfiguration()
    web.takeSnapshot(with: cfg) { image, _ in
      if let image, let tiff = image.tiffRepresentation, let rep = NSBitmapImageRep(data: tiff), let png = rep.representation(using: .png, properties: [:]) {
        try? png.write(to: self.selfTestDir!.appendingPathComponent("\(name).png"))
      }
      done()
    }
  }
  private func runSelfTest() {
    window.setFrame(NSRect(x: 0, y: 0, width: 900, height: 1300), display: false)
    window.orderFrontRegardless() // WebKit only paints (and snapshots) a window that is on screen
    let scriptURL = selfTestDir!.appendingPathComponent("steps.json")
    // steps.json: [{ "name": "...", "js": "async JS run in the page; its return value is recorded", "wait": seconds }]
    let steps = (try? JSONSerialization.jsonObject(with: Data(contentsOf: scriptURL))) as? [[String: Any]] ?? []
    var report: [[String: Any]] = []
    func step(_ i: Int) {
      if i >= steps.count {
        let data = try! JSONSerialization.data(withJSONObject: report, options: [.prettyPrinted])
        try? data.write(to: selfTestDir!.appendingPathComponent("report.json"))
        print(String(data: data, encoding: .utf8)!)
        exit(0)
      }
      let s = steps[i]
      let name = s["name"] as? String ?? "step\(i)"
      js(s["js"] as? String ?? "return null") { value in
        report.append(["name": name, "result": value ?? NSNull()])
        DispatchQueue.main.asyncAfter(deadline: .now() + (s["wait"] as? Double ?? 0.6)) {
          if s["snap"] as? Bool == false { step(i + 1) } else { self.snapshot(name) { step(i + 1) } }
        }
      }
    }
    DispatchQueue.main.asyncAfter(deadline: .now() + 3.5) { step(0) }
    DispatchQueue.main.asyncAfter(deadline: .now() + 120) { print("self-test timed out"); exit(2) }
  }
}
