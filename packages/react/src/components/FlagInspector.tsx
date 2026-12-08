import { useEffect, useState } from 'react';
import type {
  FlagRecord,
  FlagValue,
  FlagValueType,
} from '@mirencar/flags-devtools-core';
import type { Translations } from '../i18n.js';
import { ExternalLinkIcon } from './Icons.js';
import { InfoHint } from './Tooltip.js';

export interface FlagInspectorProps {
  flag: FlagRecord;
  fullMode: boolean;
  dashboardUrl?: string;
  projectId?: string;
  environmentId?: string;
  buildFlagUrl?: (flagKey: string) => string;
  t: Translations;
  onSetOverride: (flagKey: string, valueType: FlagValueType, value: FlagValue) => void;
  onClearOverride: (flagKey: string) => void;
}

function buildMirenDashboardUrl(
  dashboardUrl?: string,
  projectId?: string,
  environmentId?: string,
): string | null {
  const base = dashboardUrl?.trim().replace(/\/+$/, '');
  if (!base) return null;

  const params = new URLSearchParams();
  if (projectId?.trim()) params.set('project', projectId.trim());
  if (environmentId?.trim()) params.set('environment', environmentId.trim());

  const query = params.toString();
  return query ? `${base}/?${query}` : `${base}/`;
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
  projectId,
  environmentId,
  buildFlagUrl,
  t,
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
    : buildMirenDashboardUrl(dashboardUrl, projectId, environmentId);

  const handleApplyOverride = () => {
    setParseError(null);
    if (flag.valueType === 'boolean') {
      onSetOverride(flag.flagKey, 'boolean', draft === 'true');
      return;
    }
    if (flag.valueType === 'number') {
      const parsed = Number(draft);
      if (Number.isNaN(parsed)) {
        setParseError(t.invalidNumber);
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
        setParseError(err instanceof Error ? err.message : t.invalidJson);
      }
      return;
    }
    onSetOverride(flag.flagKey, 'string', draft);
  };

  const isBooleanTrue = draft === 'true';

  return (
    <div data-testid="miren-flag-inspector">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          marginBottom: '10px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <strong className="mfd-mono" style={{ fontSize: '14px' }}>
            {flag.flagKey}
          </strong>
          <span className="mfd-pill mfd-mono">{flag.valueType}</span>
          <span
            className={`mfd-pill ${
              flag.status === 'active'
                ? 'mfd-pill--active'
                : flag.status === 'issue'
                  ? 'mfd-pill--warn'
                  : ''
            }`}
          >
            {flag.status}
          </span>
          {flag.overridden && (
            <span className="mfd-pill mfd-pill--override">
              {t.overriddenBadge}
            </span>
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
            {t.openInDashboard}
            <ExternalLinkIcon size={12} />
          </a>
        )}
      </div>

      {flag.errorCode && (
        <div className="mfd-banner mfd-banner--error">
          <span>
            {t.errorPrefix}: <strong className="mfd-mono">{flag.errorCode}</strong>
            {flag.errorMessage ? ` — ${flag.errorMessage}` : ''}
          </span>
        </div>
      )}

      <div className="mfd-section-header" style={{ marginTop: 4 }}>
        <div className="mfd-section-title">{t.currentValue}</div>
      </div>
      <pre className="mfd-pre" data-testid="miren-inspector-value">
        {formatValue(flag.value)}
      </pre>

      <div className="mfd-kv-grid">
        <div className="mfd-kv">
          <div className="mfd-kv-label">
            {t.variant}
            <InfoHint text={t.variantTooltip} />
          </div>
          <div className="mfd-kv-value">{flag.variant ?? '—'}</div>
        </div>
        <div className="mfd-kv">
          <div className="mfd-kv-label">
            {t.reason}
            <InfoHint text={t.reasonTooltip} />
          </div>
          <div className="mfd-kv-value">{flag.reason ?? '—'}</div>
        </div>
        <div className="mfd-kv">
          <div className="mfd-kv-label">
            {t.defaultValue}
            <InfoHint text={t.defaultValueTooltip} />
          </div>
          <div className="mfd-kv-value">
            {flag.defaultValue !== undefined ? formatValue(flag.defaultValue) : '—'}
          </div>
        </div>
        <div className="mfd-kv">
          <div className="mfd-kv-label">
            {t.evaluations}
            <InfoHint text={t.evaluationsTooltip} />
          </div>
          <div className="mfd-kv-value">{flag.count}</div>
        </div>
      </div>

      <div className="mfd-section-header">
        <div className="mfd-section-title">
          {t.localOverride}
          <InfoHint text={t.localOverrideTooltip} />
        </div>
      </div>
      {!fullMode ? (
        <div className="mfd-banner mfd-banner--info" data-testid="miren-zeroconfig-hint">
          <span>{t.zeroConfigOverrideHint}</span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {flag.valueType === 'boolean' ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <div className="mfd-switch-row">
                <button
                  type="button"
                  role="switch"
                  aria-checked={isBooleanTrue}
                  className="mfd-switch"
                  data-testid="miren-override-switch"
                  onClick={() => {
                    const next = !isBooleanTrue;
                    setDraft(String(next));
                    onSetOverride(flag.flagKey, 'boolean', next);
                  }}
                >
                  <span className="mfd-switch-thumb" />
                </button>
                <span className="mfd-mono" style={{ fontWeight: 600 }}>
                  {isBooleanTrue ? t.booleanEnabled : t.booleanDisabled}
                </span>
              </div>
              {flag.overridden && (
                <button
                  type="button"
                  className="mfd-btn mfd-btn--sm mfd-btn--danger"
                  onClick={() => onClearOverride(flag.flagKey)}
                  data-testid="miren-override-reset"
                >
                  {t.resetOverride}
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
                  className="mfd-input mfd-mono"
                  type={flag.valueType === 'number' ? 'number' : 'text'}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  data-testid="miren-override-input"
                />
              )}
              {parseError && (
                <div style={{ color: 'var(--red-text)', fontSize: '11.5px' }}>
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
                  {t.applyOverride}
                </button>
                {flag.overridden && (
                  <button
                    type="button"
                    className="mfd-btn mfd-btn--sm mfd-btn--danger"
                    onClick={() => onClearOverride(flag.flagKey)}
                    data-testid="miren-override-reset"
                  >
                    {t.resetOverride}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}

      <div className="mfd-section-header">
        <div className="mfd-section-title">
          {t.evaluationHistory} ({flag.history.length})
          <InfoHint text={t.evaluationHistoryTooltip} />
        </div>
      </div>
      {flag.history.length === 0 ? (
        <div className="mfd-empty">{t.notYetEvaluated}</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {flag.history.map((entry, idx) => (
            <div
              key={`${entry.timestamp}-${idx}`}
              className="mfd-kv"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span className="mfd-mono" style={{ fontSize: '11.5px' }}>
                <strong>{formatValue(entry.value)}</strong>{' '}
                <span style={{ color: 'var(--text-muted)' }}>
                  ({entry.reason ?? '—'}
                  {entry.errorCode ? ` / ${entry.errorCode}` : ''})
                </span>
              </span>
              <span className="mfd-mono" style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                {new Date(entry.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
