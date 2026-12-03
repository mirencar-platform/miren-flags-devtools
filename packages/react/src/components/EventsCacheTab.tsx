import { useState } from 'react';
import {
  buildRedactedOfrepCurl,
  formatContextJson,
  type EvaluationContext,
  type OfrepCacheSnapshot,
  type SimulatedFault,
  type TimelineEvent,
} from '@mirencar/flags-devtools-core';

export interface EventsCacheTabProps {
  timeline: TimelineEvent[];
  cache: OfrepCacheSnapshot | null;
  context: EvaluationContext;
  ofrepUrl?: string;
  fullMode: boolean;
  simulatedFault: SimulatedFault;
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
      setCopiedLabel(label);
      setTimeout(() => setCopiedLabel(null), 1800);
    } catch {
      setCopiedLabel(`Failed to copy ${label}`);
    }
  };

  return (
    <div className="mfd-split">
      <div className="mfd-inspector-pane" style={{ width: '58%' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '8px',
          }}
        >
          <div className="mfd-section-title" style={{ margin: 0 }}>
            ProviderEvents Timeline ({timeline.length})
          </div>
          {timeline.length > 0 && (
            <button
              type="button"
              className="mfd-btn mfd-btn--sm"
              onClick={onClearTimeline}
            >
              Clear
            </button>
          )}
        </div>

        {timeline.length === 0 ? (
          <div className="mfd-empty">No provider events recorded yet.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {timeline.map((evt) => (
              <div key={evt.id} className="mfd-kv">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <strong>{evt.type}</strong>
                  <span style={{ color: 'var(--text-muted)' }}>
                    {new Date(evt.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                {evt.message && (
                  <div style={{ color: 'var(--text-secondary)', marginTop: '2px' }}>
                    {evt.message}
                  </div>
                )}
                {evt.flagsChanged && evt.flagsChanged.length > 0 && (
                  <div style={{ color: 'var(--accent)', fontSize: '11px' }}>
                    Changed: {evt.flagsChanged.join(', ')}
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
        <div className="mfd-section-title" style={{ marginTop: 0 }}>
          OFREP Cache Snapshot
        </div>
        {cache ? (
          <div className="mfd-kv-grid">
            <div className="mfd-kv">
              <div className="mfd-kv-label">ETag</div>
              <div className="mfd-kv-value">{cache.etag ?? '—'}</div>
            </div>
            <div className="mfd-kv">
              <div className="mfd-kv-label">Written At</div>
              <div className="mfd-kv-value">
                {cache.writtenAt
                  ? new Date(cache.writtenAt).toLocaleTimeString()
                  : '—'}
              </div>
            </div>
            <div className="mfd-kv">
              <div className="mfd-kv-label">Cached Flags</div>
              <div className="mfd-kv-value">{Object.keys(cache.flags).length}</div>
            </div>
            <div className="mfd-kv">
              <div className="mfd-kv-label">Partitions</div>
              <div className="mfd-kv-value">{cache.partitionCount}</div>
            </div>
          </div>
        ) : (
          <div className="mfd-empty" style={{ padding: '8px 0', textAlign: 'left' }}>
            No OFREP cache entry found in localStorage.
          </div>
        )}

        <div className="mfd-section-title">Quick Actions</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          <button
            type="button"
            className="mfd-btn mfd-btn--sm mfd-btn--primary"
            disabled={!fullMode}
            onClick={() => void onForceRefetch()}
            data-testid="miren-action-force-refetch"
            title={fullMode ? 'Force Refetch' : 'Requires withMirenDevtools(provider)'}
          >
            Force Refetch
          </button>
          <button
            type="button"
            className="mfd-btn mfd-btn--sm mfd-btn--danger"
            onClick={onClearCache}
            data-testid="miren-action-clear-cache"
          >
            Clear OFREP Cache
          </button>
          <button
            type="button"
            className="mfd-btn mfd-btn--sm"
            onClick={() => void copyText('Context JSON', formatContextJson(context))}
            data-testid="miren-action-copy-context"
          >
            Copy Context JSON
          </button>
          <button
            type="button"
            className="mfd-btn mfd-btn--sm"
            onClick={() =>
              void copyText('Redacted cURL', buildRedactedOfrepCurl(context, ofrepUrl))
            }
            data-testid="miren-action-copy-curl"
          >
            Copy cURL
          </button>
        </div>

        {copiedLabel && (
          <div style={{ color: 'var(--green)', fontSize: '11px', marginTop: '6px' }}>
            Copied: {copiedLabel}
          </div>
        )}

        <div className="mfd-section-title">Fault Simulation (Full Mode)</div>
        {!fullMode ? (
          <div className="mfd-banner mfd-banner--info">
            Wrap your provider with <code>withMirenDevtools(provider)</code> to
            simulate Stale / Error states.
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            <button
              type="button"
              className={`mfd-btn mfd-btn--sm ${simulatedFault === 'stale' ? 'mfd-btn--primary' : ''}`}
              onClick={() => onSimulateFault('stale')}
              data-testid="miren-simulate-stale"
            >
              Simulate Stale
            </button>
            <button
              type="button"
              className={`mfd-btn mfd-btn--sm ${simulatedFault === 'error' ? 'mfd-btn--danger' : ''}`}
              onClick={() => onSimulateFault('error')}
              data-testid="miren-simulate-error"
            >
              Simulate Error
            </button>
            <button
              type="button"
              className={`mfd-btn mfd-btn--sm ${simulatedFault === 'none' ? 'mfd-btn--primary' : ''}`}
              onClick={() => onSimulateFault('none')}
              data-testid="miren-simulate-none"
            >
              Restore Normal
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
