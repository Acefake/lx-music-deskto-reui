<p align="center">
  <img src="resources/icons/icon.png" width="128" alt="YM Music" />
</p>

<h1 align="center">YM Music</h1>

<p align="center"><strong>纯粹聆听，自在成库。</strong></p>

<p align="center">
  <a href="https://github.com/Acefake/lx-music-deskto-reui/releases/latest"><img src="https://img.shields.io/badge/version-1.0.5-blue?style=flat-square" alt="Version 1.0.5" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-green?style=flat-square" alt="Apache License 2.0" /></a>
  <img src="https://img.shields.io/badge/platform-Windows%20x64%20%7C%20macOS%20arm64-lightgrey?style=flat-square" alt="Windows x64 / macOS arm64" />
  <img src="https://img.shields.io/badge/stack-Electron%2045%20%7C%20Vue%203%20%7C%20Vite-4b32c3?style=flat-square" alt="Electron 45 / Vue 3 / Vite" />
  <a href="https://github.com/Acefake/lx-music-deskto-reui/stargazers"><img src="https://img.shields.io/github/stars/Acefake/lx-music-deskto-reui?style=flat-square&color=yellow" alt="GitHub stars" /></a>
</p>

<p align="center">基于落雪无痕 <a href="https://github.com/lyswhut/lx-music-desktop">LX Music 桌面版 2.12.7</a> 二次开发的非官方桌面音乐客户端。<br />深浅毛玻璃主题、悬浮播放栏、黑胶歌词页与任务栏歌词，让每一次打开都回归音乐本身。</p>

<p align="center">
  <a href="https://github.com/Acefake/lx-music-deskto-reui/releases/latest"><strong>📥 下载 YM Music</strong></a> ·
  <a href="docs/music-sources.md">音源说明</a> ·
  <a href="docs/github-actions.md">打包与发版规范</a> ·
  <a href="https://github.com/Acefake/lx-music-deskto-reui/issues">问题反馈</a>
</p>

---

## ✨ 核心特性

- **🎧 深浅毛玻璃主题**：内置深色 **Moss** 与浅色 **Paper** 两套毛玻璃主题，统一悬浮胶囊播放栏、毛玻璃分段 Tab、右键菜单与分层音质标签（标准 / 无损 / Hi-Res）。
- **💿 黑胶歌词页与任务栏歌词**：点击底部胶囊封面即可进入沉浸式黑胶唱片歌词页；支持将迷你歌词与播放控制嵌入 Windows 任务栏，自动适配任务栏深浅主题与布局。
- **🏆 聚合榜单与歌单管理**：多平台热门榜单自动合并并匹配分类图标；左侧「我的歌单」整合新建、导入、列表更新管理、右键菜单与拖拽排序。
- **❤️ 一键收藏**：搜索、榜单与播放栏随时红心收藏，播放队列与播放详情页同步展示来源与音质标识。
- **🎵 动态音质与播放反馈**：播放栏音质选择与列表音质徽章实时联动当前音源支持列表，支持自由切换可用档位；列表当前播放歌曲封面显示动态音柱（暂停自动静止）。
- **💻 跨平台桌面体验**：面向 Windows x64 与 macOS Apple Silicon 提供安装包，Windows 支持任务栏歌词与自定义安装目录，macOS 采用原生红绿灯标题栏并适配侧栏与全屏状态。
- **🔄 自动更新**：版本检查支持 jsDelivr CDN 与 GitHub Releases API 自动回退，下载失败可重试。

## 📸 界面预览

| 深色主题 · 主页 | 浅色主题 · 主页 |
| --- | --- |
| <img src="docs/images/home-dark.png" alt="YM Music 深色主题 - 主页" width="100%" /> | <img src="docs/images/home-light.png" alt="YM Music 浅色主题 - 主页" width="100%" /> |

| 浅色主题 · 排行榜 | 黑胶唱片播放详情页 |
| --- | --- |
| <img src="docs/images/leaderboard-light.png" alt="YM Music 浅色主题 - 排行榜" width="100%" /> | <img src="docs/images/play-detail-dark.png" alt="YM Music 黑胶唱片播放详情页" width="100%" /> |

## 🚀 快速开始

| 平台 | 交付产物 | 说明 |
| --- | --- | --- |
| Windows x64 | `Setup.exe` 安装包 / `win_x64-green.7z` 绿色包 | 支持任务栏歌词与自定义安装目录 |
| macOS Apple Silicon | `arm64.dmg` 磁盘映像 | 原生红绿灯标题栏，适配侧栏与全屏状态 |

安装文件均随附 `sha256sum.txt`，下载后可核对文件完整性。前往 [Releases](https://github.com/Acefake/lx-music-deskto-reui/releases/latest) 下载对应系统的安装包；如需在线播放更多音源与无损音质，可在设置中导入自定义音源（详见[音源说明](docs/music-sources.md)）。

### 本地开发

需要 Node.js 22+、npm 8.5.2+ 和 Git，在项目根目录运行：

```sh
npm ci
npm run dev
```

## 📚 文档

| 文档 | 内容 |
| --- | --- |
| [音源说明](docs/music-sources.md) | 在线音源与高音质接口的来源及行为说明 |
| [打包与发版规范](docs/github-actions.md) | GitHub Actions 构建、版本发布与产物校验流程 |

## 🤝 参与贡献

欢迎通过 [Issues](https://github.com/Acefake/lx-music-deskto-reui/issues) 反馈问题或提出建议。向 `dev` 提交 PR 时会在 Ubuntu 上执行 lint 与编译检查，详情见[打包与发版规范](docs/github-actions.md)。

## 📄 许可与署名

本项目基于 [Apache License 2.0](LICENSE) 发行，源自 lyswhut 维护的 [LX Music 桌面版](https://github.com/lyswhut/lx-music-desktop) 2.12.7 并独立维护发布。

- [上游项目协议](licenses/license_zh.txt)（如有冲突，以上游补充协议为准）
- [修改说明与署名](licenses/NOTICE.txt)
- [第三方声明](licenses/THIRD-PARTY-NOTICES.txt)
