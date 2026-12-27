# 发布与审核

1. 打包：zip 根目录或单层子目录含 `manifest.json`。
   - 可用资源管理器「压缩成 zip」、或 `Compress-Archive`；服务端已支持带 data descriptor 的 Windows zip。
   - 不要把整个上级目录打进去；解压后应能直接看到 `manifest.json`（或 `某文件夹/manifest.json`）。
2. 客户端顶栏「扩展 → 我的发布」上传 zip（需登录，并勾选开发者协议）。本机调试在「扩展 → 开发调试」从文件夹或 zip 加载，不会自动上架。请使用官方客户端，不要自行对接未公开的服务器接口。
3. 提交后待审；通过后出现在插件市场；也可能被拒绝或之后下架。
4. 同一 `manifest.id` 只能由原作者更新（再次上传会覆盖待审版本）。

官网说明：https://modtools.voregen.com/#/docs/plugins/publish
