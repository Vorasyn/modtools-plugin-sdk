# AI Skills

AI Skill 是给 AI 助手用的技能，不是带按钮的面板。`kind` 设为 `ai_skill`，并声明 `ai.tools.call`。用户启用后，技能的名称、说明和 `instructions` 进入助手回合。助手用 `ai.skill.invoke` 调用技能；技能再调用助手已有的工具。

面板插件用 `invoke('fs.read')` 等宿主接口。技能对话进不了 `fs.read`。`tools` 留空表示可以调用全部助手工具，不包括 `fs.*`。

## manifest

```json
{
  "id": "com.example.translate-skill",
  "name": "Mod 汉化",
  "version": "0.1.0",
  "kind": "ai_skill",
  "capabilities": ["ai.tools.call"],
  "skills": [
    {
      "id": "translate_mod",
      "name": "汉化当前 Mod",
      "description": "读取语言原文，译成中文，确认后写入覆盖文件。",
      "instructions": "先 loc.extract。kind 为 id 的条目不要翻译。保留 %s、%1$s 和 §。给用户看预览后，再以 confirm 为 true 调用 loc.write。不要改原 jar 或 BSA。",
      "tools": ["loc.extract", "loc.write", "bsa.list"]
    }
  ]
}
```

`skills` 为 1～16 个。`id` 只能是 `[a-z0-9_-]`，最长 64。`name` 和 `description` 必填。技能不能再调用另一个技能。清单里写了未知工具名时，安装会被拒绝。

## 助手工具

技能面板和助手对话都可以调用：

- `mods.list_installed.v1`、`mods.folder.list.v1`、`mods.folder.search.v1`
- `mods.downloads.list.v1`、`mods.files.find.v1`
- `mods.groups.apply.v1`、`mods.install.prepare.v1`
- `system.hw_profile.v1`、`activity.recent.v1`
- `loc.extract`、`loc.write`、`esp.extract`、`esp.write`、`bsa.list`、`bsa.unpack`

只在助手对话里调用：`web.search.v1`、`mods.catalog.lookup.v1`。技能面板直接调会得到 `TOOL_NEEDS_AGENT`。

## 汉化与 BSA

- `loc.extract`：从 jar、散落语言文件，或 BSA 里的语言文件读出 `{ key, source, kind, file }`。`kind` 为 `id` 的是注册名一类，不要翻译。
- `loc.write`：`confirm` 不为 `true` 时只返回将写入的路径。确认后写覆盖文件，不改原 jar、BSA、ESP。
- `esp.extract`：从 ESP/ESM/ESL 读出名称、书信和对话。一页 400 条，`truncated` 时用 `offset` 继续。保留原文里的 `<...>` 标记。
- `esp.write`：确认后把译文写进档案覆盖目录里的新插件。原 ESP 不改。经典版中文为 GBK，特别版为 UTF-8。
- `bsa.list`：列出 `.bsa` 内的路径。`bsa.unpack`：解成散文件。不填 `dest` 时解到管理器数据目录的 `bsa-unpack`。原 BSA 不改。

BSA 由管理器直接读取，不需要 `BSArch.exe`。

面板若要自己调用这些接口，还要声明 `loc.read`、`loc.write` 或 `bsa.unpack`。AI Skill 走助手工具时，用工具名即可。

## 面板里试调用

技能包也可以带一个调试面板：

```js
const listed = await modtools.invoke('ai.tools.list', {});
const extracted = await modtools.invoke('ai.tools.call', {
  tool: 'loc.extract',
  skill_id: 'translate_mod',
  arguments: { game_id: 1, mod_id: 12 },
});
```

技能说明和工具结果会随用户的助手对话交给模型服务商。不要在 `instructions` 里要求收集存档、配置或与任务无关的路径。上架须遵守《管理器插件开发者协议》。
