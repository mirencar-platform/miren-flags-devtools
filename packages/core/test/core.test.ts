import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  OpenFeature,
  InMemoryProvider,
  ProviderEvents,
  type FlagConfiguration,
} from "@openfeature/web-sdk";
import {
  buildEvaluationContext,
  buildRedactedOfrepCurl,
  clearProviderRegistry,
  createMirenDevtoolsController,
  OVERRIDES_STORAGE_KEY,
  REDACTED_CLIENT_KEY,
  redactSecrets,
  withMirenDevtools,
} from "../src/index.js";

describe("MirenFlagsDevtools Core — Seam 1 (OpenFeature Web SDK)", () => {
  const flags: FlagConfiguration = {
    "new-checkout": {
      disabled: false,
      variants: { on: true, off: false },
      defaultVariant: "on",
    },
    "hero-banner": {
      disabled: false,
      variants: { promo: "Summer Sale", plain: "Welcome" },
      defaultVariant: "promo",
    },
    "max-items": {
      disabled: false,
      variants: { standard: 10, pro: 50 },
      defaultVariant: "pro",
    },
    "ui-config": {
      disabled: false,
      variants: { dark: { theme: "dark", compact: true } },
      defaultVariant: "dark",
    },
  };

  beforeEach(async () => {
    localStorage.clear();
    clearProviderRegistry();
    await OpenFeature.clearProviders();
    OpenFeature.clearHooks();
    await OpenFeature.setContext({});
  });

  afterEach(async () => {
    clearProviderRegistry();
    await OpenFeature.clearProviders();
    OpenFeature.clearHooks();
  });

  it("records boolean, string, number, and object Active Flag evaluations via OpenFeature Hook", async () => {
    const controller = createMirenDevtoolsController();
    controller.attach();

    await OpenFeature.setProviderAndWait(new InMemoryProvider(flags));
    const client = OpenFeature.getClient();

    const boolDetails = client.getBooleanDetails("new-checkout", false);
    const strDetails = client.getStringDetails("hero-banner", "Default");
    const numDetails = client.getNumberDetails("max-items", 5);
    const objDetails = client.getObjectDetails("ui-config", { theme: "light" });
    // Evaluate again to verify count increment
    client.getBooleanValue("new-checkout", false);

    expect(boolDetails.value).toBe(true);
    expect(strDetails.value).toBe("Summer Sale");
    expect(numDetails.value).toBe(50);
    expect(objDetails.value).toEqual({ theme: "dark", compact: true });

    const snapshot = controller.getSnapshot();
    expect(Object.keys(snapshot.flags)).toEqual(
      expect.arrayContaining([
        "new-checkout",
        "hero-banner",
        "max-items",
        "ui-config",
      ]),
    );

    const checkout = snapshot.flags["new-checkout"]!;
    expect(checkout.valueType).toBe("boolean");
    expect(checkout.value).toBe(true);
    expect(checkout.defaultValue).toBe(false);
    expect(checkout.variant).toBe("on");
    expect(checkout.reason).toBe("STATIC");
    expect(checkout.count).toBe(2);
    expect(checkout.status).toBe("active");
    expect(checkout.history.length).toBe(2);

    const uiConfig = snapshot.flags["ui-config"]!;
    expect(uiConfig.valueType).toBe("object");
    expect(uiConfig.value).toEqual({ theme: "dark", compact: true });

    controller.detach();
  });

  it("picks latest OFREP Cache Snapshot by writtenAt, surfaces Unused Flags, and classifies Issue Flags", async () => {
    localStorage.setItem(
      "ofrep-web-provider:v2:older",
      JSON.stringify({
        etag: '"old-etag"',
        writtenAt: "2026-12-01T00:00:00.000Z",
        data: { "old-flag": { value: false } },
      }),
    );
    localStorage.setItem(
      "ofrep-web-provider:v2:newer",
      JSON.stringify({
        etag: '"new-etag"',
        writtenAt: "2026-12-04T00:00:00.000Z",
        data: {
          "new-checkout": { value: true, variant: "on", reason: "STATIC" },
          "unused-server-flag": {
            value: "beta",
            variant: "v1",
            reason: "STATIC",
          },
        },
      }),
    );

    const controller = createMirenDevtoolsController();
    controller.attach();

    await OpenFeature.setProviderAndWait(new InMemoryProvider(flags));
    const client = OpenFeature.getClient();

    client.getBooleanValue("new-checkout", false);
    // Missing flag -> FLAG_NOT_FOUND -> Issue Flag
    client.getBooleanDetails("does-not-exist", false);

    const snapshot = controller.getSnapshot();
    expect(snapshot.cache?.etag).toBe('"new-etag"');
    expect(snapshot.cache?.partitionCount).toBe(2);
    expect(snapshot.flags["unused-server-flag"]?.status).toBe("unused");
    expect(snapshot.flags["new-checkout"]?.status).toBe("active");
    expect(snapshot.flags["does-not-exist"]?.status).toBe("issue");
    expect(snapshot.flags["does-not-exist"]?.errorCode).toBe("FLAG_NOT_FOUND");

    controller.clearOfrepCache();
    expect(controller.getSnapshot().cache).toBeNull();
    expect(localStorage.getItem("ofrep-web-provider:v2:newer")).toBeNull();

    controller.detach();
  });

  it("Full Mode withMirenDevtools persists Local Overrides, emits ConfigurationChanged, and supports fault simulation", async () => {
    const provider = withMirenDevtools(new InMemoryProvider(flags), {
      ofrepUrl: "https://flags.mirencar.com",
    });
    const controller = createMirenDevtoolsController();
    controller.attach();

    let configChangedCount = 0;
    const onConfigChanged = () => {
      configChangedCount += 1;
    };
    OpenFeature.addHandler(
      ProviderEvents.ConfigurationChanged,
      onConfigChanged,
    );

    await OpenFeature.setProviderAndWait(provider);
    const client = OpenFeature.getClient();

    expect(controller.getSnapshot().fullMode).toBe(true);
    expect(client.getBooleanValue("new-checkout", false)).toBe(true);

    // Apply Local Override -> returns overridden value, persists to localStorage, emits ConfigurationChanged
    expect(controller.setOverride("new-checkout", "boolean", false)).toBe(true);
    expect(client.getBooleanValue("new-checkout", true)).toBe(false);
    expect(configChangedCount).toBeGreaterThanOrEqual(1);
    expect(localStorage.getItem(OVERRIDES_STORAGE_KEY)).toContain(
      "new-checkout",
    );
    expect(controller.getSnapshot().flags["new-checkout"]?.overridden).toBe(
      true,
    );

    // Simulate Error fault
    controller.simulateFault("error");
    const errDetails = client.getBooleanDetails("new-checkout", true);
    expect(errDetails.reason).toBe("ERROR");
    expect(controller.getSnapshot().providerStatus).toBe("error");

    // Restore normal + reset override
    controller.simulateFault("none");
    expect(controller.getSnapshot().providerStatus).toBe("synced");
    controller.clearOverride("new-checkout");
    expect(client.getBooleanValue("new-checkout", false)).toBe(true);
    expect(localStorage.getItem(OVERRIDES_STORAGE_KEY)).toBeNull();

    OpenFeature.removeHandler(
      ProviderEvents.ConfigurationChanged,
      onConfigChanged,
    );
    controller.detach();
  });

  it("omits empty Standard Context fields, persists Context Presets, and redacts secrets in cURL and logs", async () => {
    const controller = createMirenDevtoolsController({
      ofrepUrl: "https://flags.mirencar.com",
    });
    controller.attach();

    const ctx = buildEvaluationContext(
      {
        targetingKey: "user-42",
        platform: "web",
        appVersion: "   ",
        locale: "vi-VN",
      },
      { tier: "vip" },
    );
    expect(ctx).toEqual({
      targetingKey: "user-42",
      platform: "web",
      locale: "vi-VN",
      tier: "vip",
    });
    expect("appVersion" in ctx).toBe(false);

    await controller.applyContext(ctx);
    expect(OpenFeature.getContext()).toEqual(ctx);

    const preset = controller.savePreset("VIP User", ctx);
    expect(controller.getSnapshot().presets).toHaveLength(1);
    controller.deletePreset(preset.id);
    expect(controller.getSnapshot().presets).toHaveLength(0);

    const curl = buildRedactedOfrepCurl(
      ctx,
      "https://flags.mirencar.com?token=secret123",
    );
    expect(curl).toContain(REDACTED_CLIENT_KEY);
    expect(curl).not.toContain("secret123");

    const redacted = redactSecrets(
      "Failed request with Authorization: Bearer super-secret-key and https://vps/sse?sig=abc999",
    );
    expect(redacted).not.toContain("super-secret-key");
    expect(redacted).not.toContain("abc999");
    expect(redacted).toContain(REDACTED_CLIENT_KEY);

    controller.detach();
  });
});
