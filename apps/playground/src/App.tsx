import { useEffect, useState } from "react";
import {
  OpenFeature,
  ProviderEvents,
  type EvaluationDetails,
  type FlagValue,
  type FlagValueType,
  type JsonValue,
} from "@openfeature/web-sdk";
import { OFREPWebProvider } from "@openfeature/ofrep-web-provider";
import {
  MirenFlagsDevtools,
  readOfrepCacheSnapshot,
  withMirenDevtools,
  type Locale,
  type ThemeMode,
} from "@mirencar/flags-devtools";

const CONNECTION_STORAGE_KEY = "miren-flags-playground:connection";
const PROBES_STORAGE_KEY = "miren-flags-playground:probes";
const PLAYGROUND_LOCALE_KEY = "miren-flags-playground:locale";
const PLAYGROUND_THEME_KEY = "miren-flags-playground:theme";

interface ConnectionSettings {
  ofrepUrl: string;
  clientKey: string;
  dashboardUrl: string;
  projectId: string;
  environmentId: string;
}

interface FlagProbe {
  key: string;
  valueType: FlagValueType;
  defaultValue: string;
}

const COPY: Record<
  Locale,
  {
    title: string;
    statusPrefix: string;
    shortcutHint: string;
    idleMessage: string;
    missingCredentials: string;
    connectingTo: (url: string) => string;
    connectedTo: (url: string) => string;
    connectionFailed: string;
    sectionConnection: string;
    ofrepBaseUrl: string;
    clientKey: string;
    dashboardUrl: string;
    projectId: string;
    environmentId: string;
    connectBtn: string;
    evaluateAllBtn: (count: number) => string;
    sectionProbes: string;
    flagKeyPlaceholder: string;
    fallbackPlaceholder: string;
    addProbeBtn: string;
    emptyProbes: string;
    light: string;
    dark: string;
  }
> = {
  en: {
    title: "Miren Flags DevTools — Live Playground",
    statusPrefix: "Status",
    shortcutHint: "to toggle DevTools.",
    idleMessage: "Enter your Miren Flags OFREP URL and Client Key to connect.",
    missingCredentials:
      "Missing OFREP Base URL or Client Key. Enter both to connect to Miren Flags.",
    connectingTo: (url) => `Connecting to ${url}...`,
    connectedTo: (url) => `Connected to ${url}`,
    connectionFailed: "Connection failed",
    sectionConnection: "1. Miren Flags Connection (Real OFREP Server)",
    ofrepBaseUrl: "OFREP Base URL",
    clientKey: "Client Key (from Miren Flags Environment → SDK Keys)",
    dashboardUrl: "Dashboard URL (optional)",
    projectId: "Project ID (optional, from ?project=...)",
    environmentId: "Environment ID (optional, from ?environment=...)",
    connectBtn: "Connect to Miren Flags",
    evaluateAllBtn: (count) => `Evaluate All ${count} Server Flags`,
    sectionProbes: "2. Flag Probes (Evaluate Real Flag Keys)",
    flagKeyPlaceholder: "Flag key (e.g. my_real_flag)",
    fallbackPlaceholder: "Fallback default value",
    addProbeBtn: "Add Probe",
    emptyProbes:
      'No flag probes added yet. After connecting, click "Evaluate All Server Flags" above, add a flag key manually, or open the DevTools drawer and switch to the Unused filter.',
    light: "Light",
    dark: "Dark",
  },
  vi: {
    title: "Miren Flags DevTools — Live Playground",
    statusPrefix: "Trạng thái",
    shortcutHint: "để mở/đóng DevTools.",
    idleMessage: "Nhập OFREP Base URL và Client Key của Miren Flags để kết nối.",
    missingCredentials:
      "Thiếu OFREP Base URL hoặc Client Key. Vui lòng nhập đủ cả hai để kết nối.",
    connectingTo: (url) => `Đang kết nối tới ${url}...`,
    connectedTo: (url) => `Đã kết nối tới ${url}`,
    connectionFailed: "Kết nối thất bại",
    sectionConnection: "1. Kết nối Miren Flags (OFREP Server)",
    ofrepBaseUrl: "OFREP Base URL",
    clientKey: "Client Key (lấy tại Miren Flags Environment → SDK Keys)",
    dashboardUrl: "Dashboard URL (tùy chọn)",
    projectId: "Project ID (tùy chọn, từ ?project=...)",
    environmentId: "Environment ID (tùy chọn, từ ?environment=...)",
    connectBtn: "Kết nối Miren Flags",
    evaluateAllBtn: (count) => `Evaluate toàn bộ ${count} Flag từ Server`,
    sectionProbes: "2. Flag Probes (Kiểm tra Flag Key thực tế)",
    flagKeyPlaceholder: "Flag key (vd: my_real_flag)",
    fallbackPlaceholder: "Giá trị mặc định (Default Value)",
    addProbeBtn: "Thêm Probe",
    emptyProbes:
      'Chưa có Flag Probe nào. Sau khi kết nối, bấm "Evaluate toàn bộ Flag từ Server" ở trên, tự thêm flag key, hoặc mở DevTools và chọn bộ lọc Chưa dùng (Unused).',
    light: "Sáng",
    dark: "Tối",
  },
};

function loadSettings(): ConnectionSettings {
  try {
    const raw = localStorage.getItem(CONNECTION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ConnectionSettings>;
      return {
        ofrepUrl: parsed.ofrepUrl ?? "https://flags.mirencar.com",
        clientKey: parsed.clientKey ?? "",
        dashboardUrl: parsed.dashboardUrl ?? "https://flags.mirencar.com",
        projectId: parsed.projectId ?? "",
        environmentId: parsed.environmentId ?? "",
      };
    }
  } catch {
    // ignore
  }
  return {
    ofrepUrl: "https://flags.mirencar.com",
    clientKey: "",
    dashboardUrl: "https://flags.mirencar.com",
    projectId: "",
    environmentId: "",
  };
}

function loadProbes(): FlagProbe[] {
  try {
    const raw = localStorage.getItem(PROBES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) return parsed as FlagProbe[];
    }
  } catch {
    // ignore
  }
  return [];
}

function loadInitialLocale(): Locale {
  try {
    const val = localStorage.getItem(PLAYGROUND_LOCALE_KEY);
    if (val === "vi" || val === "en") return val;
  } catch {
    // ignore
  }
  return "en";
}

function loadInitialTheme(): ThemeMode {
  try {
    const val = localStorage.getItem(PLAYGROUND_THEME_KEY);
    if (val === "light" || val === "dark") return val;
  } catch {
    // ignore
  }
  return "dark";
}

function parseDefaultValue(probe: FlagProbe): FlagValue {
  if (probe.valueType === "boolean") {
    return probe.defaultValue === "true";
  }
  if (probe.valueType === "number") {
    const num = Number(probe.defaultValue);
    return Number.isNaN(num) ? 0 : num;
  }
  if (probe.valueType === "object") {
    try {
      return JSON.parse(probe.defaultValue) as JsonValue;
    } catch {
      return {};
    }
  }
  return probe.defaultValue;
}

function evaluateProbe(probe: FlagProbe): EvaluationDetails<FlagValue> {
  const client = OpenFeature.getClient();
  const fallback = parseDefaultValue(probe);
  switch (probe.valueType) {
    case "boolean":
      return client.getBooleanDetails(probe.key, Boolean(fallback));
    case "number":
      return client.getNumberDetails(probe.key, Number(fallback));
    case "object":
      return client.getObjectDetails(probe.key, fallback as JsonValue);
    default:
      return client.getStringDetails(probe.key, String(fallback));
  }
}

export function App() {
  const [locale, setLocale] = useState<Locale>(loadInitialLocale);
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [settings, setSettings] = useState<ConnectionSettings>(loadSettings);
  const [probes, setProbes] = useState<FlagProbe[]>(loadProbes);
  const [newKey, setNewKey] = useState("");
  const [newType, setNewType] = useState<FlagValueType>("boolean");
  const [newDefault, setNewDefault] = useState("false");
  const [tick, setTick] = useState(0);
  const [status, setStatus] = useState<
    "idle" | "connecting" | "connected" | "error"
  >("idle");
  const [statusMessage, setStatusMessage] = useState(COPY[locale].idleMessage);

  const t = COPY[locale];
  const isDark = theme === "dark";

  const palette = isDark
    ? {
        pageBg: "#0c0f17",
        cardBg: "#131824",
        inputBg: "#0c0f17",
        border: "#252e42",
        borderStrong: "#35425c",
        text: "#f1f5f9",
        textSecondary: "#94a3b8",
        textMuted: "#64748b",
        accent: "#38bdf8",
        accentContrast: "#082f49",
      }
    : {
        pageBg: "#f8fafc",
        cardBg: "#ffffff",
        inputBg: "#ffffff",
        border: "#e2e8f0",
        borderStrong: "#cbd5e1",
        text: "#0f172a",
        textSecondary: "#475569",
        textMuted: "#64748b",
        accent: "#0284c7",
        accentContrast: "#ffffff",
      };

  const inputStyle: React.CSSProperties = {
    padding: "8px 10px",
    borderRadius: 6,
    background: palette.inputBg,
    color: palette.text,
    border: `1px solid ${palette.borderStrong}`,
    width: "100%",
    boxSizing: "border-box",
    fontSize: 13,
  };

  useEffect(() => {
    document.body.style.background = palette.pageBg;
    document.body.style.color = palette.text;
    document.body.style.margin = "0";
    document.body.style.fontFamily =
      'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  }, [palette.pageBg, palette.text]);

  const handleSetLocale = (next: Locale) => {
    setLocale(next);
    localStorage.setItem(PLAYGROUND_LOCALE_KEY, next);
    if (status === "idle") {
      setStatusMessage(COPY[next].idleMessage);
    }
  };

  const handleSetTheme = (next: ThemeMode) => {
    setTheme(next);
    localStorage.setItem(PLAYGROUND_THEME_KEY, next);
  };

  const connect = async (next: ConnectionSettings) => {
    localStorage.setItem(CONNECTION_STORAGE_KEY, JSON.stringify(next));
    setSettings(next);

    const baseUrl = next.ofrepUrl.trim().replace(/\/+$/, "");
    const clientKey = next.clientKey.trim();
    if (!baseUrl || !clientKey) {
      setStatus("idle");
      setStatusMessage(t.missingCredentials);
      return;
    }

    setStatus("connecting");
    setStatusMessage(t.connectingTo(baseUrl));

    try {
      if (Object.keys(OpenFeature.getContext()).length === 0) {
        await OpenFeature.setContext({
          targetingKey: "dev-local",
          platform: "web",
        });
      }

      const provider = new OFREPWebProvider({
        baseUrl,
        headers: [["Authorization", `Bearer ${clientKey}`]],
      });

      const decorated = withMirenDevtools(provider, {
        ofrepUrl: baseUrl,
      });

      await OpenFeature.setProviderAndWait(decorated);
      setStatus("connected");
      setStatusMessage(t.connectedTo(baseUrl));
      setTick((prev) => prev + 1);
    } catch (err) {
      setStatus("error");
      setStatusMessage(err instanceof Error ? err.message : t.connectionFailed);
    }
  };

  useEffect(() => {
    const onChange = () => setTick((prev) => prev + 1);
    OpenFeature.addHandler(ProviderEvents.ConfigurationChanged, onChange);
    OpenFeature.addHandler(ProviderEvents.ContextChanged, onChange);
    OpenFeature.addHandler(ProviderEvents.Ready, onChange);
    OpenFeature.addHandler(ProviderEvents.Error, onChange);

    if (settings.ofrepUrl.trim() && settings.clientKey.trim()) {
      void connect(settings);
    }

    return () => {
      OpenFeature.removeHandler(ProviderEvents.ConfigurationChanged, onChange);
      OpenFeature.removeHandler(ProviderEvents.ContextChanged, onChange);
      OpenFeature.removeHandler(ProviderEvents.Ready, onChange);
      OpenFeature.removeHandler(ProviderEvents.Error, onChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateProbes = (next: FlagProbe[]) => {
    setProbes(next);
    localStorage.setItem(PROBES_STORAGE_KEY, JSON.stringify(next));
  };

  const addProbe = (probe: FlagProbe) => {
    const key = probe.key.trim();
    if (!key) return;
    const filtered = probes.filter((p) => p.key !== key);
    updateProbes([...filtered, { ...probe, key }]);
  };

  const importFromServerCache = () => {
    const cache = readOfrepCacheSnapshot();
    if (!cache) return;
    const existingKeys = new Set(probes.map((p) => p.key));
    const discovered: FlagProbe[] = [];
    for (const entry of Object.values(cache.flags)) {
      if (!existingKeys.has(entry.key)) {
        discovered.push({
          key: entry.key,
          valueType: entry.valueType,
          defaultValue:
            entry.valueType === "object"
              ? "{}"
              : entry.valueType === "boolean"
                ? "false"
                : entry.valueType === "number"
                  ? "0"
                  : "",
        });
      }
    }
    if (discovered.length > 0) {
      updateProbes([...probes, ...discovered]);
    }
  };

  const cacheSnapshot = readOfrepCacheSnapshot();
  const cachedCount = cacheSnapshot ? Object.keys(cacheSnapshot.flags).length : 0;

  void tick;

  const statusColor =
    status === "connected"
      ? "#16a34a"
      : status === "error"
        ? "#dc2626"
        : status === "connecting"
          ? "#d97706"
          : palette.textSecondary;

  return (
    <div
      style={{
        maxWidth: 960,
        margin: "0 auto",
        padding: "24px 16px 180px",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 16,
        }}
      >
        <div>
          <h1 style={{ margin: "0 0 6px", fontSize: 22 }}>{t.title}</h1>
          <p style={{ color: palette.textSecondary, margin: 0, fontSize: 13.5 }}>
            {t.statusPrefix}:{" "}
            <strong style={{ color: statusColor }}>{statusMessage}</strong> ·{" "}
            <code>Cmd/Ctrl + Shift + F</code> {t.shortcutHint}
          </p>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <div
            style={{
              display: "inline-flex",
              border: `1px solid ${palette.borderStrong}`,
              borderRadius: 6,
              overflow: "hidden",
            }}
          >
            {(["en", "vi"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => handleSetLocale(lang)}
                style={{
                  padding: "5px 10px",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: 600,
                  background:
                    locale === lang ? palette.accent : palette.cardBg,
                  color:
                    locale === lang ? palette.accentContrast : palette.textSecondary,
                }}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>
          <div
            style={{
              display: "inline-flex",
              border: `1px solid ${palette.borderStrong}`,
              borderRadius: 6,
              overflow: "hidden",
            }}
          >
            {(
              [
                ["light", t.light],
                ["dark", t.dark],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => handleSetTheme(mode)}
                style={{
                  padding: "5px 10px",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: 600,
                  background:
                    theme === mode ? palette.accent : palette.cardBg,
                  color:
                    theme === mode ? palette.accentContrast : palette.textSecondary,
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section
        style={{
          background: palette.cardBg,
          border: `1px solid ${palette.border}`,
          borderRadius: 10,
          padding: 16,
          marginBottom: 20,
          display: "grid",
          gap: 12,
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 14 }}>{t.sectionConnection}</div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 10,
          }}
        >
          <label>
            <div style={{ fontSize: 11.5, color: palette.textSecondary, marginBottom: 4 }}>
              {t.ofrepBaseUrl}
            </div>
            <input
              placeholder="https://flags.mirencar.com"
              value={settings.ofrepUrl}
              onChange={(e) =>
                setSettings((s) => ({ ...s, ofrepUrl: e.target.value }))
              }
              style={inputStyle}
            />
          </label>
          <label>
            <div style={{ fontSize: 11.5, color: palette.textSecondary, marginBottom: 4 }}>
              {t.clientKey}
            </div>
            <input
              type="password"
              placeholder="mf_client_..."
              value={settings.clientKey}
              onChange={(e) =>
                setSettings((s) => ({ ...s, clientKey: e.target.value }))
              }
              style={inputStyle}
            />
          </label>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 10,
          }}
        >
          <label>
            <div style={{ fontSize: 11.5, color: palette.textSecondary, marginBottom: 4 }}>
              {t.dashboardUrl}
            </div>
            <input
              placeholder="https://flags.mirencar.com"
              value={settings.dashboardUrl}
              onChange={(e) =>
                setSettings((s) => ({ ...s, dashboardUrl: e.target.value }))
              }
              style={inputStyle}
            />
          </label>
          <label>
            <div style={{ fontSize: 11.5, color: palette.textSecondary, marginBottom: 4 }}>
              {t.projectId}
            </div>
            <input
              placeholder="UUID"
              value={settings.projectId}
              onChange={(e) =>
                setSettings((s) => ({ ...s, projectId: e.target.value }))
              }
              style={inputStyle}
            />
          </label>
          <label>
            <div style={{ fontSize: 11.5, color: palette.textSecondary, marginBottom: 4 }}>
              {t.environmentId}
            </div>
            <input
              placeholder="UUID"
              value={settings.environmentId}
              onChange={(e) =>
                setSettings((s) => ({ ...s, environmentId: e.target.value }))
              }
              style={inputStyle}
            />
          </label>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => void connect(settings)}
            style={{
              padding: "8px 14px",
              borderRadius: 6,
              border: "none",
              background: palette.accent,
              color: palette.accentContrast,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {t.connectBtn}
          </button>
          {cachedCount > 0 && (
            <button
              type="button"
              onClick={importFromServerCache}
              style={{
                padding: "8px 14px",
                borderRadius: 6,
                border: `1px solid ${palette.accent}`,
                background: "transparent",
                color: palette.accent,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {t.evaluateAllBtn(cachedCount)}
            </button>
          )}
        </div>
      </section>

      <section
        style={{
          background: palette.cardBg,
          border: `1px solid ${palette.border}`,
          borderRadius: 10,
          padding: 16,
          marginBottom: 20,
          display: "grid",
          gap: 10,
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 14 }}>{t.sectionProbes}</div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "2fr 1fr 1.5fr auto",
            gap: 8,
          }}
        >
          <input
            placeholder={t.flagKeyPlaceholder}
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            style={inputStyle}
          />
          <select
            value={newType}
            onChange={(e) => {
              const nextType = e.target.value as FlagValueType;
              setNewType(nextType);
              setNewDefault(
                nextType === "boolean"
                  ? "false"
                  : nextType === "number"
                    ? "0"
                    : nextType === "object"
                      ? "{}"
                      : "",
              );
            }}
            style={inputStyle}
          >
            <option value="boolean">boolean</option>
            <option value="string">string</option>
            <option value="number">number</option>
            <option value="object">object</option>
          </select>
          <input
            placeholder={t.fallbackPlaceholder}
            value={newDefault}
            onChange={(e) => setNewDefault(e.target.value)}
            style={inputStyle}
          />
          <button
            type="button"
            onClick={() => {
              addProbe({
                key: newKey,
                valueType: newType,
                defaultValue: newDefault,
              });
              setNewKey("");
            }}
            style={{
              padding: "8px 14px",
              borderRadius: 6,
              border: "none",
              background: palette.accent,
              color: palette.accentContrast,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {t.addProbeBtn}
          </button>
        </div>

        {probes.length === 0 ? (
          <p style={{ color: palette.textSecondary, margin: "4px 0 0", fontSize: 13 }}>
            {t.emptyProbes}
          </p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
              gap: 12,
              marginTop: 6,
            }}
          >
            {probes.map((probe) => {
              const details = evaluateProbe(probe);
              return (
                <div
                  key={probe.key}
                  style={{
                    background: palette.inputBg,
                    padding: 12,
                    borderRadius: 8,
                    border: details.errorCode
                      ? "1px solid #ef4444"
                      : `1px solid ${palette.border}`,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: 12,
                      color: palette.textSecondary,
                    }}
                  >
                    <span style={{ fontFamily: "monospace" }}>
                      {probe.valueType} · {probe.key}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateProbes(probes.filter((p) => p.key !== probe.key))
                      }
                      style={{
                        background: "transparent",
                        border: "none",
                        color: palette.textSecondary,
                        cursor: "pointer",
                      }}
                    >
                      ×
                    </button>
                  </div>
                  <pre
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      margin: "6px 0 4px",
                      overflowX: "auto",
                    }}
                  >
                    {typeof details.value === "object"
                      ? JSON.stringify(details.value, null, 2)
                      : String(details.value)}
                  </pre>
                  <div style={{ fontSize: 11, color: palette.textMuted }}>
                    reason: {details.reason ?? "—"}
                    {details.variant ? ` · variant: ${details.variant}` : ""}
                    {details.errorCode ? ` · error: ${details.errorCode}` : ""}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <MirenFlagsDevtools
        defaultOpen
        defaultLocale={locale}
        defaultTheme={theme}
        dashboardUrl={settings.dashboardUrl || undefined}
        projectId={settings.projectId || undefined}
        environmentId={settings.environmentId || undefined}
        ofrepUrl={settings.ofrepUrl || undefined}
        position="bottom-right"
      />
    </div>
  );
}
