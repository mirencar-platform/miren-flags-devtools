import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';
import {
  createMirenDevtoolsController,
  type FlagRecord,
} from '@mirencar/flags-devtools-core';
import { DEVTOOLS_STYLES } from './styles.js';
import { ContextTab } from './components/ContextTab.js';
import { EventsCacheTab } from './components/EventsCacheTab.js';
import { FlagsTab } from './components/FlagsTab.js';

export interface MirenFlagsDevtoolsProps {
  dashboardUrl?: string;
  buildFlagUrl?: (flagKey: string) => string;
  ofrepUrl?: string;
  domain?: string;
  defaultOpen?: boolean;
  position?: 'bottom-left' | 'bottom-right';
}

type ActiveTab = 'flags' | 'context' | 'events';

export function MirenFlagsDevtools({
  dashboardUrl,
  buildFlagUrl,
  ofrepUrl,
  domain,
  defaultOpen = false,
  position = 'bottom-right',
}: MirenFlagsDevtoolsProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [shadowContainer, setShadowContainer] = useState<HTMLDivElement | null>(
    null,
  );
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [activeTab, setActiveTab] = useState<ActiveTab>('flags');
  const [drawerHeight, setDrawerHeight] = useState(360);

  const controller = useMemo(
    () => createMirenDevtoolsController({ domain, ofrepUrl }),
    [domain, ofrepUrl],
  );

  useEffect(() => {
    controller.attach();
    return () => {
      controller.detach();
    };
  }, [controller]);

  const snapshot = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    controller.getSnapshot,
  );

  // Mount Shadow DOM host once
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const shadow = host.shadowRoot ?? host.attachShadow({ mode: 'open' });
    let styleEl = shadow.querySelector('style[data-mfd-styles]');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.setAttribute('data-mfd-styles', 'true');
      styleEl.textContent = DEVTOOLS_STYLES;
      shadow.appendChild(styleEl);
    }

    let mountNode = shadow.querySelector(
      'div[data-mfd-root]',
    ) as HTMLDivElement | null;
    if (!mountNode) {
      mountNode = document.createElement('div');
      mountNode.setAttribute('data-mfd-root', 'true');
      shadow.appendChild(mountNode);
    }

    setShadowContainer(mountNode);
  }, []);

  // Global keyboard shortcut: Cmd/Ctrl + Shift + F
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.shiftKey &&
        event.key.toLowerCase() === 'f'
      ) {
        event.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleResizeMouseDown = (event: React.MouseEvent) => {
    event.preventDefault();
    const startY = event.clientY;
    const startHeight = drawerHeight;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const delta = startY - moveEvent.clientY;
      const next = Math.min(
        Math.max(startHeight + delta, 200),
        Math.floor(window.innerHeight * 0.85),
      );
      setDrawerHeight(next);
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const allFlags: FlagRecord[] = Object.values(snapshot.flags);
  const activeCount = allFlags.filter((f) => f.status !== 'unused').length;
  const issueCount = allFlags.filter((f) => f.status === 'issue').length;
  const overrideCount = Object.keys(snapshot.overrides).length;

  const ui = (
    <>
      {!isOpen && (
        <button
          type="button"
          data-testid="miren-devtools-toggle"
          className={`mfd-toggle mfd-toggle--${position}`}
          onClick={() => setIsOpen(true)}
          title="Miren Flags DevTools (Cmd/Ctrl + Shift + F)"
        >
          <span className={`mfd-dot mfd-dot--${snapshot.providerStatus}`} />
          <span>Miren Flags</span>
          <span className="mfd-pill">{activeCount}</span>
          {issueCount > 0 && (
            <span className="mfd-pill mfd-pill--warn">!{issueCount}</span>
          )}
          {overrideCount > 0 && (
            <span className="mfd-pill mfd-pill--override">
              OVR {overrideCount}
            </span>
          )}
        </button>
      )}

      {isOpen && (
        <div
          data-testid="miren-devtools-drawer"
          className="mfd-drawer"
          style={{ height: `${drawerHeight}px` }}
        >
          <div
            className="mfd-resize-handle"
            onMouseDown={handleResizeMouseDown}
            title="Drag to resize"
          />
          <div className="mfd-header">
            <div className="mfd-header-left">
              <span className="mfd-brand">
                <span className={`mfd-dot mfd-dot--${snapshot.providerStatus}`} />
                Miren Flags DevTools
              </span>
              <div className="mfd-tabs">
                <button
                  type="button"
                  className={`mfd-tab ${activeTab === 'flags' ? 'mfd-tab--active' : ''}`}
                  onClick={() => setActiveTab('flags')}
                >
                  Flags ({allFlags.length})
                </button>
                <button
                  type="button"
                  className={`mfd-tab ${activeTab === 'context' ? 'mfd-tab--active' : ''}`}
                  onClick={() => setActiveTab('context')}
                >
                  Context
                </button>
                <button
                  type="button"
                  className={`mfd-tab ${activeTab === 'events' ? 'mfd-tab--active' : ''}`}
                  onClick={() => setActiveTab('events')}
                >
                  Events &amp; Cache
                </button>
              </div>
            </div>
            <button
              type="button"
              className="mfd-btn mfd-btn--sm"
              onClick={() => setIsOpen(false)}
              title="Close (Cmd/Ctrl + Shift + F)"
            >
              Close
            </button>
          </div>

          <div className="mfd-body">
            {activeTab === 'flags' && (
              <FlagsTab
                flags={allFlags}
                fullMode={snapshot.fullMode}
                overrideCount={overrideCount}
                dashboardUrl={dashboardUrl}
                buildFlagUrl={buildFlagUrl}
                onSetOverride={(flagKey, valueType, value) =>
                  controller.setOverride(flagKey, valueType, value)
                }
                onClearOverride={(flagKey) => controller.clearOverride(flagKey)}
                onClearAllOverrides={() => controller.clearAllOverrides()}
              />
            )}
            {activeTab === 'context' && (
              <ContextTab
                context={snapshot.context}
                contextVersion={snapshot.contextVersion}
                presets={snapshot.presets}
                onApplyContext={(ctx) => controller.applyContext(ctx)}
                onSavePreset={(name, ctx) => controller.savePreset(name, ctx)}
                onDeletePreset={(id) => controller.deletePreset(id)}
              />
            )}
            {activeTab === 'events' && (
              <EventsCacheTab
                timeline={snapshot.timeline}
                cache={snapshot.cache}
                context={snapshot.context}
                ofrepUrl={snapshot.ofrepUrl ?? ofrepUrl}
                fullMode={snapshot.fullMode}
                simulatedFault={snapshot.simulatedFault}
                onForceRefetch={() => controller.forceRefetch()}
                onClearCache={() => controller.clearOfrepCache()}
                onSimulateFault={(fault) => controller.simulateFault(fault)}
                onClearTimeline={() => controller.clearTimeline()}
              />
            )}
          </div>
        </div>
      )}
    </>
  );

  return (
    <div ref={hostRef} data-miren-flags-devtools-host="">
      {shadowContainer ? createPortal(ui, shadowContainer) : null}
    </div>
  );
}
