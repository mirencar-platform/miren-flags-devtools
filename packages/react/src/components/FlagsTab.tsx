import { useMemo, useState } from 'react';
import type {
  FlagRecord,
  FlagValue,
  FlagValueType,
} from '@mirencar/flags-devtools-core';
import type { Translations } from '../i18n.js';
import { FlagInspector } from './FlagInspector.js';
import {
  AlertTriangleIcon,
  SearchIcon,
  SparklesIcon,
  TrashIcon,
} from './Icons.js';
import { Tooltip } from './Tooltip.js';

export type FlagFilter = 'all' | 'active' | 'issues' | 'unused' | 'overridden';

export interface FlagsTabProps {
  flags: FlagRecord[];
  fullMode: boolean;
  overrideCount: number;
  dashboardUrl?: string;
  projectId?: string;
  environmentId?: string;
  buildFlagUrl?: (flagKey: string) => string;
  t: Translations;
  onSetOverride: (flagKey: string, valueType: FlagValueType, value: FlagValue) => void;
  onClearOverride: (flagKey: string) => void;
  onClearAllOverrides: () => void;
}

export function FlagsTab({
  flags,
  fullMode,
  overrideCount,
  dashboardUrl,
  projectId,
  environmentId,
  buildFlagUrl,
  t,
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

  const filterItems: ReadonlyArray<{
    key: FlagFilter;
    label: string;
    count: number;
    tooltip: string;
  }> = [
    { key: 'all', label: t.filterAll, count: counts.all, tooltip: t.filterTooltips.all },
    { key: 'active', label: t.filterActive, count: counts.active, tooltip: t.filterTooltips.active },
    { key: 'issues', label: t.filterIssues, count: counts.issues, tooltip: t.filterTooltips.issues },
    { key: 'unused', label: t.filterUnused, count: counts.unused, tooltip: t.filterTooltips.unused },
    { key: 'overridden', label: t.filterOverridden, count: counts.overridden, tooltip: t.filterTooltips.overridden },
  ];

  return (
    <div className="mfd-split">
      <div className="mfd-list-pane">
        <div className="mfd-toolbar">
          <div className="mfd-search-wrap">
            <span className="mfd-search-icon">
              <SearchIcon size={13} />
            </span>
            <input
              className="mfd-input mfd-input--search"
              placeholder={t.searchFlagsPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="miren-flags-search"
            />
          </div>

          <div className="mfd-filter-row">
            {filterItems.map((item) => (
              <Tooltip key={item.key} content={item.tooltip} placement="bottom">
                <button
                  type="button"
                  data-testid={`miren-filter-${item.key}`}
                  className={`mfd-filter-chip ${filter === item.key ? 'mfd-filter-chip--active' : ''}`}
                  onClick={() => setFilter(item.key)}
                >
                  {item.label} ({item.count})
                </button>
              </Tooltip>
            ))}
          </div>

          {fullMode && overrideCount > 0 && (
            <button
              type="button"
              className="mfd-btn mfd-btn--sm mfd-btn--danger"
              onClick={onClearAllOverrides}
              data-testid="miren-reset-all-overrides"
            >
              <TrashIcon size={12} />
              {t.resetAllOverrides} ({overrideCount})
            </button>
          )}
        </div>

        <div className="mfd-list">
          {filtered.length === 0 ? (
            <div className="mfd-empty">{t.noMatchingFlags}</div>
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
                  {flag.status === 'issue' && (
                    <span style={{ color: 'var(--red)', display: 'inline-flex' }}>
                      <AlertTriangleIcon size={13} />
                    </span>
                  )}
                  {flag.overridden && (
                    <span style={{ color: 'var(--purple)', display: 'inline-flex' }}>
                      <SparklesIcon size={13} />
                    </span>
                  )}
                  <span>{flag.flagKey}</span>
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
            projectId={projectId}
            environmentId={environmentId}
            buildFlagUrl={buildFlagUrl}
            t={t}
            onSetOverride={onSetOverride}
            onClearOverride={onClearOverride}
          />
        ) : (
          <div className="mfd-empty">{t.selectFlagPrompt}</div>
        )}
      </div>
    </div>
  );
}
