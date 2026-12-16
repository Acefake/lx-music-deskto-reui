# 首页猜你喜欢实施计划

依据 ../specs/2026-12-16-home-recommendations-design.md。沿用 Vue、Less、Node 内置测试，不新增依赖或听歌记录，不改动已有播放器和个人列表存储。不提交。下述视图路径相对 src/renderer/views。

1. 在 tests/homeRecommendations.test.mjs 用合成歌曲验证最近与收藏排序、歌手上限、排除已听和当前批次、热门补位及并发限制。运行 node --test tests/homeRecommendations.test.mjs 确认缺少模块，再实现 src/renderer/utils/homeRecommendations.js。用 artistSeeds(recent, favorites) 选取最多五人，loadSongs(seeds, fetchSongs, signal) 两路并发，pickBatch 按 4、3、2 配额及剩余候选补位。以 mergeChartTracks 和 artistNames 复用现有录音识别。重跑测试至通过。
2. Explore.vue 将已有榜单首屏请求的完整结果共享给 HomeRecommendations.vue，保留原榜单展示四首。组件只挂载在首页，通过 exploreShared.less 复用首页标题、操作按钮和榜单歌曲行样式。用 getListMusics(loveList.id) 和 recentTracks 读取偏好，切页丢弃迟到结果。按 720px、480px 内容宽度切换列数。在 src/lang/zh-cn.json、zh-tw.json、en-us.json、ko-kr.json 添加标题、操作和状态文本，保留其他未提交翻译。
3. 仅在主动播放时生成独立请求 ID，执行 await setTempList(id, [...list])，确认 tempListMeta.id 仍匹配后调用 playList(LIST_IDS.TEMP, index)。验证点歌、收藏、换批、空结果、失败重试和离开页面，检查换批不写队列。
4. 运行 node --test tests/*.test.mjs、定向 ESLint、npm run build:renderer 和 git diff --check，检查新组件和现有调用方，按只读评审结果修复。
