import { useMemo, useState } from 'react';
import type {
  FlagRecord,
  FlagValue,
  FlagValueType,
} from '@mirencar/flags-devtools-core';
import { FlagInspector } from './FlagInspector.js';

export type FlagFilter = 'all' | 'active' | 'issues' | 'unused' | 'overridden';

export interface FlagsTabProps {
  flags: FlagRecord[];
  fullMode: boolean;
  overrideCount: number;
  dashboardUrl?: string;
  buildFlagUrl?: (flagKey: string) => string;
  onSetOverride: (flagKey: string, valueType: FlagValueType, value: FlagValue) => void;
  onClearOverride: (flagKey: string) => void;
  onClearAllOverrides: () => void;
}

export function FlagsTab({
  flags,
  fullMode,
  overrideCount,
  dashboardUrl,
  buildFlagUrl,
  onSetOverride,
  onClearOverride,
  onClearAllOverrides,
}: FlagsTabProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FlagFilter>('all');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const counts = useMemo(() => {
    let active = 0;
    let issues = 0;
    let unused = 0;
    let overridden = 0;
    for (const f of flags) {
      if (f.status === 'active') active += 1;
      if (f.status === 'issue') issues += 1;
      if (f.status === 'unused') unused += 1;
      if (f.overridden) overridden += 1;
    }
    return { all: flags.length, active, issues, unused, overridden };
  }, [flags]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return flags
      .filter((f) => {
        if (q && !f.flagKey.toLowerCase().includes(q)) return false;
        if (filter === 'active') return f.status === 'active';
        if (filter === 'issues') return f.status === 'issue';
        if (filter === 'unused') return f.status === 'unused';
        if (filter === 'overridden') return f.overridden;
        return true;
      })
      .sort((a, b) => a.flagKey.localeCompare(b.flagKey));
  }, [flags, search, filter]);

  const selectedFlag =
    filtered.find((f) => f.flagKey === selectedKey) ?? filtered[0] ?? null;

  return (
    <div className="mfd-split">
      <div className="mfd-list-pane">
        <div className="mfd-toolbar">
          <input
            className="mfd-input"
            placeholder="Search flags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="miren-flags-search"
          />
          <div className="mfd-filter-row">
            {(
              [
                ['all', `All (${counts.all})`],
                ['active', `Active (${counts.active})`],
                ['issues', `Issues (${counts.issues})`],
                ['unused', `Unused (${counts.unused})`],
                ['overridden', `Overridden (${counts.overridden})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                data-testid={`miren-filter-${key}`}
                className={`mfd-tab ${filter === key ? 'mfd-tab--active' : ''}`}
                style={{ padding: '2px 7px', fontSize: '11px' }}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
          {fullMode && overrideCount > 0 && (
            <button
              type="button"
              className="mfd-btn mfd-btn--sm mfd-btn--danger"
              onClick={onClearAllOverrides}
              data-testid="miren-reset-all-overrides"
            >
              Reset All Overrides ({overrideCount})
            </button>
          )}
        </div>

        <div className="mfd-list">
          {filtered.length === 0 ? (
            <div className="mfd-empty">No matching flags.</div>
          ) : (
            filtered.map((flag) => (
              <button
                key={flag.flagKey}
                type="button"
                data-testid={`miren-flag-row-${flag.flagKey}`}
                className={`mfd-flag-row ${
                  selectedFlag?.flagKey === flag.flagKey
                    ? 'mfd-flag-row--selected'
                    : ''
                }`}
                onClick={() => setSelectedKey(flag.flagKey)}
              >
                <span className="mfd-flag-key">
                  {flag.status === 'issue' ? '⚠ ' : ''}
                  {flag.overridden ? '★ ' : ''}
                  {flag.flagKey}
                </span>
                <span className="mfd-flag-val">
                  {typeof flag.value === 'object'
                    ? '{…}'
                    : String(flag.value)}
                </span>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="mfd-inspector-pane">
        {selectedFlag ? (
          <FlagInspector
            flag={selectedFlag}
            fullMode={fullMode}
            dashboardUrl={dashboardUrl}
            buildFlagUrl={buildFlagUrl}
            onSetOverride={onSetOverride}
            onClearOverride={onClearOverride}
          />
        ) : (
          <div className="mfd-empty">Select a flag to inspect details.</div>
        )}
      </div>
    </div>
  );
}
