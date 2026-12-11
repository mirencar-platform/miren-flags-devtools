export type Locale = 'en' | 'vi';

export const LOCALE_STORAGE_KEY = 'miren-flags-devtools:locale';

export interface Translations {
  // Header & Shell
  brandName: string;
  toggleTooltip: string;
  resizeTooltip: string;
  close: string;
  closeTooltip: string;
  themeLight: string;
  themeDark: string;
  themeSwitchTooltip: string;
  languageSwitchTooltip: string;
  providerStatusLabel: Record<string, string>;
  providerStatusTooltip: Record<string, string>;

  // Tabs
  tabFlags: string;
  tabContext: string;
  tabEvents: string;

  // Flags Tab
  searchFlagsPlaceholder: string;
  filterAll: string;
  filterActive: string;
  filterIssues: string;
  filterUnused: string;
  filterOverridden: string;
  filterTooltips: {
    all: string;
    active: string;
    issues: string;
    unused: string;
    overridden: string;
  };
  resetAllOverrides: string;
  noMatchingFlags: string;
  selectFlagPrompt: string;
  overriddenBadge: string;

  // Flag Inspector
  openInDashboard: string;
  errorPrefix: string;
  currentValue: string;
  variant: string;
  variantTooltip: string;
  reason: string;
  reasonTooltip: string;
  defaultValue: string;
  defaultValueTooltip: string;
  evaluations: string;
  evaluationsTooltip: string;
  localOverride: string;
  localOverrideTooltip: string;
  zeroConfigOverrideHint: string;
  applyOverride: string;
  resetOverride: string;
  invalidNumber: string;
  invalidJson: string;
  evaluationHistory: string;
  evaluationHistoryTooltip: string;
  notYetEvaluated: string;
  booleanEnabled: string;
  booleanDisabled: string;

  // Context Tab
  contextSyncBanner: string;
  sync: string;
  standardContextTitle: string;
  standardContextTooltip: string;
  omitOption: string;
  fieldTooltips: {
    targetingKey: string;
    platform: string;
    appVersion: string;
    osVersion: string;
    deviceId: string;
    locale: string;
  };
  extraJsonTitle: string;
  extraJsonTooltip: string;
  extraJsonObjectError: string;
  applyContext: string;
  applying: string;
  revertDraft: string;
  contextPresetsTitle: string;
  contextPresetsTooltip: string;
  presetNamePlaceholder: string;
  save: string;
  noPresetsYet: string;
  noTargetingKey: string;
  deletePresetTooltip: string;

  // Events & Cache Tab
  timelineTitle: string;
  timelineTooltip: string;
  clear: string;
  noEventsYet: string;
  changedFlags: string;
  ofrepCacheTitle: string;
  ofrepCacheTooltip: string;
  etag: string;
  etagTooltip: string;
  writtenAt: string;
  cachedFlags: string;
  partitions: string;
  noCacheFound: string;
  quickActionsTitle: string;
  forceRefetch: string;
  forceRefetchTooltip: string;
  requiresFullMode: string;
  clearOfrepCache: string;
  clearOfrepCacheTooltip: string;
  copyContextJson: string;
  copyCurl: string;
  copyCurlTooltip: string;
  copiedPrefix: string;
  copyFailedPrefix: string;
  faultSimulationTitle: string;
  faultSimulationTooltip: string;
  faultSimulationZeroConfigHint: string;
  simulateStale: string;
  simulateStaleTooltip: string;
  simulateError: string;
  simulateErrorTooltip: string;
  restoreNormal: string;
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  en: {
    brandName: 'Miren Flags DevTools',
    toggleTooltip: 'Toggle Miren Flags DevTools (Cmd/Ctrl + Shift + F) — Drag to move',
    resizeTooltip: 'Drag to resize drawer height',
    close: 'Close',
    closeTooltip: 'Close DevTools (Cmd/Ctrl + Shift + F)',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSwitchTooltip: 'Switch between Light and Dark theme',
    languageSwitchTooltip: 'Switch language (English / Tiếng Việt)',
    providerStatusLabel: {
      synced: 'Synced',
      stale: 'Stale',
      reconciling: 'Reconciling',
      error: 'Error',
      unknown: 'Unknown',
    },
    providerStatusTooltip: {
      synced: 'Provider is ready and synced with the flag server.',
      stale: 'Provider is serving stale cached values due to network or server issues.',
      reconciling: 'Provider is re-evaluating flags after a Context change.',
      error: 'Provider encountered an error. Check Events & Cache for diagnostics.',
      unknown: 'Provider status has not been reported yet.',
    },

    tabFlags: 'Flags',
    tabContext: 'Context',
    tabEvents: 'Events & Cache',

    searchFlagsPlaceholder: 'Search by flag key...',
    filterAll: 'All',
    filterActive: 'Active',
    filterIssues: 'Issues',
    filterUnused: 'Unused',
    filterOverridden: 'Overridden',
    filterTooltips: {
      all: 'Show all known flags (evaluated and cached).',
      active: 'Flags evaluated normally in this session.',
      issues: 'Flags that returned an error or fallback during evaluation.',
      unused: 'Flags present in OFREP Cache but not yet evaluated by the app.',
      overridden: 'Flags currently using a Local Override value.',
    },
    resetAllOverrides: 'Reset All Overrides',
    noMatchingFlags: 'No matching flags found.',
    selectFlagPrompt: 'Select a flag from the list to inspect its details and overrides.',
    overriddenBadge: 'OVERRIDDEN',

    openInDashboard: 'Open in Miren Dashboard',
    errorPrefix: 'Error',
    currentValue: 'Current Value',
    variant: 'Variant',
    variantTooltip: 'The named variant returned by the flag rule (e.g. "on", "v2").',
    reason: 'Reason',
    reasonTooltip: 'Why this value was returned (e.g. TARGETING_MATCH, STATIC, DEFAULT, ERROR).',
    defaultValue: 'Default Value',
    defaultValueTooltip: 'Fallback value passed by the app in case of evaluation failure.',
    evaluations: 'Evaluations',
    evaluationsTooltip: 'Total number of times this flag was evaluated in this session.',
    localOverride: 'Local Override',
    localOverrideTooltip: 'Temporarily override this flag value locally in your browser without changing the server.',
    zeroConfigOverrideHint:
      'Wrap your provider with withMirenDevtools(provider) to enable Local Overrides, Fault Simulation, and Force Refetch.',
    applyOverride: 'Apply Override',
    resetOverride: 'Reset',
    invalidNumber: 'Invalid number',
    invalidJson: 'Invalid JSON',
    evaluationHistory: 'Evaluation History',
    evaluationHistoryTooltip: 'Recent evaluations of this flag with their resolved value, reason, and timestamp.',
    notYetEvaluated: 'Not yet evaluated in this session.',
    booleanEnabled: 'true (Enabled)',
    booleanDisabled: 'false (Disabled)',

    contextSyncBanner: 'Context was updated by the app while you have unsaved edits.',
    sync: 'Sync',
    standardContextTitle: 'Standard Context (Miren Flags)',
    standardContextTooltip: 'Standard attributes used by Miren Flags targeting rules to evaluate flags for the current user/device.',
    omitOption: '(omit)',
    fieldTooltips: {
      targetingKey: 'Unique identifier for bucketing & percentage rollouts (e.g. userId, orgId).',
      platform: 'Client platform used for platform-specific targeting rules.',
      appVersion: 'Application version in SemVer format (e.g. 1.4.0) for version gating.',
      osVersion: 'Operating system version (e.g. macOS 15, iOS 18).',
      deviceId: 'Unique device identifier for QA or canary testing.',
      locale: 'User locale (e.g. vi-VN, en-US) for region/language targeting.',
    },
    extraJsonTitle: 'Extra JSON Attributes',
    extraJsonTooltip: 'Custom key-value attributes (e.g. plan, role, betaOptIn) sent alongside Standard Context.',
    extraJsonObjectError: 'Extra attributes must be a valid JSON object.',
    applyContext: 'Apply Context',
    applying: 'Applying...',
    revertDraft: 'Revert Draft',
    contextPresetsTitle: 'Context Presets',
    contextPresetsTooltip: 'Save and quickly switch between common test personas (e.g. QA VIP, Free User).',
    presetNamePlaceholder: 'Preset name (e.g. QA VIP)',
    save: 'Save',
    noPresetsYet: 'No saved Context Presets yet. Fill in the form and save one for quick switching.',
    noTargetingKey: 'no targetingKey',
    deletePresetTooltip: 'Delete preset',

    timelineTitle: 'ProviderEvents Timeline',
    timelineTooltip: 'Chronological log of OpenFeature Provider lifecycle events (Ready, Stale, Error, ConfigurationChanged).',
    clear: 'Clear',
    noEventsYet: 'No provider events recorded yet.',
    changedFlags: 'Changed',
    ofrepCacheTitle: 'OFREP Cache Snapshot',
    ofrepCacheTooltip: 'Inspect the OFREP flag payload cached in localStorage by the provider.',
    etag: 'ETag',
    etagTooltip: 'HTTP ETag returned by the OFREP server to avoid re-downloading unchanged flags.',
    writtenAt: 'Written At',
    cachedFlags: 'Cached Flags',
    partitions: 'Partitions',
    noCacheFound: 'No OFREP cache entry found in localStorage.',
    quickActionsTitle: 'Quick Actions',
    forceRefetch: 'Force Refetch',
    forceRefetchTooltip: 'Trigger an immediate OFREP fetch from the server bypassing cache.',
    requiresFullMode: 'Requires withMirenDevtools(provider)',
    clearOfrepCache: 'Clear OFREP Cache',
    clearOfrepCacheTooltip: 'Remove cached OFREP flag entries from localStorage.',
    copyContextJson: 'Copy Context JSON',
    copyCurl: 'Copy cURL',
    copyCurlTooltip: 'Copy a redacted cURL command to reproduce the OFREP request in your terminal.',
    copiedPrefix: 'Copied',
    copyFailedPrefix: 'Failed to copy',
    faultSimulationTitle: 'Fault Simulation (Full Mode)',
    faultSimulationTooltip: 'Simulate provider Stale or Error states to test how your UI handles flag service degradation.',
    faultSimulationZeroConfigHint:
      'Wrap your provider with withMirenDevtools(provider) to simulate Stale / Error states.',
    simulateStale: 'Simulate Stale',
    simulateStaleTooltip: 'Force provider into STALE state (serving cached values).',
    simulateError: 'Simulate Error',
    simulateErrorTooltip: 'Force provider into ERROR state (falling back to default values).',
    restoreNormal: 'Restore Normal',
  },

  vi: {
    brandName: 'Miren Flags DevTools',
    toggleTooltip: 'Mở/Đóng Miren Flags DevTools (Cmd/Ctrl + Shift + F) — Kéo để di chuyển',
    resizeTooltip: 'Kéo để thay đổi chiều cao khung DevTools',
    close: 'Đóng',
    closeTooltip: 'Đóng DevTools (Cmd/Ctrl + Shift + F)',
    themeLight: 'Sáng',
    themeDark: 'Tối',
    themeSwitchTooltip: 'Chuyển đổi giao diện Sáng / Tối',
    languageSwitchTooltip: 'Chuyển đổi ngôn ngữ (Tiếng Việt / English)',
    providerStatusLabel: {
      synced: 'Đã đồng bộ',
      stale: 'Stale',
      reconciling: 'Đang cập nhật',
      error: 'Error',
      unknown: 'Chưa xác định',
    },
    providerStatusTooltip: {
      synced: 'Provider đã sẵn sàng và đồng bộ với server.',
      stale: 'Provider đang dùng dữ liệu Cache cũ (Stale) do lỗi mạng hoặc server.',
      reconciling: 'Provider đang đánh giá lại các flag sau khi Context thay đổi.',
      error: 'Provider gặp lỗi. Xem tab Events & Cache để kiểm tra chi tiết.',
      unknown: 'Chưa nhận được trạng thái từ Provider.',
    },

    tabFlags: 'Flags',
    tabContext: 'Context',
    tabEvents: 'Events & Cache',

    searchFlagsPlaceholder: 'Tìm kiếm theo flag key...',
    filterAll: 'Tất cả',
    filterActive: 'Active',
    filterIssues: 'Lỗi',
    filterUnused: 'Chưa dùng',
    filterOverridden: 'Overridden',
    filterTooltips: {
      all: 'Hiển thị tất cả các flag (đã evaluate và trong Cache).',
      active: 'Các flag đang được app evaluate bình thường trong phiên này.',
      issues: 'Các flag gặp lỗi hoặc phải dùng Default Value khi evaluate.',
      unused: 'Các flag có trong OFREP Cache nhưng app chưa gọi evaluate.',
      overridden: 'Các flag đang được ghi đè cục bộ (Local Override).',
    },
    resetAllOverrides: 'Xóa toàn bộ Override',
    noMatchingFlags: 'Không tìm thấy flag nào khớp.',
    selectFlagPrompt: 'Chọn một flag ở danh sách bên trái để xem chi tiết và Local Override.',
    overriddenBadge: 'OVERRIDDEN',

    openInDashboard: 'Mở trên Miren Dashboard',
    errorPrefix: 'Lỗi',
    currentValue: 'Giá trị hiện tại',
    variant: 'Variant',
    variantTooltip: 'Tên biến thể (variant) được trả về từ rule của flag (ví dụ: "on", "v2").',
    reason: 'Reason',
    reasonTooltip: 'Lý do trả về giá trị này (ví dụ: TARGETING_MATCH, STATIC, DEFAULT, ERROR).',
    defaultValue: 'Default Value',
    defaultValueTooltip: 'Giá trị dự phòng (fallback) do app truyền vào nếu evaluate thất bại.',
    evaluations: 'Số lần Evaluate',
    evaluationsTooltip: 'Tổng số lần app đã gọi evaluate flag này trong phiên hiện tại.',
    localOverride: 'Local Override',
    localOverrideTooltip: 'Ghi đè tạm thời giá trị flag ngay trên trình duyệt để test mà không ảnh hưởng server.',
    zeroConfigOverrideHint:
      'Bọc provider bằng withMirenDevtools(provider) để bật Local Override, Fault Simulation và Force Refetch.',
    applyOverride: 'Áp dụng Override',
    resetOverride: 'Khôi phục',
    invalidNumber: 'Số không hợp lệ',
    invalidJson: 'JSON không hợp lệ',
    evaluationHistory: 'Lịch sử Evaluation',
    evaluationHistoryTooltip: 'Các lần evaluate gần nhất của flag này kèm giá trị, reason và thời điểm.',
    notYetEvaluated: 'Chưa được evaluate trong phiên này.',
    booleanEnabled: 'true (Bật)',
    booleanDisabled: 'false (Tắt)',

    contextSyncBanner: 'App vừa cập nhật Context trong khi bạn đang có thay đổi chưa lưu.',
    sync: 'Đồng bộ',
    standardContextTitle: 'Standard Context (Miren Flags)',
    standardContextTooltip: 'Các thuộc tính chuẩn dùng cho targeting rules của Miren Flags theo người dùng/thiết bị.',
    omitOption: '(bỏ qua)',
    fieldTooltips: {
      targetingKey: 'Định danh duy nhất để chia nhóm & percentage rollout (ví dụ: userId, orgId).',
      platform: 'Nền tảng client để lọc rule theo platform.',
      appVersion: 'Phiên bản ứng dụng dạng SemVer (ví dụ: 1.4.0) để kiểm tra điều kiện version.',
      osVersion: 'Phiên bản hệ điều hành (ví dụ: macOS 15, iOS 18).',
      deviceId: 'Mã thiết bị duy nhất dùng cho QA hoặc test canary.',
      locale: 'Ngôn ngữ/khu vực của user (ví dụ: vi-VN, en-US).',
    },
    extraJsonTitle: 'Extra JSON Attributes',
    extraJsonTooltip: 'Các thuộc tính tùy chỉnh dạng JSON (ví dụ: plan, role, betaOptIn) gửi kèm Standard Context.',
    extraJsonObjectError: 'Extra attributes phải là một JSON object hợp lệ.',
    applyContext: 'Áp dụng Context',
    applying: 'Đang áp dụng...',
    revertDraft: 'Hoàn tác',
    contextPresetsTitle: 'Context Presets',
    contextPresetsTooltip: 'Lưu và chuyển nhanh giữa các bộ Context mẫu khi test (ví dụ: QA VIP, Free User).',
    presetNamePlaceholder: 'Tên Preset (vd: QA VIP)',
    save: 'Lưu',
    noPresetsYet: 'Chưa có Context Preset nào. Điền thông tin bên trái rồi lưu để dùng lại nhanh.',
    noTargetingKey: 'chưa có targetingKey',
    deletePresetTooltip: 'Xóa preset',

    timelineTitle: 'ProviderEvents Timeline',
    timelineTooltip: 'Nhật ký theo thời gian các sự kiện vòng đời của OpenFeature Provider (Ready, Stale, Error, ConfigurationChanged).',
    clear: 'Xóa log',
    noEventsYet: 'Chưa có sự kiện nào từ Provider.',
    changedFlags: 'Thay đổi',
    ofrepCacheTitle: 'OFREP Cache Snapshot',
    ofrepCacheTooltip: 'Xem dữ liệu flag OFREP đang được Provider lưu trong localStorage.',
    etag: 'ETag',
    etagTooltip: 'Mã HTTP ETag từ OFREP server giúp tránh tải lại dữ liệu khi flag không đổi.',
    writtenAt: 'Cập nhật lúc',
    cachedFlags: 'Số flag trong Cache',
    partitions: 'Partitions',
    noCacheFound: 'Không tìm thấy dữ liệu OFREP Cache trong localStorage.',
    quickActionsTitle: 'Thao tác nhanh',
    forceRefetch: 'Force Refetch',
    forceRefetchTooltip: 'Gọi fetch lại toàn bộ flag từ OFREP server ngay lập tức, bỏ qua cache.',
    requiresFullMode: 'Cần dùng withMirenDevtools(provider)',
    clearOfrepCache: 'Xóa OFREP Cache',
    clearOfrepCacheTooltip: 'Xóa toàn bộ dữ liệu OFREP Cache đang lưu trong localStorage.',
    copyContextJson: 'Copy Context JSON',
    copyCurl: 'Copy cURL',
    copyCurlTooltip: 'Sao chép lệnh cURL (đã ẩn secret) để test request OFREP trực tiếp trên terminal.',
    copiedPrefix: 'Đã sao chép',
    copyFailedPrefix: 'Không thể sao chép',
    faultSimulationTitle: 'Fault Simulation (Full Mode)',
    faultSimulationTooltip: 'Giả lập trạng thái Stale hoặc Error của Provider để kiểm tra giao diện khi dịch vụ flag gặp sự cố.',
    faultSimulationZeroConfigHint:
      'Bọc provider bằng withMirenDevtools(provider) để giả lập trạng thái Stale / Error.',
    simulateStale: 'Giả lập Stale',
    simulateStaleTooltip: 'Ép Provider sang trạng thái STALE (dùng dữ liệu cache cũ).',
    simulateError: 'Giả lập Error',
    simulateErrorTooltip: 'Ép Provider sang trạng thái ERROR (fallback về Default Value).',
    restoreNormal: 'Khôi phục bình thường',
  },
};

export function loadStoredLocale(fallback: Locale = 'en'): Locale {
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored === 'en' || stored === 'vi') return stored;
  } catch {
    // ignore storage errors
  }
  return fallback;
}

export function saveStoredLocale(locale: Locale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // ignore storage errors
  }
}
