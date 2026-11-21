// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import AppKit
import ApplicationServices
import CoreGraphics
import Foundation

struct ProbeError: Error, CustomStringConvertible {
    let description: String
    init(_ message: String) { description = message }
}

let actions: Set<String> = ["observe", "click-new-tab", "click-address", "tab", "shift-tab"]
let controlRoles = ["New browser tab": "AXButton", "Browser back": "AXButton",
                    "Browser forward": "AXButton", "Browser address": "AXTextField",
                    "Browser session cookies": "AXButton", "Reload page": "AXButton"]

struct Options {
    let pid: pid_t
    let window: CGWindowID
    let root: URL
    let app: URL
    let action: String
}

func parse(_ args: [String]) throws -> Options {
    guard args.count == 10 else { throw ProbeError("需要 --pid/--window/--run-root/--app/--action") }
    var values: [String: String] = [:]
    for index in stride(from: 0, to: args.count, by: 2) {
        let key = args[index]
        guard ["--pid", "--window", "--run-root", "--app", "--action"].contains(key), values[key] == nil else {
            throw ProbeError("未知或重复参数")
        }
        values[key] = args[index + 1]
    }
    guard let pid = Int32(values["--pid"] ?? ""), pid > 1,
          let window = UInt32(values["--window"] ?? ""), window > 0,
          let root = values["--run-root"], root.hasPrefix("/"),
          let app = values["--app"], app.hasPrefix("/"),
          let action = values["--action"], actions.contains(action) else { throw ProbeError("无效目标或动作") }
    return Options(pid: pid, window: window, root: URL(fileURLWithPath: root), app: URL(fileURLWithPath: app), action: action)
}

func contained(_ inner: CGRect, in outer: CGRect) -> Bool {
    [inner.minX, inner.minY, inner.width, inner.height, outer.minX, outer.minY, outer.width, outer.height].allSatisfy { $0.isFinite }
        && inner.width > 0 && inner.height > 0 && outer.width > 0 && outer.height > 0 && outer.contains(inner)
}

func checkState(_ state: [String: Any], pid: pid_t, window: CGWindowID, now: Double) throws {
    guard state["processId"] as? Int == Int(pid), state["windowId"] as? Int == Int(window),
          state["label"] as? String == "chat", state["visible"] as? Bool == true,
          state["minimized"] as? Bool == false, state["keyWindow"] as? Bool == true,
          state["onActiveSpace"] as? Bool == true, state["activationAllowed"] as? Bool == true,
          let alpha = state["alpha"] as? Double, alpha > 0.95,
          let timestamp = state["observedAtMs"] as? Double, now >= timestamp, now - timestamp < 5000 else {
        throw ProbeError("Chat 状态不匹配、不可输入或已过期")
    }
}

func attribute(_ element: AXUIElement, _ name: String) -> (AXError, CFTypeRef?) {
    AXUIElementSetMessagingTimeout(element, 0.4)
    var result: CFTypeRef?
    let status = AXUIElementCopyAttributeValue(element, name as CFString, &result)
    return (status, result)
}

func text(_ element: AXUIElement, _ name: String) -> String {
    attribute(element, name).1 as? String ?? ""
}

func bounds(_ element: AXUIElement) -> CGRect? {
    guard let position = attribute(element, kAXPositionAttribute).1,
          let size = attribute(element, kAXSizeAttribute).1,
          CFGetTypeID(position) == AXValueGetTypeID(), CFGetTypeID(size) == AXValueGetTypeID() else { return nil }
    var point = CGPoint.zero
    var dimensions = CGSize.zero
    guard AXValueGetValue(position as! AXValue, .cgPoint, &point),
          AXValueGetValue(size as! AXValue, .cgSize, &dimensions) else { return nil }
    return CGRect(origin: point, size: dimensions)
}

func rectJSON(_ rect: CGRect?) -> Any {
    guard let rect = rect else { return NSNull() }
    return ["x": rect.minX, "y": rect.minY, "width": rect.width, "height": rect.height]
}

func record(_ element: AXUIElement) -> [String: Any] {
    return ["role": text(element, kAXRoleAttribute), "title": text(element, kAXTitleAttribute),
            "description": text(element, kAXDescriptionAttribute), "help": text(element, kAXHelpAttribute),
            "bounds": rectJSON(bounds(element))]
}

func element(_ value: CFTypeRef?) -> AXUIElement? {
    guard let value = value, CFGetTypeID(value) == AXUIElementGetTypeID() else { return nil }
    return (value as! AXUIElement)
}

func sameBounds(_ a: CGRect?, _ b: CGRect) -> Bool {
    guard let a = a else { return false }
    return abs(a.minX - b.minX) < 2 && abs(a.minY - b.minY) < 2
        && abs(a.width - b.width) < 2 && abs(a.height - b.height) < 2
}

func probe(_ options: Options) throws -> [String: Any] {
    guard AXIsProcessTrusted(), CGPreflightPostEventAccess(), CGPreflightScreenCaptureAccess() else {
        throw ProbeError("AX、定向输入或窗口截图授权不可用；不请求授权")
    }
    let root = options.root.resolvingSymlinksInPath()
    let requestedRoot = options.root.standardizedFileURL.path
    let resolvedRoot = root.standardizedFileURL.path
    let canonicalRequestedRoot = requestedRoot.hasPrefix("/private/var/")
        ? String(requestedRoot.dropFirst("/private".count)) : requestedRoot
    guard canonicalRequestedRoot == resolvedRoot else {
        throw ProbeError("隔离根路径不是同一目录：给定=\(requestedRoot) 规范路径=\(resolvedRoot)")
    }
    let ownerPath = root.appendingPathComponent(".e2e-run-owner.json")
    guard let owner = try JSONSerialization.jsonObject(with: Data(contentsOf: ownerPath)) as? [String: Any],
          let runId = owner["runId"] as? String,
          runId == ProcessInfo.processInfo.environment["SCREENPIPE_E2E_RUN_ID"], runId.hasPrefix("f9-") else {
        throw ProbeError("run owner 标记不匹配：runId=\(String(describing: ProcessInfo.processInfo.environment["SCREENPIPE_E2E_RUN_ID"]))")
    }
    let pidPath = root.appendingPathComponent("app.pid")
    guard let pidText = try? String(contentsOf: pidPath, encoding: .utf8).trimmingCharacters(in: .whitespacesAndNewlines),
          pidText == String(options.pid) else {
        throw ProbeError("App PID 标记不匹配：文件=\(String(describing: try? String(contentsOf: pidPath, encoding: .utf8))) 目标=\(options.pid)")
    }
    let expectedApp = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent()
        .deletingLastPathComponent().appendingPathComponent("src-tauri/target/debug-dev/screenpipe-app").resolvingSymlinksInPath()
    var executable = [CChar](repeating: 0, count: 4 * Int(MAXPATHLEN))
    let executableStatus = proc_pidpath(options.pid, &executable, UInt32(executable.count))
    let executablePath = executableStatus > 0 ? URL(fileURLWithPath: String(cString: executable)).resolvingSymlinksInPath() : nil
    guard options.app.resolvingSymlinksInPath() == expectedApp,
          executableStatus > 0, executablePath == expectedApp else {
        throw ProbeError("App 可执行文件不匹配：给定=\(options.app.path) 预期=\(expectedApp.path) proc_pidpath=\(String(describing: executablePath?.path)) 状态=\(executableStatus)")
    }
    let frontmostPid = NSWorkspace.shared.frontmostApplication?.processIdentifier
    guard frontmostPid == options.pid else {
        throw ProbeError("App 尚非系统前台进程：目标=\(options.pid) 前台=\(String(describing: frontmostPid))")
    }
    guard let state = try JSONSerialization.jsonObject(with: Data(contentsOf: root.appendingPathComponent("f9-native-state.json"))) as? [String: Any] else { throw ProbeError("缺少 Chat 原生状态") }
    try checkState(state, pid: options.pid, window: options.window, now: Date().timeIntervalSince1970 * 1000)

    guard let windows = CGWindowListCopyWindowInfo([.optionIncludingWindow], options.window) as? [[String: Any]],
          windows.count == 1, let window = windows.first,
          window[kCGWindowOwnerPID as String] as? Int == Int(options.pid),
          window[kCGWindowNumber as String] as? Int == Int(options.window),
          window[kCGWindowIsOnscreen as String] as? Bool == true,
          let rawBounds = window[kCGWindowBounds as String] as? NSDictionary,
          let windowBounds = CGRect(dictionaryRepresentation: rawBounds), windowBounds.width >= 900, windowBounds.height >= 600 else {
        throw ProbeError("CG 窗口身份、可见性或尺寸不符合 Chat")
    }
    let app = AXUIElementCreateApplication(options.pid)
    let (windowsStatus, rawWindows) = attribute(app, kAXWindowsAttribute)
    guard windowsStatus == .success, let axWindows = rawWindows as? [AXUIElement] else { throw ProbeError("AXWindows status=\(windowsStatus.rawValue)") }
    let matches = axWindows.filter { sameBounds(bounds($0), windowBounds) }
    let (focusWindowStatus, rawFocusWindow) = attribute(app, kAXFocusedWindowAttribute)
    guard matches.count == 1, let target = matches.first, let focusWindow = element(rawFocusWindow),
          focusWindowStatus == .success, CFEqual(target, focusWindow) else {
        throw ProbeError("AX focused-window 未唯一对应 Chat；status=\(focusWindowStatus.rawValue)")
    }
    let (focusStatus, rawFocus) = attribute(app, kAXFocusedUIElementAttribute)
    let focus = element(rawFocus)
    var controls: [String: AXUIElement] = [:]
    var controlRecords: [[String: Any]] = []
    var queue: [AXUIElement] = [target]
    var offset = 0
    while offset < queue.count {
        guard offset < 1200 else { throw ProbeError("AX 遍历超过 1200 节点") }
        let node = queue[offset]
        offset += 1
        let role = text(node, kAXRoleAttribute)
        let names = [text(node, kAXTitleAttribute), text(node, kAXDescriptionAttribute), text(node, kAXHelpAttribute)]
        for (name, expectedRole) in controlRoles where names.contains(name) && role == expectedRole {
            guard controls[name] == nil else { throw ProbeError("AX 控件名称不唯一：\(name)") }
            controls[name] = node
            var info = record(node)
            info["name"] = name
            controlRecords.append(info)
        }
        let (status, children) = attribute(node, kAXChildrenAttribute)
        if status == .success, let children = children as? [AXUIElement] {
            guard queue.count + children.count <= 1200 else { throw ProbeError("AX 子树超过预算") }
            queue.append(contentsOf: children)
        }
    }
    let focusedControl = controls.first { _, node in focus.map { CFEqual(node, $0) } ?? false }?.key
    var output: [String: Any] = ["pid": options.pid, "windowId": options.window, "action": options.action,
        "timestamp": ISO8601DateFormatter().string(from: Date()), "cgBounds": rectJSON(windowBounds),
        "axWindowsStatus": windowsStatus.rawValue, "axFocusedWindowStatus": focusWindowStatus.rawValue,
        "axFocusStatus": focusStatus.rawValue, "visitedNodes": offset, "controls": controlRecords,
        "focused": focus.map { record($0) } ?? [:], "focusedControl": focusedControl as Any? ?? NSNull()]
    if options.action == "observe" { return output }
    try checkState(state, pid: options.pid, window: options.window, now: Date().timeIntervalSince1970 * 1000)
    let (currentWindowStatus, currentWindow) = attribute(app, kAXFocusedWindowAttribute)
    guard NSWorkspace.shared.frontmostApplication?.processIdentifier == options.pid,
          currentWindowStatus == .success, let currentWindow = element(currentWindow), CFEqual(currentWindow, target),
          let liveWindows = CGWindowListCopyWindowInfo([.optionIncludingWindow], options.window) as? [[String: Any]],
          let live = liveWindows.first, live[kCGWindowOwnerPID as String] as? Int == Int(options.pid),
          live[kCGWindowIsOnscreen as String] as? Bool == true,
          let liveBounds = live[kCGWindowBounds as String] as? NSDictionary,
          let liveRect = CGRect(dictionaryRepresentation: liveBounds), sameBounds(liveRect, windowBounds) else {
        throw ProbeError("AX 观察后窗口目标已变化；拒绝输入")
    }

    // 仅允许 AX 实际暴露且位于目标窗口内的两个控件，禁止任意坐标或全局事件。
    if options.action.hasPrefix("click-") {
        let name = options.action == "click-new-tab" ? "New browser tab" : "Browser address"
        guard let node = controls[name], let rect = bounds(node), contained(rect, in: windowBounds) else {
            throw ProbeError("目标 AX 控件缺失或越界：\(name)")
        }
        let point = CGPoint(x: rect.midX, y: rect.midY)
        guard let down = CGEvent(mouseEventSource: nil, mouseType: .leftMouseDown, mouseCursorPosition: point, mouseButton: .left),
              let up = CGEvent(mouseEventSource: nil, mouseType: .leftMouseUp, mouseCursorPosition: point, mouseButton: .left) else { throw ProbeError("无法创建定向点击") }
        down.postToPid(options.pid)
        up.postToPid(options.pid)
    } else {
        guard focusedControl != nil, focusStatus == .success else { throw ProbeError("键盘 first responder 不是已确认的父工具栏控件") }
        guard let down = CGEvent(keyboardEventSource: nil, virtualKey: 48, keyDown: true),
              let up = CGEvent(keyboardEventSource: nil, virtualKey: 48, keyDown: false) else { throw ProbeError("无法创建 Tab 事件") }
        if options.action == "shift-tab" {
            guard let shiftDown = CGEvent(keyboardEventSource: nil, virtualKey: 56, keyDown: true),
                  let shiftUp = CGEvent(keyboardEventSource: nil, virtualKey: 56, keyDown: false) else { throw ProbeError("无法创建 Shift 事件") }
            shiftDown.flags = .maskShift
            shiftDown.postToPid(options.pid)
            down.flags = .maskShift
            up.flags = .maskShift
            down.postToPid(options.pid)
            up.postToPid(options.pid)
            shiftUp.flags = []
            shiftUp.postToPid(options.pid)
        } else {
            down.postToPid(options.pid)
            up.postToPid(options.pid)
        }
    }
    output["inputPosted"] = true
    return output
}

func selfTest() throws {
    let valid = ["--pid", "42", "--window", "7", "--run-root", "/tmp/f9", "--app", "/tmp/app", "--action", "observe"]
    _ = try parse(valid)
    for (index, replacement) in [(1, "0"), (3, "-1"), (9, "enter"), (9, "shell")] {
        var invalid = valid
        invalid[index] = replacement
        do { _ = try parse(invalid); throw ProbeError("自检未拒绝非法参数") } catch let error as ProbeError {
            if error.description.hasPrefix("自检") { throw error }
        }
    }
    assert(!contained(CGRect(x: -1, y: 0, width: 10, height: 10), in: CGRect(x: 0, y: 0, width: 20, height: 20)))
    assert(contained(CGRect(x: 1, y: 1, width: 10, height: 10), in: CGRect(x: 0, y: 0, width: 20, height: 20)))
    let state: [String: Any] = ["processId": 42, "windowId": 7, "label": "chat", "visible": true,
        "minimized": false, "keyWindow": true, "onActiveSpace": true, "activationAllowed": true,
        "alpha": 1.0, "observedAtMs": 1000.0, "harnessObservedAtMs": 6999.0]
    try checkState(state, pid: 42, window: 7, now: 1001)
    for (pid, window, now) in [(pid_t(0), CGWindowID(7), 1001.0), (42, 0, 1001.0), (42, 7, 7000.0)] {
        do { try checkState(state, pid: pid, window: window, now: now); throw ProbeError("自检未拒绝目标失配") } catch let error as ProbeError {
            if error.description.hasPrefix("自检") { throw error }
        }
    }
    print("F9 self-test passed；未查询桌面、请求权限、截图或发送事件")
}

do {
    let args = Array(CommandLine.arguments.dropFirst())
    if args == ["--self-test"] { try selfTest() }
    else {
        let result = try probe(parse(args))
        let data = try JSONSerialization.data(withJSONObject: result, options: [.prettyPrinted, .sortedKeys])
        print(String(decoding: data, as: UTF8.self))
    }
} catch {
    FileHandle.standardError.write(Data("F9 blocked: \(error)\n".utf8))
    exit(1)
}
