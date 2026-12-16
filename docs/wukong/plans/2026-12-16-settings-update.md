# YM Music 设置与更新实施计划

依据 [设计](../specs/2026-12-16-settings-update-design.md)。在现有 Vue 3、Less、Electron IPC 和语言包上实现，不改配置格式、依赖、版本或发布渠道。仅主会话修改，测试放临时目录，不提交。

## 1. 设置导航与定位

- [x] 检查 src/renderer/views/Setting/index.vue 现有分类、SettingOdc 别名及控件 ID。确认当前没有设置搜索。
- [x] 在同目录 settingsIndex.js 按模块定义 [id, key, aliases] 静态索引，使用当前翻译匹配。index.vue 用 groups 找分类，切换后 await nextTick()，展开目标所在 details，再调用 scrollIntoView({ block: 'center' })。条件隐藏时显示所属分组和提示。键盘上下选择、回车定位、Escape 清除。
- [x] 调整 index.vue 的卡片、标题、开关行和窄屏布局。在 src/lang/{zh-cn,zh-tw,en-us,ko-kr}.json 补文案。Electron 实测音质、桌面歌词、自定义源、更新、无结果、深链、切换、配置重开和缩放。

## 2. 更新和链接

- [x] 核对 src/main/modules/winMain/autoUpdate.ts 和 src/renderer/core/useApp/useUpdate.ts 的事件顺序。用 src/renderer/utils/update.js 的 getVersionInfo() 进行手动检查，复用 src/renderer/store/index.ts 的 versionInfo，检查中和下载中禁止重入。检查结果用 compareVer 比较，失败可重试。手动检查不触发下载，已下载状态优先。
- [x] 在 src/renderer/views/Setting/components/SettingUpdate.vue 和 SettingAbout.vue 展示运行版本、更新状态、偏好、项目链接和许可。src/renderer/components/layout/UpdateModal.vue 使用相同检查函数和项目地址，支持手动下载。核对 SettingSync/index.vue、UserApiModal.vue、SettingOpenAPI.vue 三处文档标题与来源。
- [x] 用隔离的 Electron 测试数据和模拟网络事件验证成功、重复、失败、重试、进度和不支持自动更新的情况，不调用真实安装。检查主进程发布源及 GitHub 链接。

## 3. 交付

- [x] npm run lint 和 npm run build 应退出 0。分别运行 node_modules/.bin/tsc --noEmit -p src/renderer、src/main、src/lang、src/common、src/renderer-lyric，区分已有 request_node16.ts 错误。无项目测试脚本，用 Electron 和临时用例补充。
- [x] git diff --check，核对新增文件和调用方，做只读独立评审并处理发现，记录验证边界。

## 验证记录

- 设置卡片圆角 10px，卡片间距 16px。开关组上下内边距 3px，保持行高。移除卡片背景滤镜创建的层叠上下文。Electron 实测 115% 缩放下，字体菜单与语言卡片交叠处命中菜单。
- 浅色与深色、窄窗口、跨分类定位、空结果、路由直达、托盘开关切换后重新进入和还原均已检查。手动联网检查返回 1.0.4。上游三处文档可访问。
- 独立评审后修改 src/renderer/utils/ipc.ts 和主进程下载请求，下载前重新比对目标版本。临时模拟验证重复请求、离线、重试、忽略、下载完成事件、版本变更及超时取消。未执行真实安装。
- 在 a2a2bccc 基线上单独验证本次改动，排除并行歌单改动。生产构建通过，全量 lint 无错误，唯一的属性顺序警告已修正并定向复查。主进程、渲染进程、语言和桌面歌词类型检查通过，公共模块仍有既有的 request_node16.ts:209 报错。
