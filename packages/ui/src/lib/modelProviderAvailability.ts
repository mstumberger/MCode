import type { ModelSelectionView } from "@zcode/services";

export interface ProviderAvailabilityState {
  readonly source: "registry";
  readonly hydrated: boolean;
  readonly providerCount: number;
  readonly hasUsableProvider: boolean;
}

export function resolveProviderAvailabilityState(params: {
  modelSelectionView: ModelSelectionView | null;
}): ProviderAvailabilityState {
  const providers = params.modelSelectionView?.providers ?? [];
  return {
    source: "registry",
    hydrated: params.modelSelectionView !== null,
    providerCount: providers.length,
    hasUsableProvider:
      params.modelSelectionView !== null &&
      providers.some((provider) => provider.models.length > 0),
  };
}

/**
 * 退出登录后是否需要强制打开 Welcome：仅当没有任何可用 provider 时才打开。
 * z.ai 账号是可选项，个人 provider（anthropic/openai-compatible）仍可用时不能被拉回登录页。
 */
export function shouldOpenLoginEntryAfterLogout(params: {
  modelSelectionView: ModelSelectionView | null;
}): boolean {
  return !resolveProviderAvailabilityState(params).hasUsableProvider;
}
