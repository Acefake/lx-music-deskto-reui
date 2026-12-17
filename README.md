<p align="center">
  <img src="resources/icons/icon.png" width="128" alt="YM Music" />
</p>

<h1 align="center">YM Music</h1>

<p align="center">适用于 Windows 和 macOS 的桌面音乐播放器</p>

<p align="center">
  <a href="https://github.com/Acefake/lx-music-deskto-reui/releases/latest"><img src="https://img.shields.io/badge/version-1.0.6-blue?style=flat-square" alt="Version 1.0.6" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-green?style=flat-square" alt="Apache License 2.0" /></a>
  <img src="https://img.shields.io/badge/platform-Windows%20x64%20%7C%20macOS%20arm64-lightgrey?style=flat-square" alt="Windows x64 / macOS arm64" />
  <img src="https://img.shields.io/badge/stack-Electron%2045%20%7C%20Vue%203%20%7C%20Vite-4b32c3?style=flat-square" alt="Electron 45 / Vue 3 / Vite" />
  <a href="https://github.com/Acefake/lx-music-deskto-reui/stargazers"><img src="https://img.shields.io/github/stars/Acefake/lx-music-deskto-reui?style=flat-square&color=yellow" alt="GitHub stars" /></a>
</p>

<p align="center">YM Music 是 <a href="https://github.com/lyswhut/lx-music-desktop">LX Music 桌面版 2.12.7</a> 的非官方分支。</p>

<p align="center">
  <a href="https://github.com/Acefake/lx-music-deskto-reui/releases/latest"><strong>下载 YM Music</strong></a> ·
  <a href="docs/music-sources.md">音源说明</a> ·
  <a href="docs/github-actions.md">打包与发版规范</a> ·
  <a href="https://github.com/Acefake/lx-music-deskto-reui/issues">问题反馈</a>
</p>

---

## 听歌和整理歌单

- 首页的「猜你喜欢」会根据最近播放和收藏推荐歌曲。点「换一批」可以继续挑歌，当前播放队列不变。
- 不同平台的歌单和排行榜可以放在一起看。在歌单页选「综合」，就能按分类找歌单，点「播放全部」从第一首开始听。
- 点歌曲旁的红心，之后就能在「我的收藏」里找到它。自己的歌单可以在左侧新建、导入，拖动歌单名就能调整顺序。
- 播放栏显示当前的播放音质。能否切换到无损或 Hi-Res，取决于这首歌和所用的音源。
- 点悬浮播放栏里的封面，就能看到转动的黑胶唱片和滚动歌词。用 Windows 时，也可以把歌词和播放按钮放在任务栏上。

## 界面预览

| Moss 深色主页 | Paper 浅色主页 |
| --- | --- |
| <img src="docs/images/home-dark.png" alt="YM Music 深色主题 - 主页" width="100%" /> | <img src="docs/images/home-light.png" alt="YM Music 浅色主题 - 主页" width="100%" /> |

| 浅色主题 · 排行榜 | 黑胶唱片播放详情页 |
| --- | --- |
| <img src="docs/images/leaderboard-light.png" alt="YM Music 浅色主题 - 排行榜" width="100%" /> | <img src="docs/images/play-detail-dark.png" alt="YM Music 黑胶唱片播放详情页" width="100%" /> |

## 下载安装

在 [Releases](https://github.com/Acefake/lx-music-deskto-reui/releases/latest) 下载适合你电脑的版本。

| 系统 | 文件名后缀 | 安装与更新 |
| --- | --- | --- |
| Windows x64 | `Setup.exe` | 可选择安装目录，支持自动更新 |
| Windows x64 | `win_x64-green.7z` | 解压后直接运行，更新时手动下载新版 |
| macOS（Apple 芯片） | `arm64.dmg` | 打开磁盘映像安装，更新时手动下载新版 |

发布页的 `sha256sum.txt` 列出了各个文件的校验值。

如果你有自己的音源，可以在设置里导入。关于备用线路会向第三方发送哪些信息，见[音源说明](docs/music-sources.md)。

## 本地开发

需要 Node.js 22+、npm 8.5.2+ 和 Git。在项目根目录运行以下命令。

```sh
npm ci
npm run dev
```

## 相关文档

| 文档 | 内容 |
| --- | --- |
| [音源说明](docs/music-sources.md) | 备用音源的来源、请求内容和使用限制 |
| [打包与发版规范](docs/github-actions.md) | GitHub Actions 构建、版本发布与产物校验流程 |

## 反馈与贡献

遇到问题可以在 [Issues](https://github.com/Acefake/lx-music-deskto-reui/issues) 里写下系统、软件版本和复现步骤。

向 `dev` 提交 PR 时会在 Ubuntu 上执行 lint 与编译检查，详情见[打包与发版规范](docs/github-actions.md)。

## 许可与署名

YM Music 采用 [Apache License 2.0](LICENSE)，由本仓库独立维护和发布。感谢落雪无痕（lyswhut）开源 [LX Music 桌面版](https://github.com/lyswhut/lx-music-desktop)。

- [上游项目协议](licenses/license_zh.txt)（如有冲突，以上游补充协议为准）
- [修改说明与署名](licenses/NOTICE.txt)
- [第三方声明](licenses/THIRD-PARTY-NOTICES.txt)
