<p align="center">
  <img src="resources/icons/icon.png" width="128" alt="YM Music" />
</p>

<h1 align="center">YM Music</h1>

<p align="center"><strong>纯粹聆听，自在成库。</strong></p>

<p align="center">基于落雪无痕 <a href="https://github.com/lyswhut/lx-music-desktop">LX Music 桌面版 2.12.7</a> 二次开发的非官方桌面音乐客户端。<br />深浅毛玻璃主题、悬浮播放栏、黑胶歌词页与任务栏歌词，让每一次打开都回归音乐本身。</p>

<p align="center">
  <a href="https://github.com/Acefake/lx-music-deskto-reui/releases/latest">下载 YM Music</a> ·
  <a href="https://github.com/Acefake/lx-music-deskto-reui/issues">问题反馈</a> ·
  <a href="docs/music-sources.md">音源说明</a> ·
  <a href="docs/github-actions.md">打包与发版规范</a>
</p>

---

## 🎧 深浅毛玻璃，一眼沉浸。

内置深色 **Moss** 与浅色 **Paper** 两套毛玻璃主题，统一悬浮胶囊播放栏、毛玻璃分段 Tab、右键菜单与分层音质标签（标准 / 无损 / Hi-Res）。

![YM Music 深色主题 - 主页](docs/images/home-dark.png)

![YM Music 浅色主题 - 主页](docs/images/home-light.png)

## 🏆 聚合榜单，歌单随手管。

多平台热门榜单自动合并并匹配分类图标；左侧「我的歌单」整合新建、导入、列表更新管理、右键菜单与拖拽排序，搜索、榜单、下载与播放栏随时一键红心收藏。

![YM Music 浅色主题 - 排行榜](docs/images/leaderboard-light.png)

## 💿 黑胶歌词页，与任务栏歌词。

点击底部胶囊封面即可进入沉浸式黑胶唱片歌词页；支持将迷你歌词与播放控制嵌入 Windows 任务栏，自动适配任务栏深浅主题与布局。

![YM Music 黑胶唱片播放详情页](docs/images/play-detail-dark.png)

## 🎵 动态音质，所见即所得。

- **按音源与歌曲动态展示**：播放栏音质选择与列表音质徽章实时联动当前音源支持列表，支持自由切换可用档位。
- **播放状态反馈**：列表当前播放歌曲封面显示动态音柱（暂停自动静止），避免误导与多余操作。

## 💻 跨平台桌面体验

| 平台 | 交付产物 | 说明 |
| --- | --- | --- |
| Windows x64 | `Setup.exe` 安装包 / `win_x64-green.7z` 绿色包 | 支持任务栏歌词与自定义安装目录 |
| macOS Apple Silicon | `arm64.dmg` 磁盘映像 | 原生红绿灯标题栏，适配侧栏与全屏状态 |

安装文件均随附 `sha256sum.txt`，下载后可核对文件完整性。

## ✨ 开始使用

1. 前往 [Releases](https://github.com/Acefake/lx-music-deskto-reui/releases/latest) 下载对应系统的安装包。
2. 如需在线播放更多音源与无损音质，可在设置中导入自定义音源（详见[音源说明](docs/music-sources.md)）。

### 本地开发

需要 Node.js 22+、npm 8.5.2+ 和 Git，在项目根目录运行：

```sh
npm ci
npm run dev
```

## 📄 许可与署名

[Apache License 2.0](LICENSE) · [上游项目协议](licenses/license_zh.txt) · [修改说明与署名](licenses/NOTICE.txt) · [第三方声明](licenses/THIRD-PARTY-NOTICES.txt)
