# 市场上架文案（上传时粘贴）

客户端：**扩展 → 开发者 → 上传到市场…**

## 一句话简介

可视化编辑《上古卷轴5》Skyrim.ini / SkyrimPrefs.ini（常用与全部键分组，保存前自动备份）。

## 详细说明

【功能】
在 ModPilot 内编辑 Documents\My Games\Skyrim（SE 为 Skyrim Special Edition）下的 Skyrim.ini 与 SkyrimPrefs.ini。
- 常用项置顶：分辨率、全屏/无边框、画质、HUD、存档、音量等
- 不常用项按 INI 小节折叠，覆盖文件中全部键
- 提供「修复显示」（无边框 1920×1080）降低独占全屏分辨率不兼容导致的启动失败
- 保存前备份到插件私有 data 目录

【所需权限】
- games.read：识别本机已添加的 Skyrim / Enderal
- fs.config：读写已知配置目录（My Games / LocalAppData 下对应游戏文件夹）
本插件不会联网、不会启动外部程序、不会修改 Mod 启用状态或 ESP 加载顺序。

【使用注意】
- 修改前请关闭游戏；错误的独占全屏分辨率可能导致 “Failed to initialize renderer”
- 异形屏请优先使用无边框窗口
- uGridsToLoad 等为高危项，请谨慎修改
- 备份在插件 data/backup；重要存档请另做常规备份

【声明】
本扩展由创作者提供，经平台审核与沙箱降低风险，不构成官方对游戏兼容性或安全性的保证。
使用本扩展修改配置所导致的启动失败、画质异常、存档问题等，需自行承担；可通过备份还原或使用「修复显示」。
继续使用即表示你知悉上述风险。请同时遵守 ModPilot《管理器插件使用须知》。
