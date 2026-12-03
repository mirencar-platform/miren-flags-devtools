import { useEffect, useState } from 'react';
import type {
  FlagRecord,
  FlagValue,
  FlagValueType,
} from '@mirencar/flags-devtools-core';

export interface FlagInspectorProps {
  flag: FlagRecord;
  fullMode: boolean;
  dashboardUrl?: string;
  buildFlagUrl?: (flagKey: string) => string;
  onSetOverride: (flagKey: string, valueType: FlagValueType, value: FlagValue) => void;
  onClearOverride: (flagKey: string) => void;
}

function formatValue(value: unknown): string {
  if (typeof value === 'object' && value !== null) {
    return JSON.stringify(value, null, 2);
  }
  return String(value);
}

export function FlagInspector({
  flag,
  fullMode,
  dashboardUrl,
  buildFlagUrl,
  onSetOverride,
  onClearOverride,
}: FlagInspectorProps) {
  const [draft, setDraft] = useState<string>(() =>
    flag.valueType === 'object'
      ? JSON.stringify(flag.value ?? {}, null, 2)
      : String(flag.value ?? ''),
  );
  const [parseError, setParseError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(
      flag.valueType === 'object'
        ? JSON.stringify(flag.value ?? {}, null, 2)
        : String(flag.value ?? ''),
    );
    setParseError(null);
  }, [flag.flagKey, flag.value, flag.valueType]);

  const externalUrl = buildFlagUrl
    ? buildFlagUrl(flag.flagKey)
    : dashboardUrl
      ? `${dashboardUrl.replace(/\/$/, '')}/flags/${encodeURIComponent(flag.flagKey)}`
      : null;

  const handleApplyOverride = () => {
    setParseError(null);
    if (flag.valueType === 'boolean') {
      onSetOverride(flag.flagKey, 'boolean', draft === 'true');
      return;
    }
    if (flag.valueType === 'number') {
      const parsed = Number(draft);
      if (Number.isNaN(parsed)) {
        setParseError('Invalid number');
        return;
      }
      onSetOverride(flag.flagKey, 'number', parsed);
      return;
    }
    if (flag.valueType === 'object') {
      try {
        const parsed = JSON.parse(draft) as FlagValue;
        onSetOverride(flag.flagKey, 'object', parsed);
      } catch (err) {
        setParseError(err instanceof Error ? err.message : 'Invalid JSON');
      }
      return;
    }
    onSetOverride(flag.flagKey, 'string', draft);
  };

  return (
    <div data-testid="miren-flag-inspector">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          marginBottom: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <strong style={{ fontSize: '14px' }}>{flag.flagKey}</strong>
          <span className="mfd-pill">{flag.valueType}</span>
          <span className="mfd-pill">{flag.status}</span>
          {flag.overridden && (
            <span className="mfd-pill mfd-pill--override">OVERRIDDEN</span>
          )}
        </div>
        {externalUrl && (
          <a
            href={externalUrl}
            target="_blank"
            rel="noreferrer"
            className="mfd-btn mfd-btn--sm"
            style={{ textDecoration: 'none' }}
          >
            Open in Miren Dashboard ↗
          </a>
        )}
      </div>

      {flag.errorCode && (
        <div className="mfd-banner mfd-banner--error">
          <span>
            Error: <strong>{flag.errorCode}</strong>
            {flag.errorMessage ? ` — ${flag.errorMessage}` : ''}
          </span>
        </div>
      )}

      <div className="mfd-section-title">Current Value</div>
      <pre className="mfd-pre" data-testid="miren-inspector-value">
        {formatValue(flag.value)}
      </pre>

      <div className="mfd-kv-grid">
        <div className="mfd-kv">
          <div className="mfd-kv-label">Variant</div>
          <div className="mfd-kv-value">{flag.variant ?? '—'}</div>
        </div>
        <div className="mfd-kv">
          <div className="mfd-kv-label">Reason</div>
          <div className="mfd-kv-value">{flag.reason ?? '—'}</div>
        </div>
        <div className="mfd-kv">
          <div className="mfd-kv-label">Default Value</div>
          <div className="mfd-kv-value">
            {flag.defaultValue !== undefined ? formatValue(flag.defaultValue) : '—'}
          </div>
        </div>
        <div className="mfd-kv">
          <div className="mfd-kv-label">Evaluations</div>
          <div className="mfd-kv-value">{flag.count}</div>
        </div>
      </div>

      <div className="mfd-section-title">Local Override</div>
      {!fullMode ? (
        <div className="mfd-banner mfd-banner--info" data-testid="miren-zeroconfig-hint">
          <span>
            Wrap your provider with <code>withMirenDevtools(provider)</code> to
            enable Local Overrides, Fault Simulation, and Force Refetch.
          </span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {flag.valueType === 'boolean' ? (
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                className={`mfd-btn mfd-btn--sm ${draft === 'true' ? 'mfd-btn--primary' : ''}`}
                onClick={() => {
                  setDraft('true');
                  onSetOverride(flag.flagKey, 'boolean', true);
                }}
              >
                true
              </button>
              <button
                type="button"
                className={`mfd-btn mfd-btn--sm ${draft === 'false' ? 'mfd-btn--primary' : ''}`}
                onClick={() => {
                  setDraft('false');
                  onSetOverride(flag.flagKey, 'boolean', false);
                }}
              >
                false
              </button>
              {flag.overridden && (
                <button
                  type="button"
                  className="mfd-btn mfd-btn--sm mfd-btn--danger"
                  onClick={() => onClearOverride(flag.flagKey)}
                >
                  Reset
                </button>
              )}
            </div>
          ) : (
            <>
              {flag.valueType === 'object' ? (
                <textarea
                  className="mfd-textarea"
                  rows={4}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  data-testid="miren-override-input"
                />
              ) : (
                <input
                  className="mfd-input"
                  type={flag.valueType === 'number' ? 'number' : 'text'}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  data-testid="miren-override-input"
                />
              )}
              {parseError && (
                <div style={{ color: '#fca5a5', fontSize: '11px' }}>
                  {parseError}
                </div>
              )}
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  className="mfd-btn mfd-btn--sm mfd-btn--primary"
                  onClick={handleApplyOverride}
                  data-testid="miren-override-apply"
                >
                  Apply Override
                </button>
                {flag.overridden && (
                  <button
                    type="button"
                    className="mfd-btn mfd-btn--sm mfd-btn--danger"
                    onClick={() => onClearOverride(flag.flagKey)}
                    data-testid="miren-override-reset"
                  >
                    Reset
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}

      <div className="mfd-section-title">
        Evaluation History ({flag.history.length})
      </div>
      {flag.history.length === 0 ? (
        <div className="mfd-empty">Not yet evaluated in this session.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {flag.history.map((entry, idx) => (
            <div
              key={`${entry.timestamp}-${idx}`}
              className="mfd-kv"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '8px',
              }}
            >
              <span>
                <strong>{formatValue(entry.value)}</strong>{' '}
                <span style={{ color: 'var(--text-muted)' }}>
                  ({entry.reason ?? '—'}
                  {entry.errorCode ? ` / ${entry.errorCode}` : ''})
                </span>
              </span>
              <span style={{ color: 'var(--text-muted)' }}>
                {new Date(entry.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
