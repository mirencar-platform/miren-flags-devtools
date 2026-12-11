'use client';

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
import {
  loadStoredLocale,
  saveStoredLocale,
  TRANSLATIONS,
  type Locale,
} from './i18n.js';
import {
  loadStoredTheme,
  saveStoredTheme,
  type ThemeMode,
} from './theme.js';
import {
  clampTogglePosition,
  loadStoredTogglePosition,
  saveStoredTogglePosition,
  type TogglePosition,
} from './toggle-position.js';
import { ContextTab } from './components/ContextTab.js';
import { EventsCacheTab } from './components/EventsCacheTab.js';
import { FlagsTab } from './components/FlagsTab.js';
import {
  ActivityIcon,
  CloseIcon,
  FlagIcon,
  MoonIcon,
  SlidersIcon,
  SunIcon,
} from './components/Icons.js';
import { Tooltip } from './components/Tooltip.js';

export interface MirenFlagsDevtoolsProps {
  dashboardUrl?: string;
  projectId?: string;
  environmentId?: string;
  buildFlagUrl?: (flagKey: string) => string;
  ofrepUrl?: string;
  domain?: string;
  defaultOpen?: boolean;
  position?: 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right';
  defaultLocale?: Locale;
  defaultTheme?: ThemeMode;
}

type ActiveTab = 'flags' | 'context' | 'events';

export function MirenFlagsDevtools({
  dashboardUrl,
  projectId,
  environmentId,
  buildFlagUrl,
  ofrepUrl,
  domain,
  defaultOpen = false,
  position = 'bottom-right',
  defaultLocale = 'en',
  defaultTheme = 'dark',
}: MirenFlagsDevtoolsProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [shadowContainer, setShadowContainer] = useState<HTMLDivElement | null>(
    null,
  );
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [activeTab, setActiveTab] = useState<ActiveTab>('flags');
  const [drawerHeight, setDrawerHeight] = useState(380);
  const [locale, setLocale] = useState<Locale>(() =>
    loadStoredLocale(defaultLocale),
  );
  const [theme, setTheme] = useState<ThemeMode>(() =>
    loadStoredTheme(defaultTheme),
  );
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);
  const suppressToggleClickRef = useRef(false);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const [togglePos, setTogglePos] = useState<TogglePosition | null>(null);
  const [isDraggingToggle, setIsDraggingToggle] = useState(false);

  const t = TRANSLATIONS[locale];

  const handleSetLocale = (next: Locale) => {
    setLocale(next);
    saveStoredLocale(next);
  };

  const handleSetTheme = (next: ThemeMode) => {
    setTheme(next);
    saveStoredTheme(next);
  };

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

  // Load persisted floating toggle position on client mount (avoids SSR hydration mismatch)
  useEffect(() => {
    const stored = loadStoredTogglePosition();
    if (!stored) return;
    const rect = toggleBtnRef.current?.getBoundingClientRect();
    setTogglePos(
      clampTogglePosition(
        stored,
        rect?.width || 42,
        rect?.height || 42,
        window.innerWidth,
        window.innerHeight,
      ),
    );
  }, []);

  // Re-clamp floating toggle position when viewport resizes
  useEffect(() => {
    if (!togglePos) return;
    const onResize = () => {
      const rect = toggleBtnRef.current?.getBoundingClientRect();
      setTogglePos((prev) =>
        prev
          ? clampTogglePosition(
              prev,
              rect?.width || 42,
              rect?.height || 42,
              window.innerWidth,
              window.innerHeight,
            )
          : null,
      );
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [togglePos !== null]);

  // Clean up any active drag listeners on unmount
  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
    };
  }, []);

  const handleTogglePointerDown = (
    event: React.PointerEvent<HTMLButtonElement>,
  ) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    dragCleanupRef.current?.();
    const buttonEl = event.currentTarget;
    const rect = buttonEl.getBoundingClientRect();
    const startClientX = event.clientX;
    const startClientY = event.clientY;
    const startLeft = rect.left;
    const startTop = rect.top;
    const btnWidth = rect.width || 42;
    const btnHeight = rect.height || 42;
    let hasMoved = false;
    let latestPos: TogglePosition | null = null;

    const onPointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startClientX;
      const dy = moveEvent.clientY - startClientY;
      if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
      if (!hasMoved) {
        if (Math.hypot(dx, dy) < 5) return;
        hasMoved = true;
        suppressToggleClickRef.current = true;
        setIsDraggingToggle(true);
      }

      const nextPos = clampTogglePosition(
        { x: startLeft + dx, y: startTop + dy },
        btnWidth,
        btnHeight,
        window.innerWidth,
        window.innerHeight,
      );
      latestPos = nextPos;
      setTogglePos(nextPos);
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      dragCleanupRef.current = null;
    };

    const onPointerUp = () => {
      cleanup();
      setIsDraggingToggle(false);
      if (hasMoved && latestPos) {
        saveStoredTogglePosition(latestPos);
        window.setTimeout(() => {
          suppressToggleClickRef.current = false;
        }, 0);
      }
    };

    dragCleanupRef.current = cleanup;
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  };

  const handleToggleClick = () => {
    if (suppressToggleClickRef.current) {
      suppressToggleClickRef.current = false;
      return;
    }
    setIsOpen(true);
  };

  const handleResizeMouseDown = (event: React.MouseEvent) => {
    event.preventDefault();
    const startY = event.clientY;
    const startHeight = drawerHeight;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const delta = startY - moveEvent.clientY;
      const next = Math.min(
        Math.max(startHeight + delta, 220),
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
  const statusLabel =
    t.providerStatusLabel[snapshot.providerStatus] ?? snapshot.providerStatus;
  const statusTooltip =
    t.providerStatusTooltip[snapshot.providerStatus] ?? '';

  const ui = (
    <div
      className="mfd-root"
      data-theme={theme}
      data-locale={locale}
      data-testid="miren-devtools-root"
    >
      {!isOpen && (
        <button
          ref={toggleBtnRef}
          type="button"
          data-testid="miren-devtools-toggle"
          className={`mfd-toggle ${togglePos ? '' : `mfd-toggle--${position}`} ${isDraggingToggle ? 'mfd-toggle--dragging' : ''}`}
          style={
            togglePos
              ? {
                  left: `${togglePos.x}px`,
                  top: `${togglePos.y}px`,
                  right: 'auto',
                  bottom: 'auto',
                }
              : undefined
          }
          onPointerDown={handleTogglePointerDown}
          onClick={handleToggleClick}
          title={t.toggleTooltip}
          aria-label={t.brandName}
        >
          <FlagIcon size={18} />
          <span
            className={`mfd-dot mfd-toggle-dot mfd-dot--${snapshot.providerStatus}`}
          />
          {issueCount > 0 ? (
            <span className="mfd-toggle-badge mfd-toggle-badge--warn">
              !{issueCount}
            </span>
          ) : activeCount > 0 ? (
            <span className="mfd-toggle-badge">{activeCount}</span>
          ) : null}
          {overrideCount > 0 && (
            <span className="mfd-toggle-badge mfd-toggle-badge--override">
              {overrideCount}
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
            title={t.resizeTooltip}
          />
          <div className="mfd-header">
            <div className="mfd-header-left">
              <span className="mfd-brand">
                <FlagIcon size={15} />
                {t.brandName}
              </span>

              <Tooltip content={statusTooltip} placement="bottom">
                <span
                  className="mfd-status-chip"
                  data-testid="miren-provider-status"
                >
                  <span
                    className={`mfd-dot mfd-dot--${snapshot.providerStatus}`}
                  />
                  {statusLabel}
                </span>
              </Tooltip>

              <div className="mfd-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'flags'}
                  className={`mfd-tab ${activeTab === 'flags' ? 'mfd-tab--active' : ''}`}
                  onClick={() => setActiveTab('flags')}
                  data-testid="miren-tab-flags"
                >
                  <FlagIcon size={13} />
                  {t.tabFlags} ({allFlags.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'context'}
                  className={`mfd-tab ${activeTab === 'context' ? 'mfd-tab--active' : ''}`}
                  onClick={() => setActiveTab('context')}
                  data-testid="miren-tab-context"
                >
                  <SlidersIcon size={13} />
                  {t.tabContext}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'events'}
                  className={`mfd-tab ${activeTab === 'events' ? 'mfd-tab--active' : ''}`}
                  onClick={() => setActiveTab('events')}
                  data-testid="miren-tab-events"
                >
                  <ActivityIcon size={13} />
                  {t.tabEvents}
                </button>
              </div>
            </div>

            <div className="mfd-header-right">
              <Tooltip content={t.languageSwitchTooltip} placement="bottom">
                <div
                  className="mfd-segmented"
                  role="group"
                  aria-label="Language"
                  data-testid="miren-locale-switcher"
                >
                  <button
                    type="button"
                    className={`mfd-segmented-btn ${locale === 'en' ? 'mfd-segmented-btn--active' : ''}`}
                    onClick={() => handleSetLocale('en')}
                    data-testid="miren-locale-en"
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    className={`mfd-segmented-btn ${locale === 'vi' ? 'mfd-segmented-btn--active' : ''}`}
                    onClick={() => handleSetLocale('vi')}
                    data-testid="miren-locale-vi"
                  >
                    VI
                  </button>
                </div>
              </Tooltip>

              <Tooltip content={t.themeSwitchTooltip} placement="bottom">
                <div
                  className="mfd-segmented"
                  role="group"
                  aria-label="Theme"
                  data-testid="miren-theme-switcher"
                >
                  <button
                    type="button"
                    className={`mfd-segmented-btn ${theme === 'light' ? 'mfd-segmented-btn--active' : ''}`}
                    onClick={() => handleSetTheme('light')}
                    data-testid="miren-theme-light"
                    aria-label={t.themeLight}
                  >
                    <SunIcon size={12} />
                  </button>
                  <button
                    type="button"
                    className={`mfd-segmented-btn ${theme === 'dark' ? 'mfd-segmented-btn--active' : ''}`}
                    onClick={() => handleSetTheme('dark')}
                    data-testid="miren-theme-dark"
                    aria-label={t.themeDark}
                  >
                    <MoonIcon size={12} />
                  </button>
                </div>
              </Tooltip>

              <button
                type="button"
                className="mfd-btn mfd-btn--sm"
                onClick={() => setIsOpen(false)}
                title={t.closeTooltip}
                data-testid="miren-devtools-close"
              >
                <CloseIcon size={12} />
                {t.close}
              </button>
            </div>
          </div>

          <div className="mfd-body">
            {activeTab === 'flags' && (
              <FlagsTab
                flags={allFlags}
                fullMode={snapshot.fullMode}
                overrideCount={overrideCount}
                dashboardUrl={dashboardUrl}
                projectId={projectId}
                environmentId={environmentId}
                buildFlagUrl={buildFlagUrl}
                t={t}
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
                t={t}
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
                t={t}
                onForceRefetch={() => controller.forceRefetch()}
                onClearCache={() => controller.clearOfrepCache()}
                onSimulateFault={(fault) => controller.simulateFault(fault)}
                onClearTimeline={() => controller.clearTimeline()}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div ref={hostRef} data-miren-flags-devtools-host="">
      {shadowContainer ? createPortal(ui, shadowContainer) : null}
    </div>
  );
}
