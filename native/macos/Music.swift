// Native Music.app control. Mirrors server/music-bridge.js: only FIXED
// AppleScripts run, picked from an allowlist. The one dynamic input (a playlist
// persistent ID) must match ^[0-9A-F]{16}$ and is passed as argv, never
// interpolated into script text.
import Foundation

enum Music {
  static let defaultPlaylistID = "0011C454DC5B4A85"

  private static let state = """
  tell application "Music"
    set sh to shuffle enabled as string
    set ps to player state as string
    set pl to ""
    set pid to ""
    try
      set pl to name of current playlist
      set pid to persistent ID of current playlist
    end try
    if ps is "stopped" then return ps & "\\t" & sh & "\\t\\t\\t\\t0\\t0\\t" & pl & "\\t" & pid
    set t to current track
    return ps & "\\t" & sh & "\\t" & (name of t) & "\\t" & (artist of t) & "\\t" & (album of t) & "\\t" & ((player position) as integer) & "\\t" & ((duration of t) as integer) & "\\t" & pl & "\\t" & pid
  end tell
  """

  private static let scripts: [String: String] = [
    "state": state,
    "start": """
    on run argv
      tell application "Music"
        set p to (first playlist whose persistent ID is (item 1 of argv))
        set shuffle enabled to true
        play p
      end tell
    end run
    """,
    "toggle": "tell application \"Music\" to playpause",
    "pause": "tell application \"Music\" to pause",
    "next": "tell application \"Music\" to next track",
    "prev": "tell application \"Music\" to back track",
    "shuffle-on": "tell application \"Music\" to set shuffle enabled to true",
    "shuffle-off": "tell application \"Music\" to set shuffle enabled to false",
    "playlists": """
    tell application "Music"
      set out to ""
      repeat with p in (user playlists whose special kind is none and smart is false)
        set out to out & (persistent ID of p) & "\\t" & (name of p) & "\\n"
      end repeat
      return out
    end tell
    """,
  ]

  struct Failure: Error { let message: String }

  private static func run(_ name: String, _ args: [String] = []) throws -> String {
    guard let script = scripts[name] else { throw Failure(message: "unknown action") }
    let p = Process()
    p.executableURL = URL(fileURLWithPath: "/usr/bin/osascript")
    p.arguments = ["-e", script] + args
    let out = Pipe(), err = Pipe()
    p.standardOutput = out
    p.standardError = err
    try p.run()
    let deadline = Date().addingTimeInterval(8)
    while p.isRunning && Date() < deadline { Thread.sleep(forTimeInterval: 0.02) }
    if p.isRunning { p.terminate(); throw Failure(message: "Music.app did not answer in time") }
    let text = String(data: out.fileHandleForReading.readDataToEndOfFile(), encoding: .utf8) ?? ""
    if p.terminationStatus != 0 {
      let e = String(data: err.fileHandleForReading.readDataToEndOfFile(), encoding: .utf8) ?? "osascript failed"
      throw Failure(message: String(e.trimmingCharacters(in: .whitespacesAndNewlines).prefix(200)))
    }
    return text.hasSuffix("\n") ? String(text.dropLast()) : text
  }

  private static func readState() throws -> [String: Any] {
    let f = try run("state").components(separatedBy: "\t")
    func at(_ i: Int) -> String { i < f.count ? f[i] : "" }
    let track: Any = at(2).isEmpty ? NSNull() : ["name": at(2), "artist": at(3), "album": at(4)]
    return ["ok": true, "state": at(0), "shuffle": at(1) == "true", "track": track,
            "position": Int(at(5)) ?? 0, "duration": Int(at(6)) ?? 0, "playlist": at(7), "playlistId": at(8)]
  }

  /// Handle one /api/music/<action> request. Blocking: call off the main thread. Returns (HTTP status, JSON body).
  static func handle(action: String, method: String, playlistID: String?) -> (Int, [String: Any]) {
    if action != "state" && action != "playlists" && method != "POST" { return (405, ["ok": false, "error": "POST required"]) }
    do {
      if action == "state" { return (200, try readState()) }
      if action == "playlists" {
        let list = try run("playlists").split(separator: "\n").map { line -> [String: String] in
          let parts = line.split(separator: "\t", maxSplits: 1).map(String.init)
          return ["id": parts.first ?? "", "name": parts.count > 1 ? parts[1] : ""]
        }
        return (200, ["ok": true, "playlists": list, "defaultId": defaultPlaylistID])
      }
      if action == "start" {
        let id = playlistID ?? defaultPlaylistID
        guard id.range(of: "^[0-9A-F]{16}$", options: .regularExpression) != nil else { return (400, ["ok": false, "error": "bad playlist id"]) }
        _ = try run("start", [id])
      } else if scripts[action] != nil {
        _ = try run(action)
      } else {
        return (404, ["ok": false, "error": "unknown action"])
      }
      // Music.app needs a beat before it reports the new track
      Thread.sleep(forTimeInterval: ["next", "prev", "start"].contains(action) ? 0.9 : 0.15)
      return (200, try readState())
    } catch let f as Failure {
      return (502, ["ok": false, "error": f.message])
    } catch {
      return (502, ["ok": false, "error": String(describing: error).prefix(200).description])
    }
  }
}
