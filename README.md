# YM Music

本项目基于落雪无痕的 [LX Music 桌面版 2.12.7](https://github.com/lyswhut/lx-music-desktop) 二次开发，属于非官方分支。

YM Music 提供深浅双色毛玻璃主题（Moss / Paper）、悬浮胶囊播放栏、黑胶唱片歌词页、Windows 任务栏歌词以及侧栏歌单管理，支持 Windows x64 与 macOS Apple Silicon。

[下载正式版](https://github.com/Acefake/lx-music-deskto-reui/releases) · [问题反馈](https://github.com/Acefake/lx-music-deskto-reui/issues) · [音源说明](docs/music-sources.md) · [Actions 打包与发版规范](docs/github-actions.md)

## 界面预览

### 深色主题（Moss）· 新发现与玻璃分段栏

![YM Music 深色主题 - 新发现](docs/images/discover-dark.png)

### 浅色主题（Paper）· 合并排行榜与榜单图标

![YM Music 浅色主题 - 排行榜](docs/images/leaderboard-light.png)

### 黑胶唱片歌词播放页

![YM Music 黑胶唱片播放详情页](docs/images/play-detail-dark.png)

## 主要特性

- **双主题毛玻璃界面**：内置深色 Moss 与浅色 Paper 两套主题，统一悬浮播放栏、毛玻璃弹窗、分段 Tab 与分层音质标签（标准 / 无损 / Hi-Res）。
- **侧栏歌单管理**：左侧「我的歌单」集成新建、导入、列表更新管理、右键操作菜单与拖拽排序。
- **黑胶歌词页与任务栏歌词**：支持沉浸式黑胶唱片播放详情页，以及可嵌入系统任务栏的迷你歌词与播放控制。
- **动态音质与一键收藏**：按当前歌曲与音源实际支持的档位动态展示音质并保持列表徽章同步；支持在榜单、搜索、下载与播放栏一键红心收藏。
- **跨平台桌面适配**：Windows x64 提供 EXE 安装包与 7z 绿色包；macOS 采用原生红绿灯标题栏并提供 Apple Silicon DMG。

## 本地运行

安装 Node.js 22+、npm 8.5.2+ 和 Git，在项目根目录运行以下命令：

```sh
npm ci
npm run dev
```

## 许可与署名

[Apache License 2.0](LICENSE) · [上游项目协议](licenses/license_zh.txt) · [修改说明与署名](licenses/NOTICE.txt) · [第三方声明](licenses/THIRD-PARTY-NOTICES.txt)
