# 在线歌单融合实施计划

依据 ../specs/2026-12-16-songlist-merge-design.md。使用 Vue、TypeScript 和 Node 24 内置测试。保留单平台详情、导入、首页推荐、个人歌单和搜索，不加依赖，不提交。源码路径相对 src/renderer。

1. 在仓库 tests/songListMerge.test.mjs 用合成分页数据。先运行 node --test tests/songListMerge.test.mjs 确认缺少实现，再新增 store/songList/merge.ts。调用 const read = createPager(loaders)，每个 loader 接收平台页码并返回 list、limit、total。用 await read(2) 检查不同页长交错、去重、回看缓存、失败隔离和末页校正。用标签及排序映射测试限定来源，重跑至用例通过。
2. 在 store/songList/action.ts 接入 musicSdk[source].songList.getList(sortId, tagId, page)，按筛选复用分页器，刷新时重建，版本变化停止旧任务。使用 state.ts 的真实卡片类型和按源缓存。验证全失败可重试、空结果和过期请求。
3. 修改 views/songList/List/index.vue、ListView.vue、components/TagList.vue、components/SortTab.vue。以 source: 'all' 标记融合目录，归一旧路由，保留导入来源、页码与返回滚动位置。沿用已有组件和语言文件，在 src/lang/{zh-cn,zh-tw,en-us,ko-kr}.json 增加综合排序文案。
4. 执行 node --test tests/songListMerge.test.mjs、定向 ESLint、npm run build:renderer，检查交互及详情参数。自审目录、共享状态和调用方后派只读评审，记录验证边界。
