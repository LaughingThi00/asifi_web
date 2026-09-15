import { isBeforeInstallPromptEvent, isIos, isStandalone } from "@/features/pwa/pwa-utils";
import { describe, expect, it, vi } from "vitest";

function mediaQuery(matches: boolean): MediaQueryList {
  return {
    matches,
    media: "(display-mode: standalone)",
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  };
}

describe("PWA environment helpers", () => {
  it("recognizes the browser install prompt contract", () => {
    const event = new Event("beforeinstallprompt");
    Object.defineProperties(event, {
      prompt: { value: vi.fn() },
      userChoice: {
        value: Promise.resolve({ outcome: "accepted", platform: "web" }),
      },
    });

    expect(isBeforeInstallPromptEvent(event)).toBe(true);
    expect(isBeforeInstallPromptEvent(new Event("click"))).toBe(false);
  });

  it("detects standalone display mode", () => {
    vi.mocked(window.matchMedia).mockReturnValue(mediaQuery(true));
    expect(isStandalone()).toBe(true);

    vi.mocked(window.matchMedia).mockReturnValue(mediaQuery(false));
    expect(isStandalone()).toBe(false);
  });

  it("detects iOS user agents without treating ordinary browsers as iOS", () => {
    const userAgent = vi
      .spyOn(window.navigator, "userAgent", "get")
      .mockReturnValue("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)");
    expect(isIos()).toBe(true);

    userAgent.mockReturnValue("Mozilla/5.0 (Windows NT 10.0; Win64; x64)");
    expect(isIos()).toBe(false);
  });
});
