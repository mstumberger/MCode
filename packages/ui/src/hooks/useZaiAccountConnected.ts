import type { UserInfo } from "@zcode/shared";
import { useZCodeStore } from "@/store/StoreProvider.js";

/**
 * z.ai / BigModel 账号是否已连接的唯一判定（见 specs/provider-account-optional.md）。
 *
 * auth store 的 `user` 只会由 z.ai / BigModel OAuth 登录写入，因此「有 user」即「账号已连接」。
 * Coding Plan / Start Plan 用量、Rewards、Marketing、团队套餐查询等 z.ai 专属入口统一读这里，
 * 不要在各处自行写 `Boolean(user)`，否则账号语义变化时会出现判断漂移。
 */
export function resolveZaiAccountConnected(user: UserInfo | null | undefined): boolean {
  return Boolean(user);
}

export function useZaiAccountConnected(): boolean {
  return useZCodeStore((state) => resolveZaiAccountConnected(state.user));
}
