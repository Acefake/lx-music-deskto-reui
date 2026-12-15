# YM MUSIC 的 GitHub Actions 打包与发版规范

日常测试从 [Actions](https://github.com/Acefake/lx-music-deskto-reui/actions/workflows/package-desktop.yml) 下载构建产物。正式版本从 [Releases](https://github.com/Acefake/lx-music-deskto-reui/releases) 下载。

## 触发规则

| 操作 | 执行内容 | 交付位置 |
| --- | --- | --- |
| 向 `dev` 提交 PR | 在 Ubuntu 上执行 lint 和编译 | PR 检查结果 |
| 推送到 `master` 或 `beta` | 构建两个桌面平台 | Actions，保留 7 天 |
| 手动运行 YM MUSIC Desktop | 构建两个桌面平台，即使选择标签也只打包 | Actions，保留 7 天 |
| 推送 `vX.Y.Z` 标签 | 校验版本、构建两个平台、复核 SHA-256、发布正式版 | Actions 和 GitHub Release |

分支和标签各自触发一次运行。同时推送两者会出现两条记录。分支构建成功不能替代标签构建。

## 发布步骤

1. 将 `package.json` 及锁文件中的项目版本更新到目标版本，提交到 `master`。确认待发布提交与远端一致。
2. 从该提交创建带版本更新说明的附注标签并推送。标签正文会自动写入 GitHub Release 说明（建议按「新增 / 优化 / 修复」分节）。以下示例适用于项目版本已经更新为 `1.0.1` 的情况。

   ```sh
   git tag -a v1.0.1 -m "### 优化与修复

- ..."
   git push origin refs/tags/v1.0.1
   ```

3. 打开对应标签的运行记录。确认 `Windows-x64` 和 `macOS-arm64` 均成功，随后确认 `release` 成功。标签必须是小写 `v` 加三段数字，且与 `package.json` 中的版本完全一致。
4. 在 Releases 核对标签、公开状态和以下四个附件。安装文件未签名，SHA-256 用于检查文件完整性。

| 附件 | 用途 |
| --- | --- |
| `lx-music-desktop-vX.Y.Z-x64-Setup.exe` | Windows x64 安装包 |
| `lx-music-desktop-vX.Y.Z-win_x64-green.7z` | Windows x64 免安装绿色包 |
| `lx-music-desktop-X.Y.Z-arm64.dmg` | macOS Apple Silicon 磁盘映像 |
| `sha256sum.txt` | 三个文件的 SHA-256 清单 |

打包任务只读仓库。只有标签发布任务需要 `contents: write`。YM MUSIC 不向上游版本服务发送通知，无需为此配置 `PAT`。

## 失败处理

| 现象 | 处理 |
| --- | --- |
| Mac 长时间排队后取消，注释包含 `not acquired by Runner` 和 `capacity constraints` | GitHub 未分配到 ARM64 构建机。确认尚未发布后，在原标签运行中选择 **Re-run failed jobs**。若已有产物过期，重跑全部任务。 |
| `release` 显示 `skipped` | 分支推送或手动运行时属于预期。标签推送时检查两个平台的结果，任一未成功都会跳过发布。 |
| 标签与项目版本不一致 | 核对目标提交和版本，修正后发布新版本。不要移动已发布标签。 |
| 附件缺失或 SHA-256 不匹配 | 停止发布，检查本次运行的产物名称和校验清单，重新构建受影响的平台。 |
| 发布返回 403 | 检查发布任务的 `contents: write` 和仓库或组织的 Actions 权限限制。 |
| Release 已公开，运行记录仍为红色 | 核对附件及校验值，避免重复发布。手动补发不会改写原运行结果。另查失败的工作流名称，区分打包失败和发布后的通知失败。 |

工作流入口为[桌面打包与发布](../.github/workflows/package-desktop.yml)、[PR 检查](../.github/workflows/build-test.yml)和[上游版本通知](../.github/workflows/publish-version-info.yml)。
