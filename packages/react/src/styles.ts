export const DEVTOOLS_STYLES = `
:host {
  all: initial;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  font-size: 12px;
  line-height: 1.45;
  color: #e2e8f0;
  --bg-base: #0b1120;
  --bg-surface: #111827;
  --bg-elevated: #1e293b;
  --bg-hover: #243247;
  --border: #263248;
  --border-strong: #334155;
  --text-primary: #f1f5f9;
  --text-secondary: #94a3b8;
  --text-muted: #64748b;
  --accent: #38bdf8;
  --accent-bg: rgba(56, 189, 248, 0.14);
  --green: #22c55e;
  --yellow: #eab308;
  --red: #ef4444;
  --purple: #a855f7;
}

* {
  box-sizing: border-box;
}

button, input, select, textarea {
  font-family: inherit;
  font-size: inherit;
  color: inherit;
}

.mfd-toggle {
  position: fixed;
  bottom: 16px;
  z-index: 999999;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  border-radius: 9999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-base);
  color: var(--text-primary);
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
  transition: border-color 0.15s ease, transform 0.12s ease;
}

.mfd-toggle:hover {
  border-color: var(--accent);
  transform: translateY(-1px);
}

.mfd-toggle--bottom-right { right: 16px; }
.mfd-toggle--bottom-left { left: 16px; }

.mfd-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
}

.mfd-dot--synced { background: var(--green); box-shadow: 0 0 6px var(--green); }
.mfd-dot--stale, .mfd-dot--reconciling { background: var(--yellow); box-shadow: 0 0 6px var(--yellow); }
.mfd-dot--error { background: var(--red); box-shadow: 0 0 6px var(--red); }
.mfd-dot--unknown { background: var(--text-muted); }

.mfd-pill {
  padding: 1px 6px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 600;
  background: var(--bg-elevated);
  color: var(--text-primary);
}

.mfd-pill--warn {
  background: rgba(239, 68, 68, 0.2);
  color: #fca5a5;
  border: 1px solid rgba(239, 68, 68, 0.4);
}

.mfd-pill--override {
  background: rgba(168, 85, 247, 0.22);
  color: #d8b4fe;
  border: 1px solid rgba(168, 85, 247, 0.45);
}

.mfd-drawer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999998;
  display: flex;
  flex-direction: column;
  background: var(--bg-base);
  border-top: 1px solid var(--border-strong);
  box-shadow: 0 -10px 36px rgba(0, 0, 0, 0.6);
  color: var(--text-primary);
}

.mfd-resize-handle {
  height: 6px;
  cursor: ns-resize;
  background: transparent;
  width: 100%;
  flex-shrink: 0;
}

.mfd-resize-handle:hover {
  background: var(--accent-bg);
}

.mfd-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 12px;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border);
  gap: 12px;
  flex-shrink: 0;
}

.mfd-header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mfd-brand {
  font-weight: 700;
  font-size: 12px;
  letter-spacing: 0.02em;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.mfd-tabs {
  display: inline-flex;
  gap: 4px;
}

.mfd-tab {
  background: transparent;
  border: 1px solid transparent;
  padding: 4px 10px;
  border-radius: 6px;
  cursor: pointer;
  color: var(--text-secondary);
}

.mfd-tab:hover {
  background: var(--bg-elevated);
  color: var(--text-primary);
}

.mfd-tab--active {
  background: var(--accent-bg);
  color: var(--accent);
  border-color: rgba(56, 189, 248, 0.35);
}

.mfd-btn {
  background: var(--bg-elevated);
  border: 1px solid var(--border-strong);
  border-radius: 5px;
  padding: 4px 9px;
  cursor: pointer;
  color: var(--text-primary);
}

.mfd-btn:hover {
  border-color: var(--accent);
}

.mfd-btn--primary {
  background: var(--accent-bg);
  border-color: rgba(56, 189, 248, 0.5);
  color: var(--accent);
}

.mfd-btn--danger {
  background: rgba(239, 68, 68, 0.16);
  border-color: rgba(239, 68, 68, 0.45);
  color: #fca5a5;
}

.mfd-btn--sm {
  padding: 2px 7px;
  font-size: 11px;
}

.mfd-body {
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
}

.mfd-split {
  display: flex;
  width: 100%;
  height: 100%;
  min-height: 0;
}

.mfd-list-pane {
  width: 38%;
  min-width: 240px;
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.mfd-inspector-pane {
  flex: 1;
  padding: 12px 14px;
  overflow-y: auto;
  min-height: 0;
}

.mfd-toolbar {
  padding: 8px;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mfd-input, .mfd-textarea, .mfd-select {
  width: 100%;
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: 5px;
  padding: 5px 8px;
  color: var(--text-primary);
  outline: none;
}

.mfd-input:focus, .mfd-textarea:focus, .mfd-select:focus {
  border-color: var(--accent);
}

.mfd-filter-row {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.mfd-list {
  flex: 1;
  overflow-y: auto;
}

.mfd-flag-row {
  width: 100%;
  text-align: left;
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--border);
  padding: 8px 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mfd-flag-row:hover {
  background: var(--bg-hover);
}

.mfd-flag-row--selected {
  background: var(--accent-bg);
}

.mfd-flag-key {
  font-weight: 600;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mfd-flag-val {
  color: var(--accent);
  font-size: 11px;
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mfd-pre {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 8px 10px;
  margin: 6px 0;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-word;
}

.mfd-kv-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 8px;
  margin: 8px 0 12px;
}

.mfd-kv {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 6px 8px;
}

.mfd-kv-label {
  font-size: 10px;
  text-transform: uppercase;
  color: var(--text-muted);
}

.mfd-kv-value {
  font-weight: 600;
  margin-top: 2px;
}

.mfd-section-title {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-secondary);
  margin: 12px 0 6px;
}

.mfd-banner {
  padding: 8px 10px;
  border-radius: 6px;
  margin-bottom: 10px;
  font-size: 11px;
  border: 1px solid rgba(234, 179, 8, 0.45);
  background: rgba(234, 179, 8, 0.12);
  color: #fde047;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mfd-banner--info {
  border-color: rgba(56, 189, 248, 0.4);
  background: var(--accent-bg);
  color: #bae6fd;
}

.mfd-banner--error {
  border-color: rgba(239, 68, 68, 0.45);
  background: rgba(239, 68, 68, 0.14);
  color: #fca5a5;
}

.mfd-empty {
  color: var(--text-muted);
  padding: 16px;
  text-align: center;
}
`;
