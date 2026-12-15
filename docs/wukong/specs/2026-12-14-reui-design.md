# ReUI 桌面布局
|章节|使用方|
|---|---|
|界面|write-plan、run-plan|
|验收|ask-review|
## 界面
按确认的 HTML 展示左栏、搜索、分区导航和底部主题切换。按追加截图把顶部控制区改为半透明圆形端头，封面及元数据下置进度，歌词、队列及音量在右侧。复用现有播放状态和列表，不制造试听标记。首页山野横幅、在线歌单推荐、当前会话最近播放。网络失败时保留本地入口。
## 验收
核对主题、导航、高度、播放、进度、队列与黑胶详情。
按最新反馈，播放栏最终在整窗底部居中，弹层上开，导航完全透明，背景覆盖全窗。
最终位置以右侧内容区底部为准。透明侧栏可收起为图标，保存折叠偏好。侧栏右边和各导航分组均用细线分隔。
导航、分组和列表分隔线共用 1 物理像素、7% 主题前景色，文字透明度独立。音乐库提供独立歌单总览。
白色版参考 Apple Music 中国网页实测配色，纯白背景、黑色主控、88% 主文字、56% 次文字、5% 分隔线。
最近播放单栏，歌曲名歌手同排。详情工具、播放、窗口控制统一 Lucide。各曲目列表共用可见行封面，在缺图时显示音符。
输入框和建议浮层始终限制在侧栏内。折叠时搜索临时展开整栏，失焦恢复。
歌曲行与圆角封面悬停显示白色播放箭头。首页和歌单海报中心提供独立播放键，点击其余区域仍可进入详情。
移除全部歌曲序号及占位，当前歌曲以封面描边标示，保留播放、选择操作和原有顺序。


## Quick search

Centered search via sidebar or Ctrl+K with history, trends, tracks, related artists and playlists. Enter opens full results. Escape and backdrop dismiss. Compact quality badge.


## Native window

Use a frameless opaque window with custom controls, native resizing and no shadow gutter. Keep glass inside the client area. Both dialog backdrops are transparent.


## Home charts

Home shows four tracks each from the rising, new and hot charts between picks and recent tracks. Artwork and title play a track. Each heading opens the corresponding full chart.


## Home artists

Replace the home history preview with six popular artists. Preserve history in the sidebar and library. Link the heading to the directory and portraits to artist profiles.


## Qishui playback

Add Qishui as a built-in playback fallback for matching original recordings. Only use the local authenticated SodaServer and user-approved QR login. Never play a preview or a different artist automatically.

## 高音质来源

内置酷我与网易云增加 FLAC 首选档，接受真实 16 位及以上 FLAC。保留当前用户首选，播放可逐级降档，指定下载音质不降档。

## 播放音质
默认按音源能力选最高档，保留手动选择。底部歌名旁显示实际加载资源的音频头信息，24 位以上用苔绿高亮，未知时隐藏。

## YM Music 品牌
统一产品显示名称，保留上游署名、协议和应用标识。只有一个音源时隐藏选择行，存在自定义源时提供简短的自动切换选项。

移除汽水音乐登录、回退和启动脚本。保留普通音源重试，不触碰本机服务数据。
