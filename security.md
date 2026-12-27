# 安全模型

管理员审核 **不能** 替代沙箱。

- 执行面在 WinUI WebView2，不跑 native DLL
- 文件 API 只允许登记根；junction/symlink 逃出被拒绝
- 游戏目录禁止写入可执行扩展名
- 插件不能启动任意进程。`bsa.list` / `bsa.unpack` 由管理器直接读取 `.bsa`，解包目录必须落在游戏或管理器数据目录里
- `loc.write` 只写汉化覆盖文件，并且要 `confirm: true` 才落盘
- `esp.write` 只在档案覆盖目录写一份新的中文插件，要 `confirm: true` 才落盘，不改原 ESP
- `ai_skill` 只能调用助手已有工具，不能因此跳出沙箱，也不能调用 `fs.read`
- 声明 `fs.saves`、`fs.install`、`fs.config` 或 `fs.mod_root` 后，对应的是整份目录
- 技能说明和工具结果会随助手回合交给模型服务商
- 市场上架包会扫描 zip 条目，含 exe/dll 直接拒收
- 本机「从文件夹加载」仅供开发，不会自动出现在市场
