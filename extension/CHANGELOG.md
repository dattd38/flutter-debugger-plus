# Changelog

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
