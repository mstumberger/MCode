// z.ai 账号可选：无账号 + 可用个人 provider 不应被拉回 Welcome（specs/provider-account-optional.md）。
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ModelSelectionView } from "@zcode/services";
import { shouldOpenLoginEntryAfterLogout } from "@/lib/modelProviderAvailability.js";
import { resolveZaiAccountConnected } from "@/hooks/useZaiAccountConnected.js";

const usableView = {
  revision: 1,
  providers: [
    {
      providerId: "personal-anthropic",
      config: { kind: "api" as const },
      models: [{ modelId: "m", config: {} }],
    },
  ],
} as unknown as ModelSelectionView;

const emptyView = { revision: 1, providers: [] } as unknown as ModelSelectionView;

describe("shouldOpenLoginEntryAfterLogout", () => {
  it("仍有可用个人 provider 时退出登录不打开 Welcome", () => {
    expect(shouldOpenLoginEntryAfterLogout({ modelSelectionView: usableView })).toBe(false);
  });

  it("没有任何可用 provider 时仍打开 Welcome", () => {
    expect(shouldOpenLoginEntryAfterLogout({ modelSelectionView: emptyView })).toBe(true);
    expect(shouldOpenLoginEntryAfterLogout({ modelSelectionView: null })).toBe(true);
  });
});

describe("resolveZaiAccountConnected", () => {
  it("有 user 视为已连接，null/undefined 视为未连接", () => {
    expect(resolveZaiAccountConnected({ id: "1", username: "u", displayName: "U" })).toBe(true);
    expect(resolveZaiAccountConnected(null)).toBe(false);
    expect(resolveZaiAccountConnected(undefined)).toBe(false);
  });
});

describe("logout 接线契约", () => {
  it("退出登录只在 provider 刷新后按可用性决定是否打开 Welcome", () => {
    const src = readFileSync(
      new URL("../src/root/useRootWorkspaceActions.ts", import.meta.url),
      "utf8",
    );
    expect(src).toContain("shouldOpenLoginEntryAfterLogout");
    const refreshIdx = src.indexOf("await refreshProviderState();");
    const callbackIdx = src.indexOf("onProviderFamilyDomainClearedAfterLogout?.();");
    expect(refreshIdx).toBeGreaterThan(-1);
    expect(callbackIdx).toBeGreaterThan(refreshIdx);
  });
});
