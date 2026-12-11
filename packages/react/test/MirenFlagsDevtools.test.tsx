import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { render, fireEvent, cleanup, act } from "@testing-library/react";
import { OpenFeature, InMemoryProvider } from "@openfeature/web-sdk";
import { clearProviderRegistry } from "@mirencar/flags-devtools-core";
import { MirenFlagsDevtools, withMirenDevtools } from "../src/index.js";

describe("MirenFlagsDevtools React UI — Seam 2 (Shadow DOM)", () => {
  beforeEach(async () => {
    localStorage.clear();
    clearProviderRegistry();
    await OpenFeature.clearProviders();
    OpenFeature.clearHooks();
    await OpenFeature.setContext({});
  });

  afterEach(async () => {
    cleanup();
    clearProviderRegistry();
    await OpenFeature.clearProviders();
    OpenFeature.clearHooks();
  });

  it("renders inside an isolated Shadow DOM, toggles via button and Cmd/Ctrl+Shift+F, and lists Active Flags", async () => {
    await OpenFeature.setProviderAndWait(
      new InMemoryProvider({
        "checkout-v2": {
          disabled: false,
          variants: { on: true, off: false },
          defaultVariant: "on",
        },
      }),
    );

    const { container } = render(
      <MirenFlagsDevtools position="bottom-right" />,
    );
    const host = container.querySelector("[data-miren-flags-devtools-host]");
    expect(host).not.toBeNull();
    expect(host?.shadowRoot).not.toBeNull();

    const shadow = host!.shadowRoot!;
    expect(shadow.querySelector("style")).not.toBeNull();

    // Evaluate a flag through real OpenFeature SDK
    act(() => {
      OpenFeature.getClient().getBooleanValue("checkout-v2", false);
    });

    const toggleBtn = shadow.querySelector(
      '[data-testid="miren-devtools-toggle"]',
    ) as HTMLButtonElement | null;
    expect(toggleBtn).not.toBeNull();
    expect(toggleBtn?.textContent).toContain("1");

    // Drawer is closed initially
    expect(
      shadow.querySelector('[data-testid="miren-devtools-drawer"]'),
    ).toBeNull();

    // Open via click
    fireEvent.click(toggleBtn!);
    const drawer = shadow.querySelector(
      '[data-testid="miren-devtools-drawer"]',
    );
    expect(drawer).not.toBeNull();
    expect(drawer?.textContent).toContain("checkout-v2");

    // Close via Cmd/Ctrl + Shift + F
    fireEvent.keyDown(window, { key: "F", ctrlKey: true, shiftKey: true });
    expect(
      shadow.querySelector('[data-testid="miren-devtools-drawer"]'),
    ).toBeNull();
  });

  it("supports Full Mode Local Override, Context editing with Presets, and Events & Cache actions inside Shadow DOM", async () => {
    const provider = withMirenDevtools(
      new InMemoryProvider({
        "checkout-v2": {
          disabled: false,
          variants: { on: true, off: false },
          defaultVariant: "on",
        },
      }),
      { ofrepUrl: "https://flags.example.com" },
    );
    await OpenFeature.setProviderAndWait(provider);

    const { container } = render(
      <MirenFlagsDevtools
        defaultOpen
        dashboardUrl="https://flags.example.com"
        projectId="proj-1"
        environmentId="env-dev"
      />,
    );
    const shadow = container.querySelector(
      "[data-miren-flags-devtools-host]",
    )!.shadowRoot!;

    act(() => {
      OpenFeature.getClient().getBooleanValue("checkout-v2", false);
    });

    // Click flag row and verify Inspector + Miren Dashboard link
    const row = shadow.querySelector(
      '[data-testid="miren-flag-row-checkout-v2"]',
    ) as HTMLButtonElement;
    fireEvent.click(row);
    const inspector = shadow.querySelector(
      '[data-testid="miren-flag-inspector"]',
    )!;
    const dashboardLink = inspector.querySelector("a");
    expect(dashboardLink?.textContent).toContain("Open in Miren Dashboard");
    expect(dashboardLink?.getAttribute("href")).toBe(
      "https://flags.example.com/?project=proj-1&environment=env-dev",
    );

    // Switch to Context tab, edit targetingKey, apply and save preset
    const contextTabBtn = Array.from(shadow.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Context",
    )!;
    fireEvent.click(contextTabBtn);

    const targetingInput = shadow.querySelector(
      '[data-testid="miren-ctx-targetingKey"]',
    ) as HTMLInputElement;
    fireEvent.change(targetingInput, { target: { value: "dev-user-99" } });

    const applyBtn = shadow.querySelector(
      '[data-testid="miren-ctx-apply"]',
    ) as HTMLButtonElement;
    await act(async () => {
      fireEvent.click(applyBtn);
    });
    expect(OpenFeature.getContext().targetingKey).toBe("dev-user-99");

    // Switch to Events & Cache tab and simulate Stale
    const eventsTabBtn = Array.from(shadow.querySelectorAll("button")).find(
      (b) => b.textContent?.includes("Events"),
    )!;
    fireEvent.click(eventsTabBtn);

    const staleBtn = shadow.querySelector(
      '[data-testid="miren-simulate-stale"]',
    ) as HTMLButtonElement;
    act(() => {
      fireEvent.click(staleBtn);
    });
    expect(shadow.textContent).toContain("STALE");
  });

  it("supports switching between English and Vietnamese (preserving technical terms), Dark/Light theme, and renders tooltips", async () => {
    const provider = withMirenDevtools(
      new InMemoryProvider({
        "dark-checkout": {
          disabled: false,
          variants: { on: true, off: false },
          defaultVariant: "on",
        },
      }),
    );
    await OpenFeature.setProviderAndWait(provider);

    const { container } = render(
      <MirenFlagsDevtools defaultOpen defaultLocale="en" defaultTheme="dark" />,
    );
    const shadow = container.querySelector(
      "[data-miren-flags-devtools-host]",
    )!.shadowRoot!;

    act(() => {
      OpenFeature.getClient().getBooleanValue("dark-checkout", false);
    });

    const root = shadow.querySelector('[data-testid="miren-devtools-root"]')!;
    expect(root.getAttribute("data-theme")).toBe("dark");
    expect(root.getAttribute("data-locale")).toBe("en");
    expect(shadow.textContent).toContain("Current Value");
    expect(shadow.querySelectorAll('[data-testid="miren-info-hint"]').length).toBeGreaterThan(0);

    // Switch to Vietnamese
    const viBtn = shadow.querySelector(
      '[data-testid="miren-locale-vi"]',
    ) as HTMLButtonElement;
    fireEvent.click(viBtn);

    expect(root.getAttribute("data-locale")).toBe("vi");
    expect(shadow.textContent).toContain("Giá trị hiện tại");
    expect(shadow.textContent).toContain("Local Override");
    expect(shadow.textContent).toContain("Đóng");

    // Switch to Light theme
    const lightBtn = shadow.querySelector(
      '[data-testid="miren-theme-light"]',
    ) as HTMLButtonElement;
    fireEvent.click(lightBtn);
    expect(root.getAttribute("data-theme")).toBe("light");

    // Toggle boolean override via switch
    const toggleSwitch = shadow.querySelector(
      '[data-testid="miren-override-switch"]',
    ) as HTMLButtonElement;
    expect(toggleSwitch.getAttribute("aria-checked")).toBe("true");
    act(() => {
      fireEvent.click(toggleSwitch);
    });
    expect(OpenFeature.getClient().getBooleanValue("dark-checkout", true)).toBe(false);
  });

  it("allows dragging the floating toggle button freely, persists its position, and does not open drawer after drag", async () => {
    Object.defineProperty(window, "innerWidth", { value: 1024, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: 768, configurable: true });

    const { container, unmount } = render(
      <MirenFlagsDevtools position="bottom-right" />,
    );
    const shadow = container.querySelector(
      "[data-miren-flags-devtools-host]",
    )!.shadowRoot!;

    const toggleBtn = shadow.querySelector(
      '[data-testid="miren-devtools-toggle"]',
    ) as HTMLButtonElement;

    toggleBtn.getBoundingClientRect = () =>
      ({
        left: 800,
        top: 600,
        width: 160,
        height: 36,
        right: 960,
        bottom: 636,
        x: 800,
        y: 600,
        toJSON: () => ({}),
      }) as DOMRect;

    fireEvent(
      toggleBtn,
      new MouseEvent("pointerdown", {
        bubbles: true,
        button: 0,
        clientX: 850,
        clientY: 610,
      }),
    );

    act(() => {
      window.dispatchEvent(
        new MouseEvent("pointermove", { clientX: 250, clientY: 110 }),
      );
      window.dispatchEvent(new MouseEvent("pointerup"));
    });

    // Moved by (-600, -500) from (800, 600) => (200, 100)
    expect(toggleBtn.style.left).toBe("200px");
    expect(toggleBtn.style.top).toBe("100px");

    // Releasing drag and firing click must NOT open drawer
    fireEvent.click(toggleBtn);
    expect(
      shadow.querySelector('[data-testid="miren-devtools-drawer"]'),
    ).toBeNull();

    // Position persisted to localStorage and restored on next mount
    expect(localStorage.getItem("miren-flags-devtools:toggle-position")).toBe(
      JSON.stringify({ x: 200, y: 100 }),
    );

    unmount();

    const remounted = render(<MirenFlagsDevtools position="bottom-right" />);
    const remountedBtn = remounted.container
      .querySelector("[data-miren-flags-devtools-host]")!
      .shadowRoot!.querySelector(
        '[data-testid="miren-devtools-toggle"]',
      ) as HTMLButtonElement;

    expect(remountedBtn.style.left).toBe("200px");
    expect(remountedBtn.style.top).toBe("100px");
  });
});
