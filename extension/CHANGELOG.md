# Changelog

## 1.0.0

### Added

- **Host keybindings** for `Ctrl/Cmd+F` (focus console filter) and `Ctrl/Cmd+L` (Add to Chat) when Flutter Console+ is focused — so the workbench / Antigravity Agent shortcut does not steal the chord.
- **Add to Chat** pastes selected log text straight into the **current** IDE chat input (Cursor / VS Code / Antigravity). No temp file, no Save dialog, no forced new chat tab.

### Fixed

- **Ctrl/Cmd+F** no longer also opens editor Find while the console filter is focused (capture-phase handling + package keybinding).
- **Ctrl/Cmd+L** on Antigravity / Cursor no longer opens a disposable untitled buffer or a Save popup.

## 0.0.10

### Added

- **Add to Chat (Ctrl/Cmd+L)** — select text in Flutter Console+ and press `Ctrl+L` / `Cmd+L` (or right-click → **Add to Chat**) to send the selection into the IDE chat, similar to the integrated Terminal. Prefills chat with the selected text directly (no temp file / no editor tab). Clipboard fallback if chat open is unavailable.

### Changed

- Default `flutterDebuggerPlus.lineHeight` is now **1.8** (was 1.45).

### Fixed

- **Webview script crash → no logs / no colors.** ANSI regexes inside `getHtml()`'s TypeScript template literal used a bare `\x1b`. The template cooks that into a raw ESC byte in the HTML, which makes the browser regex invalid (`Unmatched ')'`) and aborts the entire webview IIFE — so nothing renders. Escapes are now correctly double-escaped for the template→browser pipeline (`\\x1b`, `\\s`, `\\w`, …), full ANSI parsing (16/256/truecolor) is restored for packages like [`logger`](https://pub.dev/packages/logger), and `npm run smoke` verifies getHtml output before packaging.
- **File-link underline color** — path underlines now use the same color as the surrounding ANSI/log text (e.g. red error lines keep a red underline).

## 0.0.9

### Added

- **Configurable log typography** (ported from community PR #3 by @bilalelsayed97):
  - `flutterDebuggerPlus.fontSize` — px; `0` follows `editor.fontSize`
  - `flutterDebuggerPlus.fontFamily` — empty follows `editor.fontFamily`
  - `flutterDebuggerPlus.lineHeight` — unitless multiplier (default `1.45`)
  - `flutterDebuggerPlus.fontColor` — CSS color for normal log text only; empty follows the theme. Leaves stderr, warnings, ANSI colors, and links unchanged
- **Copy All** in the log context menu — copies the entire log buffer (with a clipboard fallback). Existing **Copy** (selection) and **Clear Log** are unchanged
- Typography settings re-render the console live when changed

## 0.0.8

### Added

- **Clear filter button** — an ✕ icon inside the filter field that appears when there is text. Click to clear the filter (same as `ESC`) and show all log lines again.

### Fixed

- **ANSI colors not rendering in the console webview.** Regexes inside the webview script (`parseAnsi`, file-link detection, `flutter:` / `[log]` prefix stripping) were accidentally double-escaped, so ANSI color codes were silently ignored and every line rendered in the default foreground. Those regexes are now correctly single-escaped, restoring colors that match the native VS Code Debug Console.

## 0.0.7

### Added

- **Configurable tooltip auto-hide.** Toolbar hover tooltips now auto-dismiss after a configurable duration via `flutterDebuggerPlus.tooltipDuration` (default: 3s, `0` = until pointer leaves).

### Changed

- **Simplified, VS Code-native log classification and rendering.** Replaced the multi-line state-machine classifier with a lightweight, per-line classifier driven by the debug adapter's `category` field plus embedded ANSI color codes — the same signals VS Code's native Debug Console uses.
- Log colors follow VS Code's rule: **red** for `stderr`, **yellow/other** when the line carries its own ANSI color, and the theme's default foreground otherwise.

### Performance

- Removed multi-line block-tracking logic (Dio/logger/compile/diagnostic state machines). Logs are classified independently per line, reducing CPU overhead during high-volume debug sessions.

## 0.0.6 and earlier

See GitHub releases for history prior to this changelog.
