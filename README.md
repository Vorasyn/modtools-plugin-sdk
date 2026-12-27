# ModPilot 管理器插件 SDK

给创作者用的 **示例、类型定义与规范源稿**。完整中文教程在官网：

- 文档：https://modtools.voregen.com/#/docs/plugins
- 开发者协议：https://modtools.voregen.com/#/legal/extension-developer
- 玩家使用须知：https://modtools.voregen.com/#/legal/extension-player

本目录适合单独推到 GitHub 公开仓（建议仓库名 `modtools-plugin-sdk`）。**不要**把整个 ModPilot 主工程公开。

示例与类型文件采用 [MIT License](LICENSE)。上架到 ModPilot 插件市场时，另须遵守客户端内的《管理器插件开发者协议》。

## 开发用什么

编辑器（VS Code / Cursor）写 HTML/CSS/JS（可选 TypeScript 编译成 JS）；用已安装的 ModPilot「扩展 → 开发调试」从文件夹或 zip 加载调试。上架请到「我的发布」上传 zip。侧载面板可按 F12 打开 WebView2 开发者工具。不需要 Visual Studio / 原生工具链。

管理器插件（`ext.*`）是 **网页扩展**，不是 Bethesda ESP/ESM 排序（那是 `profile.plugins.*`）。

## 流程

1. 按 [manifest.md](manifest.md) 建包，本机「扩展 → 开发者」从文件夹/zip 加载调试。AI Skill 见 [ai-skills.md](ai-skills.md)。
2. 用 [api.md](api.md) 调用沙箱 API，UI 见 [ui.md](ui.md)，安全见 [security.md](security.md)。
3. 打 zip → 客户端上传（须勾选开发者协议）→ 管理员审核通过后出现在市场。见 [publishing.md](publishing.md)。

## 示例

- [examples/game-overview](examples/game-overview/)：只读查看游戏、档案、启用 Mod、启动状态
- [examples/save-backup](examples/save-backup/)：把当前档案 saves 备份到插件私有 data
- [examples/skyrim-ini-editor](examples/skyrim-ini-editor/)：编辑 `Documents\My Games\Skyrim` 下的 `Skyrim.ini` / `SkyrimPrefs.ini`
- [examples/skyrim-localize](examples/skyrim-localize/)：读取上古卷轴 Mod 的英文语言文本，确认后写成中文覆盖；也可由 AI 助手调用

TypeScript 类型：[typings/modtools.d.ts](typings/modtools.d.ts)。

## 推到 GitHub（维护者）

```bash
# 在空目录初始化公开仓后，只拷贝本目录内容：
# LICENSE README.md *.md examples/ typings/
git init
git add .
git commit -m "Initial ModPilot manager plugin SDK"
# 在 GitHub 创建公开仓后：
git remote add origin git@github.com:<your-org>/modtools-plugin-sdk.git
git push -u origin main
```

创建仓后，把官网 `voregen-ModPilot-website/src/config.ts` 里的 `PLUGIN_SDK_REPO_URL` 改成真实地址。
