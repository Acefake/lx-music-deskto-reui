# 在线歌单取消收藏执行计划

依据同日 playlist-uncollect 规格。使用现有 Vue、TypeScript、Less、Dialog、列表 IPC，不新增依赖或数据结构，保留现有工作区其他改动。

1. 在系统临时目录写隔离测试，用 TypeScript 转译 src/renderer/views/songList/Detail/action.ts 并注入内存列表、确认框及 IPC 替身。运行 node "$env:TEMP/ym-uncollect-check.cjs"，先确认旧逻辑调用同步而非移除。将详情操作命名为 toggleSongListCollection，已收藏时展示确认，确认后用 findCollectedList(id, source) === targetList 复核对象和本地 ID，调用 await removeUserList([targetList.id])。未完成写入沿用更新重试。复跑覆盖确认、取消、关闭、删除失败重试、重建、重复点击、跨平台及替换目标。
2. 在 src/renderer/views/songList/Detail/index.vue 调用新函数，用 :hover 与 :focus-visible 切换两行同格文字，按钮宽度不跳变。给 src/lang/{zh-cn,zh-tw,en-us,ko-kr}.json 增加 list__uncollect、list__keep、list__uncollect_tip 和 list__uncollect_failed，明确移除与同步影响。
3. 执行 node --test tests/songListMerge.test.mjs、npx eslint src/renderer/views/songList/Detail/index.vue src/renderer/views/songList/Detail/action.ts、npm run build:renderer，预期退出码均为 0。隔离检查界面状态，复核 diff 与调用方，独立只读评审。禁止使用真实列表测试，不提交。

## 评审后的同步检查

4. 在 src/renderer/store/list/state.ts 用 reactive(new WeakSet<LX.List.UserListInfo>()) 共享未完成写入标记。src/renderer/store/list/syncSourceList.ts 在覆盖前复核来源和对象，写入成功才执行 incompleteCollections.delete(target)。让详情页的重试和移除共用确认后身份复核。运行同一隔离测试并加载实际同步模块，验证同步忙时保留标记、目标被替换时不写入、外部更新成功清除标记。对上述两个文件追加 ESLint 检查。
