# 在线歌单详情头部实现计划

按同日 playlist-detail-header 设计执行。Vue 3、TypeScript、Less、Lucide，无新依赖。只调整在线详情，保留现有本地数据格式、列表、路由和未提交的其他工作。

1. 在系统临时目录用 Node 和 TypeScript 加载 src/renderer/views/songList/Detail/action.ts，模拟本地列表和网络。运行 node "$env:TEMP/ym-header-check.cjs" 确认旧代码在已有收藏时重复创建。改为 userLists.find(item => item.source === source && item.sourceListId === id)，用 reactive(new Set<string>()) 按平台与 ID 锁定请求，finally 解锁。确认后 await syncSourceList(targetList)。重复运行验证跨平台、失败重试与重复提交。
2. 在 src/renderer/views/songList/Detail/index.vue 使用 computed 读取匹配结果和请求状态。重排 88px 封面、标题与总数、简介、播放和心形收藏按钮，返回箭头置右。给 src/lang/{zh-cn,zh-tw,en-us,ko-kr}.json 加 list__collected、list__play_all、list__track_count。运行 npm run build:renderer 及 npx eslint src/renderer/views/songList/Detail 检查编译和格式。
3. 运行 node --test tests/songListMerge.test.mjs 检查现有目录回归。用隔离的 Electron 组件测试核对按钮状态、布局和返回，网络使用模拟数据。自审改动及调用方并交独立只读评审。不提交。
