# 实施与验证
1. 从已确认的 note.png 导出 resources/icons 的 PNG、ICO、ICNS，核对各档尺寸和透明度。主窗口加载同源图标。
2. 从 SettingBasic.vue 删除两组控件、尺寸监听和关联数据。在 defaultSetting.ts 调整默认值，在主进程初始化旧设置时恢复标准值。
3. 运行 npm run lint，检查开发客户端的启动尺寸、设置页、缩放及图标，复核现有打包配置。
