import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

/**
 * 仓库级集成分支声明（例：`git config zcode.integrationBase mcode/main`）。
 * 修复原因：fork 仓库里 origin 指向上游，origin/staging 不存在，集成分支在另一个
 * remote（如 mcode/main）。首次推送新分支时 affected 单测因此报「无法解析基线」并阻止
 * Push，架构检查则退回上游 origin/main，把 fork 已合入的文件误判为本分支新增。
 * 由使用者显式声明，脚本不猜测其他 remote。
 */
export const INTEGRATION_BASE_CONFIG_KEY = "zcode.integrationBase";

export async function readIntegrationBase(cwd) {
  try {
    const { stdout } = await execFileAsync(
      "git",
      ["config", "--get", INTEGRATION_BASE_CONFIG_KEY],
      {
        cwd,
      },
    );
    return stdout.trim() || null;
  } catch {
    return null;
  }
}

export function selectDefaultBranchRef({ originHead, hasCommit, integrationBase = null }) {
  // Bug 原因：新分支首次 push 没有 remote SHA；若直接回退 origin/main，
  // 会把 staging 尚未合入 main 的历史差异误算成本分支变更，并错误触发全量单测。
  return [
    integrationBase,
    "origin/staging",
    originHead,
    "origin/main",
    "origin/master",
    "main",
    "master",
  ].find((candidate) => candidate && hasCommit(candidate));
}
