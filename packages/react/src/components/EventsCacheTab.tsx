import { useState } from 'react';
import {
  buildRedactedOfrepCurl,
  formatContextJson,
  type EvaluationContext,
  type OfrepCacheSnapshot,
  type SimulatedFault,
  type TimelineEvent,
} from '@mirencar/flags-devtools-core';
import type { Translations } from '../i18n.js';
import { CopyIcon, RefreshIcon, TrashIcon } from './Icons.js';
import { InfoHint, Tooltip } from './Tooltip.js';

export interface EventsCacheTabProps {
  timeline: TimelineEvent[];
  cache: OfrepCacheSnapshot | null;
  context: EvaluationContext;
  ofrepUrl?: string;
  fullMode: boolean;
  simulatedFault: SimulatedFault;
  t: Translations;
  onForceRefetch: () => Promise<boolean>;
  onClearCache: () => void;
  onSimulateFault: (fault: SimulatedFault) => boolean;
  onClearTimeline: () => void;
}

export function EventsCacheTab({
  timeline,
  cache,
  context,
  ofrepUrl,
  fullMode,
  simulatedFault,
  t,
  onForceRefetch,
  onClearCache,
  onSimulateFault,
  onClearTimeline,
}: EventsCacheTabProps) {
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

  const copyText = async (label: string, text: string) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedLabel(`${t.copiedPrefix}: ${label}`);
      setTimeout(() => setCopiedLabel(null), 1800);
    } catch {
      setCopiedLabel(`${t.copyFailedPrefix} ${label}`);
    }
  };

  return (
    <div className="mfd-split">
      <div className="mfd-inspector-pane" style={{ width: '58%' }}>
        <div className="mfd-section-header" style={{ marginTop: 0 }}>
          <div className="mfd-section-title">
            {t.timelineTitle} ({timeline.length})
            <InfoHint text={t.timelineTooltip} />
          </div>
          {timeline.length > 0 && (
            <button
              type="button"
              className="mfd-btn mfd-btn--sm"
              onClick={onClearTimeline}
            >
              {t.clear}
            </button>
          )}
        </div>

        {timeline.length === 0 ? (
          <div className="mfd-empty">{t.noEventsYet}</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {timeline.map((evt) => (
              <div key={evt.id} className="mfd-kv">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <strong className="mfd-mono" style={{ fontSize: '12px' }}>
                    {evt.type}
                  </strong>
                  <span className="mfd-mono" style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                    {new Date(evt.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                {evt.message && (
                  <div style={{ color: 'var(--text-secondary)', marginTop: '3px', fontSize: '12px' }}>
                    {evt.message}
                  </div>
                )}
                {evt.flagsChanged && evt.flagsChanged.length > 0 && (
                  <div className="mfd-mono" style={{ color: 'var(--accent)', fontSize: '11px', marginTop: '3px' }}>
                    {t.changedFlags}: {evt.flagsChanged.join(', ')}
                  </div>
                )}
                {evt.diagnosticHint && (
                  <div
                    className="mfd-banner mfd-banner--error"
                    style={{ marginTop: '6px', marginBottom: 0 }}
                  >
                    {evt.diagnosticHint}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div
        className="mfd-inspector-pane"
        style={{
          width: '42%',
          borderLeft: '1px solid var(--border)',
        }}
      >
        <div className="mfd-section-header" style={{ marginTop: 0 }}>
          <div className="mfd-section-title">
            {t.ofrepCacheTitle}
            <InfoHint text={t.ofrepCacheTooltip} />
          </div>
        </div>
        {cache ? (
          <div className="mfd-kv-grid">
            <div className="mfd-kv">
              <div className="mfd-kv-label">
                {t.etag}
                <InfoHint text={t.etagTooltip} />
              </div>
              <div className="mfd-kv-value">{cache.etag ?? '—'}</div>
            </div>
            <div className="mfd-kv">
              <div className="mfd-kv-label">{t.writtenAt}</div>
              <div className="mfd-kv-value">
                {cache.writtenAt
                  ? new Date(cache.writtenAt).toLocaleTimeString()
                  : '—'}
              </div>
            </div>
            <div className="mfd-kv">
              <div className="mfd-kv-label">{t.cachedFlags}</div>
              <div className="mfd-kv-value">{Object.keys(cache.flags).length}</div>
            </div>
            <div className="mfd-kv">
              <div className="mfd-kv-label">{t.partitions}</div>
              <div className="mfd-kv-value">{cache.partitionCount}</div>
            </div>
          </div>
        ) : (
          <div className="mfd-empty" style={{ padding: '8px 0', textAlign: 'left' }}>
            {t.noCacheFound}
          </div>
        )}

        <div className="mfd-section-header">
          <div className="mfd-section-title">{t.quickActionsTitle}</div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          <Tooltip
            content={fullMode ? t.forceRefetchTooltip : t.requiresFullMode}
            placement="top"
          >
            <button
              type="button"
              className="mfd-btn mfd-btn--sm mfd-btn--primary"
              disabled={!fullMode}
              onClick={() => void onForceRefetch()}
              data-testid="miren-action-force-refetch"
            >
              <RefreshIcon size={12} />
              {t.forceRefetch}
            </button>
          </Tooltip>

          <Tooltip content={t.clearOfrepCacheTooltip} placement="top">
            <button
              type="button"
              className="mfd-btn mfd-btn--sm mfd-btn--danger"
              onClick={onClearCache}
              data-testid="miren-action-clear-cache"
            >
              <TrashIcon size={12} />
              {t.clearOfrepCache}
            </button>
          </Tooltip>

          <button
            type="button"
            className="mfd-btn mfd-btn--sm"
            onClick={() => void copyText('Context JSON', formatContextJson(context))}
            data-testid="miren-action-copy-context"
          >
            <CopyIcon size={12} />
            {t.copyContextJson}
          </button>

          <Tooltip content={t.copyCurlTooltip} placement="top">
            <button
              type="button"
              className="mfd-btn mfd-btn--sm"
              onClick={() =>
                void copyText('Redacted cURL', buildRedactedOfrepCurl(context, ofrepUrl))
              }
              data-testid="miren-action-copy-curl"
            >
              <CopyIcon size={12} />
              {t.copyCurl}
            </button>
          </Tooltip>
        </div>

        {copiedLabel && (
          <div style={{ color: 'var(--green-text)', fontSize: '11.5px', marginTop: '6px', fontWeight: 500 }}>
            {copiedLabel}
          </div>
        )}

        <div className="mfd-section-header">
          <div className="mfd-section-title">
            {t.faultSimulationTitle}
            <InfoHint text={t.faultSimulationTooltip} />
          </div>
        </div>
        {!fullMode ? (
          <div className="mfd-banner mfd-banner--info">
            {t.faultSimulationZeroConfigHint}
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            <Tooltip content={t.simulateStaleTooltip} placement="top">
              <button
                type="button"
                className={`mfd-btn mfd-btn--sm ${simulatedFault === 'stale' ? 'mfd-btn--primary' : ''}`}
                onClick={() => onSimulateFault('stale')}
                data-testid="miren-simulate-stale"
              >
                {t.simulateStale}
              </button>
            </Tooltip>
            <Tooltip content={t.simulateErrorTooltip} placement="top">
              <button
                type="button"
                className={`mfd-btn mfd-btn--sm ${simulatedFault === 'error' ? 'mfd-btn--danger' : ''}`}
                onClick={() => onSimulateFault('error')}
                data-testid="miren-simulate-error"
              >
                {t.simulateError}
              </button>
            </Tooltip>
            <button
              type="button"
              className={`mfd-btn mfd-btn--sm ${simulatedFault === 'none' ? 'mfd-btn--primary' : ''}`}
              onClick={() => onSimulateFault('none')}
              data-testid="miren-simulate-none"
            >
              {t.restoreNormal}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
