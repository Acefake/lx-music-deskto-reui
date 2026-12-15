# 侧栏歌单管理实施计划

1. 在 src/renderer/components/layout/Toolbar/index.vue 接入 views/List/MyList/index.vue，移除 views/List/index.vue 的重复列表，保留选中记录。
2. 调整 MyList 下的 useEditList.ts、useDarg.ts、useMenu.js 和样式，复用已有菜单、对话框、列表服务，补齐 src/lang 下四种语言。
3. 用 ESLint、渲染进程构建及本地 Electron 操作验证新增、重命名、排序、移除、折叠与主题。仅清理测试创建的歌单。
