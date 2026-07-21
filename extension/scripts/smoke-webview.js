#!/usr/bin/env node
/**
 * Smoke-test the webview HTML/JS produced by getHtml().
 * Catches the class of bugs where template-literal escapes break the
 * embedded script (e.g. bare \x1b → raw ESC → invalid regex → no logs).
 */
const Module = require('module');
const fs = require('fs');
const path = require('path');

class Disposable {
  constructor(fn) { this.fn = fn; }
  dispose() { this.fn && this.fn(); }
}

const vscode = {
  Disposable,
  workspace: {
    getConfiguration: () => ({ get: (_k, d) => d }),
    onDidChangeConfiguration: () => new Disposable(),
    onDidOpenTextDocument: () => new Disposable(),
    findFiles: async () => [],
    workspaceFolders: [],
  },
  window: {
    showWarningMessage() {},
    showInformationMessage() {},
    setStatusBarMessage() {},
    createOutputChannel: () => ({ appendLine() {}, show() {}, dispose() {} }),
    registerWebviewViewProvider: (_id, provider) => {
      globalThis.__provider = provider;
      return new Disposable();
    },
    onDidChangeActiveTextEditor: () => new Disposable(),
    tabGroups: {
      all: [],
      close: async () => {},
      onDidChangeTabs: () => new Disposable(),
    },
  },
  commands: {
    registerCommand: () => new Disposable(),
    executeCommand: async () => {},
  },
  debug: {
    registerDebugAdapterTrackerFactory: () => new Disposable(),
    onDidStartDebugSession: () => new Disposable(),
    onDidTerminateDebugSession: () => new Disposable(),
    onDidReceiveDebugSessionCustomEvent: () => new Disposable(),
  },
  Uri: {
    file: (p) => ({ fsPath: p }),
    parse: (s) => ({ fsPath: s }),
    joinPath: (...a) => ({ fsPath: a.join('/') }),
  },
  ViewColumn: {},
  StatusBarAlignment: { Left: 1 },
  ExtensionMode: { Production: 1 },
};

const orig = Module.prototype.require;
Module.prototype.require = function (id) {
  if (id === 'vscode') return vscode;
  return orig.apply(this, arguments);
};

const outJs = path.join(__dirname, '..', 'out', 'extension.js');
if (!fs.existsSync(outJs)) {
  console.error('out/extension.js missing — run npm run compile first');
  process.exit(1);
}

const mod = require(outJs);
mod.activate({
  subscriptions: [],
  extensionUri: { fsPath: path.join(__dirname, '..') },
  globalState: { get() {}, update() { return Promise.resolve(); } },
  workspaceState: { get() {}, update() { return Promise.resolve(); } },
});

const view = {
  webview: {
    options: {},
    _html: '',
    postMessage() {},
    onDidReceiveMessage() { return new Disposable(); },
  },
};
Object.defineProperty(view.webview, 'html', {
  set(v) { this._html = v; globalThis.__html = v; },
  get() { return this._html; },
});
globalThis.__provider.resolveWebviewView(view);

const html = globalThis.__html;
if (!html) {
  console.error('FAIL: getHtml() returned empty');
  process.exit(1);
}

const scriptMatch = html.match(/<script[^>]*>([\s\S]*?)<\/script>/);
if (!scriptMatch) {
  console.error('FAIL: no <script> in webview html');
  process.exit(1);
}
const script = scriptMatch[1];

if (script.includes('\x1b')) {
  console.error('FAIL: webview script contains raw ESC (0x1B) — regex literals will break');
  process.exit(1);
}

try {
  new Function(script);
} catch (e) {
  console.error('FAIL: webview script syntax error:', e.message);
  process.exit(1);
}

const extract = script.match(/const ANSI_FG = \{[\s\S]*?function createLineEl\(item, query\) \{[\s\S]*?return div;\n  \}/);
if (!extract) {
  console.error('FAIL: could not extract ANSI renderer from webview script');
  process.exit(1);
}

eval('var document={createElement:()=>({className:"",dataset:{},innerHTML:"",style:{}})};\n' + extract[0]);

const sample = '\x1b[38;5;12m│ Request ║ POST\x1b[0m';
const segs = parseAnsi(sample);
const rendered = renderItemHtml({ output: sample, category: 'console', ansiSource: true }, null);

if (!segs.length || !segs.some((s) => s.fg)) {
  console.error('FAIL: parseAnsi did not extract color from logger-like sample', segs);
  process.exit(1);
}
if (!rendered.includes('color:')) {
  console.error('FAIL: renderItemHtml produced no inline color style');
  process.exit(1);
}

const plain = renderItemHtml({ output: 'hello world', category: 'stdout' }, null);
if (plain !== 'hello world') {
  console.error('FAIL: plain log render mismatch:', plain);
  process.exit(1);
}

console.log('OK: webview script parses, ANSI 256-color renders, plain text renders');
