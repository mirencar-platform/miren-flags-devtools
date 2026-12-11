export const DEVTOOLS_STYLES = `
:host {
  all: initial;
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: 12.5px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
}

.mfd-root {
  color: var(--text-primary);
}

.mfd-root[data-theme="dark"] {
  --bg-base: #0c0f17;
  --bg-surface: #131824;
  --bg-elevated: #1b2232;
  --bg-hover: #232c40;
  --border: #252e42;
  --border-strong: #35425c;
  --text-primary: #f1f5f9;
  --text-secondary: #94a3b8;
  --text-muted: #64748b;
  --accent: #38bdf8;
  --accent-bg: rgba(56, 189, 248, 0.14);
  --accent-border: rgba(56, 189, 248, 0.4);
  --accent-contrast: #082f49;
  --green: #22c55e;
  --green-bg: rgba(34, 197, 94, 0.14);
  --green-text: #86efac;
  --yellow: #f59e0b;
  --yellow-bg: rgba(245, 158, 11, 0.14);
  --yellow-border: rgba(245, 158, 11, 0.4);
  --yellow-text: #fde047;
  --red: #ef4444;
  --red-bg: rgba(239, 68, 68, 0.16);
  --red-border: rgba(239, 68, 68, 0.45);
  --red-text: #fca5a5;
  --purple: #a855f7;
  --purple-bg: rgba(168, 85, 247, 0.2);
  --purple-border: rgba(168, 85, 247, 0.45);
  --purple-text: #d8b4fe;
  --shadow-drawer: 0 -12px 40px rgba(0, 0, 0, 0.55);
  --shadow-toggle: 0 8px 24px rgba(0, 0, 0, 0.45);
  --tooltip-bg: #1e293b;
  --tooltip-border: #334155;
  --tooltip-text: #f8fafc;
}

.mfd-root[data-theme="light"] {
  --bg-base: #ffffff;
  --bg-surface: #f8fafc;
  --bg-elevated: #f1f5f9;
  --bg-hover: #e2e8f0;
  --border: #e2e8f0;
  --border-strong: #cbd5e1;
  --text-primary: #0f172a;
  --text-secondary: #475569;
  --text-muted: #64748b;
  --accent: #0284c7;
  --accent-bg: rgba(2, 132, 199, 0.1);
  --accent-border: rgba(2, 132, 199, 0.35);
  --accent-contrast: #ffffff;
  --green: #16a34a;
  --green-bg: rgba(22, 163, 74, 0.1);
  --green-text: #15803d;
  --yellow: #d97706;
  --yellow-bg: rgba(217, 119, 6, 0.1);
  --yellow-border: rgba(217, 119, 6, 0.35);
  --yellow-text: #b45309;
  --red: #dc2626;
  --red-bg: rgba(220, 38, 38, 0.08);
  --red-border: rgba(220, 38, 38, 0.35);
  --red-text: #b91c1c;
  --purple: #9333ea;
  --purple-bg: rgba(147, 51, 234, 0.1);
  --purple-border: rgba(147, 51, 234, 0.35);
  --purple-text: #7e22ce;
  --shadow-drawer: 0 -10px 32px rgba(15, 23, 42, 0.12);
  --shadow-toggle: 0 8px 24px rgba(15, 23, 42, 0.16);
  --tooltip-bg: #0f172a;
  --tooltip-border: #1e293b;
  --tooltip-text: #f8fafc;
}

* {
  box-sizing: border-box;
}

button, input, select, textarea {
  font-family: inherit;
  font-size: inherit;
  color: inherit;
}

button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, [tabindex]:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}

.mfd-mono {
  font-family: var(--font-mono);
}

/* Floating Toggle Button (Compact Circular Bubble) */
.mfd-toggle {
  position: fixed;
  z-index: 999999;
  width: 42px;
  height: 42px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 1px solid var(--border-strong);
  background: var(--bg-base);
  color: var(--text-primary);
  font-weight: 600;
  cursor: grab;
  user-select: none;
  touch-action: none;
  box-shadow: var(--shadow-toggle);
  transition: border-color 0.15s ease, background 0.15s ease, transform 0.12s ease;
}

.mfd-toggle:hover:not(.mfd-toggle--dragging) {
  border-color: var(--accent);
  transform: scale(1.06);
}

.mfd-toggle--dragging {
  cursor: grabbing;
  transition: none;
  border-color: var(--accent);
  transform: scale(1.04);
}

.mfd-toggle-dot {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 11px;
  height: 11px;
  border: 2px solid var(--bg-base);
}

.mfd-toggle-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  background: var(--bg-elevated);
  color: var(--text-primary);
  border: 1px solid var(--border-strong);
  pointer-events: none;
}

.mfd-toggle-badge--warn {
  background: var(--red);
  color: #ffffff;
  border-color: var(--bg-base);
}

.mfd-toggle-badge--override {
  top: -4px;
  right: auto;
  left: -4px;
  background: var(--purple);
  color: #ffffff;
  border-color: var(--bg-base);
}

.mfd-toggle--bottom-right { bottom: 16px; right: 16px; }
.mfd-toggle--bottom-left { bottom: 16px; left: 16px; }
.mfd-toggle--top-right { top: 16px; right: 16px; }
.mfd-toggle--top-left { top: 16px; left: 16px; }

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

/* Pills & Badges */
.mfd-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 7px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 600;
  background: var(--bg-elevated);
  color: var(--text-secondary);
  border: 1px solid var(--border);
  white-space: nowrap;
}

.mfd-pill--warn {
  background: var(--red-bg);
  color: var(--red-text);
  border-color: var(--red-border);
}

.mfd-pill--override {
  background: var(--purple-bg);
  color: var(--purple-text);
  border-color: var(--purple-border);
}

.mfd-pill--active {
  background: var(--green-bg);
  color: var(--green-text);
  border-color: transparent;
}

.mfd-pill--accent {
  background: var(--accent-bg);
  color: var(--accent);
  border-color: var(--accent-border);
}

/* Drawer Container */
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
  box-shadow: var(--shadow-drawer);
  color: var(--text-primary);
}

.mfd-resize-handle {
  height: 6px;
  cursor: ns-resize;
  background: transparent;
  width: 100%;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mfd-resize-handle::after {
  content: '';
  width: 36px;
  height: 3px;
  border-radius: 9999px;
  background: var(--border-strong);
  opacity: 0.6;
  transition: opacity 0.15s ease, background 0.15s ease;
}

.mfd-resize-handle:hover::after {
  opacity: 1;
  background: var(--accent);
}

/* Header */
.mfd-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 14px;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border);
  gap: 12px;
  flex-shrink: 0;
  flex-wrap: wrap;
}

.mfd-header-left, .mfd-header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mfd-brand {
  font-weight: 700;
  font-size: 13px;
  letter-spacing: -0.01em;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--text-primary);
}

.mfd-status-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 500;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  color: var(--text-secondary);
}

/* Tabs */
.mfd-tabs {
  display: inline-flex;
  gap: 4px;
  background: var(--bg-elevated);
  padding: 3px;
  border-radius: 8px;
  border: 1px solid var(--border);
}

.mfd-tab {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: transparent;
  border: 1px solid transparent;
  padding: 4px 10px;
  border-radius: 6px;
  cursor: pointer;
  color: var(--text-secondary);
  font-weight: 500;
  font-size: 12px;
  transition: background 0.12s ease, color 0.12s ease;
}

.mfd-tab:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.mfd-tab--active {
  background: var(--bg-base);
  color: var(--accent);
  border-color: var(--border-strong);
  font-weight: 600;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

/* Segmented Control (Theme / Language) */
.mfd-segmented {
  display: inline-flex;
  align-items: center;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 2px;
  gap: 2px;
}

.mfd-segmented-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  padding: 2px 7px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease;
}

.mfd-segmented-btn:hover {
  color: var(--text-primary);
}

.mfd-segmented-btn--active {
  background: var(--bg-base);
  color: var(--accent);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

/* Buttons */
.mfd-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  padding: 5px 10px;
  cursor: pointer;
  color: var(--text-primary);
  font-weight: 500;
  transition: border-color 0.12s ease, background 0.12s ease, opacity 0.12s ease;
}

.mfd-btn:hover:not(:disabled) {
  border-color: var(--accent);
  background: var(--bg-hover);
}

.mfd-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.mfd-btn--primary {
  background: var(--accent-bg);
  border-color: var(--accent-border);
  color: var(--accent);
  font-weight: 600;
}

.mfd-btn--primary:hover:not(:disabled) {
  background: var(--accent);
  color: var(--accent-contrast);
  border-color: var(--accent);
}

.mfd-btn--danger {
  background: var(--red-bg);
  border-color: var(--red-border);
  color: var(--red-text);
}

.mfd-btn--danger:hover:not(:disabled) {
  border-color: var(--red);
  background: var(--red-bg);
}

.mfd-btn--sm {
  padding: 3px 8px;
  font-size: 11.5px;
}

.mfd-btn--icon {
  padding: 4px 6px;
}

/* Layout */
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
  min-width: 260px;
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: var(--bg-surface);
}

.mfd-inspector-pane {
  flex: 1;
  padding: 14px 16px;
  overflow-y: auto;
  min-height: 0;
  background: var(--bg-base);
}

.mfd-toolbar {
  padding: 10px;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: var(--bg-surface);
}

/* Search Input */
.mfd-search-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.mfd-search-icon {
  position: absolute;
  left: 9px;
  color: var(--text-muted);
  pointer-events: none;
  display: inline-flex;
}

.mfd-input, .mfd-textarea, .mfd-select {
  width: 100%;
  background: var(--bg-base);
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  padding: 6px 9px;
  color: var(--text-primary);
  outline: none;
  transition: border-color 0.12s ease;
}

.mfd-input--search {
  padding-left: 28px;
}

.mfd-input:focus, .mfd-textarea:focus, .mfd-select:focus {
  border-color: var(--accent);
}

.mfd-textarea {
  font-family: var(--font-mono);
  font-size: 12px;
  resize: vertical;
}

.mfd-filter-row {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.mfd-filter-chip {
  background: var(--bg-base);
  border: 1px solid var(--border);
  padding: 2px 8px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  transition: border-color 0.12s ease, background 0.12s ease, color 0.12s ease;
}

.mfd-filter-chip:hover {
  border-color: var(--border-strong);
  color: var(--text-primary);
}

.mfd-filter-chip--active {
  background: var(--accent-bg);
  border-color: var(--accent-border);
  color: var(--accent);
  font-weight: 600;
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
  padding: 9px 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  transition: background 0.1s ease;
}

.mfd-flag-row:hover {
  background: var(--bg-hover);
}

.mfd-flag-row--selected {
  background: var(--accent-bg);
  box-shadow: inset 3px 0 0 var(--accent);
}

.mfd-flag-key {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.mfd-flag-val {
  font-family: var(--font-mono);
  color: var(--accent);
  font-size: 11.5px;
  font-weight: 500;
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--bg-elevated);
}

/* Inspector & Cards */
.mfd-pre {
  font-family: var(--font-mono);
  font-size: 12px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px 12px;
  margin: 6px 0 12px;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-word;
  color: var(--text-primary);
}

.mfd-kv-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 8px;
  margin: 8px 0 14px;
}

.mfd-kv {
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 8px 10px;
}

.mfd-kv-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 3px;
}

.mfd-kv-value {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--text-primary);
  word-break: break-word;
}

.mfd-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 14px 0 6px;
}

.mfd-section-title {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

/* Toggle Switch (for Boolean Override) */
.mfd-switch-row {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  padding: 8px 12px;
  border-radius: 8px;
}

.mfd-switch {
  position: relative;
  width: 38px;
  height: 22px;
  border-radius: 9999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-elevated);
  cursor: pointer;
  padding: 0;
  transition: background 0.15s ease, border-color 0.15s ease;
  flex-shrink: 0;
}

.mfd-switch[aria-checked="true"] {
  background: var(--green);
  border-color: var(--green);
}

.mfd-switch-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  transition: transform 0.15s ease;
}

.mfd-switch[aria-checked="true"] .mfd-switch-thumb {
  transform: translateX(16px);
}

/* Banners */
.mfd-banner {
  padding: 8px 11px;
  border-radius: 8px;
  margin-bottom: 10px;
  font-size: 12px;
  border: 1px solid var(--yellow-border);
  background: var(--yellow-bg);
  color: var(--yellow-text);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mfd-banner--info {
  border-color: var(--accent-border);
  background: var(--accent-bg);
  color: var(--text-primary);
}

.mfd-banner--error {
  border-color: var(--red-border);
  background: var(--red-bg);
  color: var(--red-text);
}

.mfd-empty {
  color: var(--text-muted);
  padding: 20px 14px;
  text-align: center;
  font-size: 12px;
}

/* Tooltip */
.mfd-tooltip {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.mfd-info-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  cursor: help;
  border-radius: 50%;
  padding: 1px;
  transition: color 0.12s ease;
}

.mfd-info-trigger:hover, .mfd-info-trigger:focus {
  color: var(--accent);
}

.mfd-tooltip-bubble {
  position: absolute;
  z-index: 1000000;
  width: max-content;
  max-width: 240px;
  padding: 6px 9px;
  border-radius: 6px;
  background: var(--tooltip-bg);
  border: 1px solid var(--tooltip-border);
  color: var(--tooltip-text);
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  font-size: 11.5px;
  font-weight: 400;
  line-height: 1.4;
  white-space: normal;
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.12s ease, visibility 0.12s ease;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.28);
}

.mfd-tooltip:hover > .mfd-tooltip-bubble,
.mfd-tooltip:focus-within > .mfd-tooltip-bubble {
  opacity: 1;
  visibility: visible;
}

.mfd-tooltip--top > .mfd-tooltip-bubble {
  bottom: calc(100% + 6px);
  left: 50%;
  transform: translateX(-50%);
}

.mfd-tooltip--bottom > .mfd-tooltip-bubble {
  top: calc(100% + 6px);
  left: 50%;
  transform: translateX(-50%);
}

.mfd-tooltip--right > .mfd-tooltip-bubble {
  left: calc(100% + 6px);
  top: 50%;
  transform: translateY(-50%);
}

.mfd-tooltip--left > .mfd-tooltip-bubble {
  right: calc(100% + 6px);
  top: 50%;
  transform: translateY(-50%);
}
`;
