# LX Music ReUI 第三方许可核查

本次按 Windows 工作区的 [npm 锁文件](../package-lock.json) 核查常规构建。依赖更新、切换平台或替换预编译文件后，需要重新核对随包声明。

## 核查范围

[依赖清单](third-party-dependencies.csv) 按安装路径记录 1,148 项，按包名和版本去重后为 1,066 项。实际安装的 1,147 项与锁文件中的包名、版本和许可证字段一致。仅 macOS 可选包 fsevents 2.3.3 未在本机安装。清单保留原始声明，license_with_fallback 对没有 license 字段的 domready、line-reader 和 unidecode 分别按包内原文补为 MIT、MIT 和 BSD-3-Clause。

清单中的 runtime-candidate 表示纳入[随包声明](../licenses/THIRD-PARTY-NOTICES.txt)的候选包。其余开发依赖仅作记录。候选范围包括 64 个生产依赖、electron-updater 及其额外依赖 13 项、Electron 和 13 个构建时引入或提供运行时代码的包，共 91 项。开发依赖 JSZip 3.10.1 提供 MIT 或 GPL 两种选择，当前生产模块扫描未见该包。

常规构建的四套 Webpack 配置共识别 56 个 npm 包路径，均在候选清单中。此次关闭产物写入，主进程编译有类型错误，结果不能替代发行包检查。预编译的 SVG 运行时还包含 domready、mitt 和 deepmerge 等代码，因此额外保留其声明。

## 声明来源

86 项采用安装包根目录的许可文本。另收录 undici 的 fetch 和 utf-8-validate 的 is_utf8 子目录许可。Lucide 的完整文件同时包含 Feather 衍生图标的 MIT 署名。

- @tokenizer/token 的 MIT 正文来自包内 README，@vue/devtools-api 取自 [v6.6.4 仓库许可证](https://github.com/vuejs/vue-devtools/blob/v6.6.4/LICENSE)。
- lazy-val、svg-baker、svg-baker-runtime 的安装目录未附独立许可文件。声明沿用各包元数据中的作者和 MIT 类型，附标准 MIT 条款。内嵌 flac-metadata 同样依据上游作者信息和 MIT 声明。仍需核对原始版权行。
- 内嵌代码、数据及样式另列在声明末尾。animate.css 参照旧版 3.7.2 署名，仓库未标明实际复制版本。简繁转换组件由打包配置单独复制 MIT 文件。

## 发布前待核对

1. 核实 [infSign.min.js](../src/renderer/utils/musicSdk/kg/vendors/infSign.min.js)、[14 个音效文件](../src/renderer/assets/medias/filters/)和[静音音频](../src/renderer/assets/medias/Silence02s.mp3)的来源与再分发授权。没有凭据时应替换或取得授权。
2. [Win7 工作流](../.github/workflows/release.yml)会另装 undici 5、Electron 22 和 better-sqlite3 12。按实际安装版本重新核对声明，并核实 [原生二进制](../build-config/lib/)的来源与对应版本。
3. 解包各目标产物，核对 resources/licenses 或 Contents/Resources/licenses、Electron 许可和 LICENSES.chromium.html。按实际 FFmpeg 二进制核对构建选项及[对应源码提供方式](https://www.ffmpeg.org/legal.html)。npm 清单不覆盖 Chromium 内部组件。
4. 更新依赖时重新扫描模块和锁文件，同步清单与许可正文。这两份文件是静态快照，打包仅复制现有文本。
