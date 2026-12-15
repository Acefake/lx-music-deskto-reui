# 桌面交付实施计划

1. 在 winMain/main.ts、App.vue、播放详情头部和渲染进程事件监听中应用 macOS 原生窗口、全屏同步与布局，保留 Windows、Linux 行为。
2. 在 .github/workflows/package-desktop.yml 使用 Node 22 和锁文件，显式执行项目 postinstall，复用 pack 脚本，核对版本和文件，上传只读构建产物。
3. 在独立临时目录执行 npm ci --ignore-scripts、npm run postinstall、npm run build 与 Windows 打包。运行 actionlint、npm run lint 和窗口分支检查，核对 SHA-256 与缺包失败。
4. 自审工作流、打包入口和原生窗口调用，独立评审后处理问题。
