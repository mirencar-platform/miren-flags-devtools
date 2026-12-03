import { useEffect, useState } from 'react';
import {
  buildEvaluationContext,
  splitEvaluationContext,
  type ContextPreset,
  type EvaluationContext,
  type StandardContext,
} from '@mirencar/flags-devtools-core';

export interface ContextTabProps {
  context: EvaluationContext;
  contextVersion: number;
  presets: ContextPreset[];
  onApplyContext: (context: EvaluationContext) => Promise<void>;
  onSavePreset: (name: string, context: EvaluationContext) => void;
  onDeletePreset: (id: string) => void;
}

export function ContextTab({
  context,
  contextVersion,
  presets,
  onApplyContext,
  onSavePreset,
  onDeletePreset,
}: ContextTabProps) {
  const initial = splitEvaluationContext(context);
  const [standard, setStandard] = useState<StandardContext>(initial.standard);
  const [extraJson, setExtraJson] = useState<string>(() =>
    Object.keys(initial.extra).length > 0
      ? JSON.stringify(initial.extra, null, 2)
      : '{}',
  );
  const [isDirty, setIsDirty] = useState(false);
  const [externalChanged, setExternalChanged] = useState(false);
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [presetName, setPresetName] = useState('');
  const [applying, setApplying] = useState(false);

  const syncFromContext = (nextCtx: EvaluationContext) => {
    const split = splitEvaluationContext(nextCtx);
    setStandard(split.standard);
    setExtraJson(
      Object.keys(split.extra).length > 0
        ? JSON.stringify(split.extra, null, 2)
        : '{}',
    );
    setIsDirty(false);
    setExternalChanged(false);
    setJsonError(null);
  };

  useEffect(() => {
    if (isDirty) {
      setExternalChanged(true);
    } else {
      syncFromContext(context);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contextVersion]);

  const updateField = (field: keyof StandardContext, value: string) => {
    setStandard((prev) => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };

  const parseCombinedContext = (): EvaluationContext | null => {
    setJsonError(null);
    const trimmed = extraJson.trim();
    let parsedExtra: Record<string, unknown> = {};
    if (trimmed) {
      try {
        const parsed = JSON.parse(trimmed) as unknown;
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          setJsonError('Extra attributes must be a JSON object');
          return null;
        }
        parsedExtra = parsed as Record<string, unknown>;
      } catch (err) {
        setJsonError(err instanceof Error ? err.message : 'Invalid JSON');
        return null;
      }
    }
    return buildEvaluationContext(standard, parsedExtra);
  };

  const handleApply = async () => {
    const combined = parseCombinedContext();
    if (!combined) return;
    setApplying(true);
    try {
      await onApplyContext(combined);
      setIsDirty(false);
      setExternalChanged(false);
    } finally {
      setApplying(false);
    }
  };

  const handleSavePreset = () => {
    const name = presetName.trim();
    if (!name) return;
    const combined = parseCombinedContext();
    if (!combined) return;
    onSavePreset(name, combined);
    setPresetName('');
  };

  return (
    <div className="mfd-split">
      <div className="mfd-inspector-pane" style={{ width: '62%' }}>
        {externalChanged && (
          <div className="mfd-banner" data-testid="miren-context-sync-banner">
            <span>Context updated by app while you have unsaved edits.</span>
            <button
              type="button"
              className="mfd-btn mfd-btn--sm"
              onClick={() => syncFromContext(context)}
              data-testid="miren-context-sync-btn"
            >
              Sync
            </button>
          </div>
        )}

        <div className="mfd-section-title" style={{ marginTop: 0 }}>
          Standard Context (Miren Flags)
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '8px',
          }}
        >
          <label>
            <div className="mfd-kv-label">targetingKey</div>
            <input
              className="mfd-input"
              value={standard.targetingKey ?? ''}
              onChange={(e) => updateField('targetingKey', e.target.value)}
              placeholder="user-123"
              data-testid="miren-ctx-targetingKey"
            />
          </label>
          <label>
            <div className="mfd-kv-label">platform</div>
            <select
              className="mfd-select"
              value={standard.platform ?? ''}
              onChange={(e) => updateField('platform', e.target.value)}
              data-testid="miren-ctx-platform"
            >
              <option value="">(omit)</option>
              <option value="web">web</option>
              <option value="backend">backend</option>
              <option value="android">android</option>
              <option value="ios">ios</option>
            </select>
          </label>
          <label>
            <div className="mfd-kv-label">appVersion (SemVer)</div>
            <input
              className="mfd-input"
              value={standard.appVersion ?? ''}
              onChange={(e) => updateField('appVersion', e.target.value)}
              placeholder="1.4.0"
              data-testid="miren-ctx-appVersion"
            />
          </label>
          <label>
            <div className="mfd-kv-label">osVersion</div>
            <input
              className="mfd-input"
              value={standard.osVersion ?? ''}
              onChange={(e) => updateField('osVersion', e.target.value)}
              placeholder="macOS 15"
              data-testid="miren-ctx-osVersion"
            />
          </label>
          <label>
            <div className="mfd-kv-label">deviceId</div>
            <input
              className="mfd-input"
              value={standard.deviceId ?? ''}
              onChange={(e) => updateField('deviceId', e.target.value)}
              placeholder="dev-device-01"
              data-testid="miren-ctx-deviceId"
            />
          </label>
          <label>
            <div className="mfd-kv-label">locale</div>
            <input
              className="mfd-input"
              value={standard.locale ?? ''}
              onChange={(e) => updateField('locale', e.target.value)}
              placeholder="vi-VN"
              data-testid="miren-ctx-locale"
            />
          </label>
        </div>

        <div className="mfd-section-title">Extra JSON Attributes</div>
        <textarea
          className="mfd-textarea"
          rows={4}
          value={extraJson}
          onChange={(e) => {
            setExtraJson(e.target.value);
            setIsDirty(true);
          }}
          data-testid="miren-ctx-extra"
        />
        {jsonError && (
          <div style={{ color: '#fca5a5', fontSize: '11px', marginTop: '4px' }}>
            {jsonError}
          </div>
        )}

        <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
          <button
            type="button"
            className="mfd-btn mfd-btn--primary"
            disabled={applying}
            onClick={handleApply}
            data-testid="miren-ctx-apply"
          >
            {applying ? 'Applying...' : 'Apply Context'}
          </button>
          <button
            type="button"
            className="mfd-btn"
            onClick={() => syncFromContext(context)}
          >
            Revert Draft
          </button>
        </div>
      </div>

      <div
        className="mfd-list-pane"
        style={{
          width: '38%',
          borderRight: 'none',
          borderLeft: '1px solid var(--border)',
        }}
      >
        <div className="mfd-toolbar">
          <div className="mfd-section-title" style={{ margin: 0 }}>
            Context Presets ({presets.length})
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <input
              className="mfd-input"
              placeholder="Preset name (e.g. QA VIP)"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              data-testid="miren-preset-name"
            />
            <button
              type="button"
              className="mfd-btn mfd-btn--primary"
              onClick={handleSavePreset}
              data-testid="miren-preset-save"
            >
              Save
            </button>
          </div>
        </div>

        <div className="mfd-list">
          {presets.length === 0 ? (
            <div className="mfd-empty">No saved Context Presets yet.</div>
          ) : (
            presets.map((preset) => (
              <div
                key={preset.id}
                className="mfd-flag-row"
                style={{ cursor: 'default' }}
              >
                <button
                  type="button"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    textAlign: 'left',
                    cursor: 'pointer',
                    flex: 1,
                    padding: 0,
                  }}
                  onClick={async () => {
                    syncFromContext(preset.context);
                    await onApplyContext(preset.context);
                  }}
                  data-testid={`miren-preset-load-${preset.name}`}
                >
                  <div className="mfd-flag-key">{preset.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                    {String(preset.context.targetingKey ?? 'no targetingKey')}
                  </div>
                </button>
                <button
                  type="button"
                  className="mfd-btn mfd-btn--sm mfd-btn--danger"
                  onClick={() => onDeletePreset(preset.id)}
                  data-testid={`miren-preset-delete-${preset.name}`}
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
