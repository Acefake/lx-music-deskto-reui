# 统一打包与标签发布实施计划

1. 为 package-desktop.yml 加入 master、beta 和版本标签推送触发，限定 win32-x64 与 darwin-arm64。
2. 移除 release.yml 和 beta-pack.yml，在统一工作流内校验版本与产物，只有标签推送能创建 Release。
3. 用 actionlint、模拟产物和脚本断言验证，再复核工作流。提交并推送 master 与 v1.0.0，核实 GitHub 运行和发布结果。
