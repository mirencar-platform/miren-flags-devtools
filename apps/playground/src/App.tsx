import { useEffect, useState } from 'react';
import {
  InMemoryProvider,
  OpenFeature,
  ProviderEvents,
  type FlagConfiguration,
} from '@openfeature/web-sdk';
import { OFREPWebProvider } from '@openfeature/ofrep-web-provider';
import {
  MirenFlagsDevtools,
  withMirenDevtools,
} from '@mirencar/flags-devtools';

const PLAYGROUND_STORAGE_KEY = 'miren-flags-playground:connection';

const DEMO_FLAGS: FlagConfiguration = {
  'checkout-v2-enabled': {
    disabled: false,
    variants: { on: true, off: false },
    defaultVariant: 'on',
  },
  'hero-banner-copy': {
    disabled: false,
    variants: {
      promo: 'Mirencar Quiet Luxury — 20% Off',
      default: 'Welcome to Mirencar',
    },
    defaultVariant: 'promo',
  },
  'max-booking-days': {
    disabled: false,
    variants: { standard: 14, vip: 30 },
    defaultVariant: 'vip',
  },
  'cockpit-theme-config': {
    disabled: false,
    variants: {
      obsidian: { accent: '#38bdf8', hudDensity: 'compact', animations: true },
    },
    defaultVariant: 'obsidian',
  },
};

interface ConnectionSettings {
  mode: 'demo' | 'vps';
  ofrepUrl: string;
  clientKey: string;
  dashboardUrl: string;
}

function loadSettings(): ConnectionSettings {
  try {
    const raw = localStorage.getItem(PLAYGROUND_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as ConnectionSettings;
  } catch {
    // ignore
  }
  return {
    mode: 'demo',
    ofrepUrl: '',
    clientKey: '',
    dashboardUrl: 'https://flags.mirencar.vn',
  };
}

export function App() {
  const [settings, setSettings] = useState<ConnectionSettings>(loadSettings);
  const [tick, setTick] = useState(0);
  const [status, setStatus] = useState('Initializing...');

  const connect = async (next: ConnectionSettings) => {
    localStorage.setItem(PLAYGROUND_STORAGE_KEY, JSON.stringify(next));
    setSettings(next);
    setStatus('Connecting...');

    try {
      await OpenFeature.setContext({
        targetingKey: 'playground-dev-01',
        platform: 'web',
        appVersion: '1.0.0',
        locale: 'vi-VN',
      });

      const baseProvider =
        next.mode === 'vps' && next.ofrepUrl.trim()
          ? new OFREPWebProvider({
              baseUrl: next.ofrepUrl.trim(),
              headers: next.clientKey.trim()
                ? [['Authorization', `Bearer ${next.clientKey.trim()}`]]
                : [],
            })
          : new InMemoryProvider(DEMO_FLAGS);

      const decorated = withMirenDevtools(baseProvider, {
        ofrepUrl: next.ofrepUrl.trim() || undefined,
      });

      await OpenFeature.setProviderAndWait(decorated);
      setStatus(next.mode === 'vps' ? 'Connected to Miren VPS' : 'Running in Offline Demo Mode');
      setTick((t) => t + 1);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Connection failed');
    }
  };

  useEffect(() => {
    const onChange = () => setTick((t) => t + 1);
    OpenFeature.addHandler(ProviderEvents.ConfigurationChanged, onChange);
    OpenFeature.addHandler(ProviderEvents.ContextChanged, onChange);
    OpenFeature.addHandler(ProviderEvents.Ready, onChange);
    void connect(settings);

    return () => {
      OpenFeature.removeHandler(ProviderEvents.ConfigurationChanged, onChange);
      OpenFeature.removeHandler(ProviderEvents.ContextChanged, onChange);
      OpenFeature.removeHandler(ProviderEvents.Ready, onChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const client = OpenFeature.getClient();
  const checkoutEnabled = client.getBooleanDetails('checkout-v2-enabled', false);
  const bannerCopy = client.getStringDetails('hero-banner-copy', 'Fallback Banner');
  const maxDays = client.getNumberDetails('max-booking-days', 7);
  const themeConfig = client.getObjectDetails('cockpit-theme-config', {
    accent: '#94a3b8',
  });
  const missingFlag = client.getBooleanDetails('non-existent-flag', false);
  const typeMismatchFlag = client.getNumberDetails('hero-banner-copy', 0);

  void tick;

  return (
    <div style={{ maxWidth: 920, margin: '0 auto', padding: '24px 16px 120px' }}>
      <h1 style={{ margin: '0 0 8px' }}>Miren Flags DevTools — Playground</h1>
      <p style={{ color: '#94a3b8', marginTop: 0 }}>
        Status: <strong>{status}</strong> · Press <code>Cmd/Ctrl + Shift + F</code> to toggle DevTools.
      </p>

      <section
        style={{
          background: '#1e293b',
          border: '1px solid #334155',
          borderRadius: 10,
          padding: 16,
          marginBottom: 20,
          display: 'grid',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', gap: 12 }}>
          <label>
            <input
              type="radio"
              checked={settings.mode === 'demo'}
              onChange={() => setSettings((s) => ({ ...s, mode: 'demo' }))}
            />{' '}
            Offline Demo Mode
          </label>
          <label>
            <input
              type="radio"
              checked={settings.mode === 'vps'}
              onChange={() => setSettings((s) => ({ ...s, mode: 'vps' }))}
            />{' '}
            Live Miren Flags VPS (OFREP)
          </label>
        </div>

        {settings.mode === 'vps' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <input
              placeholder="OFREP Base URL (e.g. https://flags.mirencar.vn)"
              value={settings.ofrepUrl}
              onChange={(e) =>
                setSettings((s) => ({ ...s, ofrepUrl: e.target.value }))
              }
              style={{ padding: 8, borderRadius: 6, background: '#0f172a', color: '#f8fafc', border: '1px solid #475569' }}
            />
            <input
              type="password"
              placeholder="Client Key (stored locally in Playground only)"
              value={settings.clientKey}
              onChange={(e) =>
                setSettings((s) => ({ ...s, clientKey: e.target.value }))
              }
              style={{ padding: 8, borderRadius: 6, background: '#0f172a', color: '#f8fafc', border: '1px solid #475569' }}
            />
          </div>
        )}

        <div>
          <button
            type="button"
            onClick={() => void connect(settings)}
            style={{
              padding: '8px 14px',
              borderRadius: 6,
              border: 'none',
              background: '#38bdf8',
              color: '#0f172a',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Apply Connection &amp; Re-evaluate
          </button>
        </div>
      </section>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: 12,
        }}
      >
        <div style={{ background: '#1e293b', padding: 14, borderRadius: 8 }}>
          <div style={{ fontSize: 12, color: '#94a3b8' }}>boolean · checkout-v2-enabled</div>
          <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>
            {String(checkoutEnabled.value)}
          </div>
        </div>
        <div style={{ background: '#1e293b', padding: 14, borderRadius: 8 }}>
          <div style={{ fontSize: 12, color: '#94a3b8' }}>string · hero-banner-copy</div>
          <div style={{ fontSize: 15, fontWeight: 600, marginTop: 4 }}>
            {bannerCopy.value}
          </div>
        </div>
        <div style={{ background: '#1e293b', padding: 14, borderRadius: 8 }}>
          <div style={{ fontSize: 12, color: '#94a3b8' }}>number · max-booking-days</div>
          <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>
            {maxDays.value} days
          </div>
        </div>
        <div style={{ background: '#1e293b', padding: 14, borderRadius: 8 }}>
          <div style={{ fontSize: 12, color: '#94a3b8' }}>object · cockpit-theme-config</div>
          <pre style={{ fontSize: 11, margin: '6px 0 0', overflowX: 'auto' }}>
            {JSON.stringify(themeConfig.value, null, 2)}
          </pre>
        </div>
        <div style={{ background: '#1e293b', padding: 14, borderRadius: 8, border: '1px solid #ef4444' }}>
          <div style={{ fontSize: 12, color: '#fca5a5' }}>Issue · FLAG_NOT_FOUND</div>
          <div style={{ fontSize: 13, marginTop: 4 }}>
            {missingFlag.errorCode ?? 'OK'} (fallback: {String(missingFlag.value)})
          </div>
        </div>
        <div style={{ background: '#1e293b', padding: 14, borderRadius: 8, border: '1px solid #ef4444' }}>
          <div style={{ fontSize: 12, color: '#fca5a5' }}>Issue · TYPE_MISMATCH</div>
          <div style={{ fontSize: 13, marginTop: 4 }}>
            {typeMismatchFlag.errorCode ?? 'OK'} (fallback: {typeMismatchFlag.value})
          </div>
        </div>
      </div>

      <MirenFlagsDevtools
        defaultOpen
        dashboardUrl={settings.dashboardUrl}
        ofrepUrl={settings.ofrepUrl || undefined}
        position="bottom-right"
      />
    </div>
  );
}
