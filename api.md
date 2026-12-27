# 宿主 API

面板里通过 `window.ModPilot.invoke(call, args)` 调用（兼容别名 `window.modtools`）。宿主按插件已声明的 capability 放行。

## 领域

- `games.list` / `games.get` `{ game_id }` — 不含账号 token
- `mods.list` `{ game_id }` — 当前活动档案
- `launch.status` `{ game_id }`
- `profiles.list` `{ game_id }`
- `profiles.create` `{ game_id, name, mod_root?, saves_dir? }`
- `profiles.rename` `{ profile_id, name, ... }`
- `profiles.activate` / `profiles.delete` `{ profile_id }`

## 文件

`root`：`mod`（档案 mod 根）、`install`（游戏安装目录）、`saves`、`config`（已知 `%LOCALAPPDATA%\<Game>` 与 `Documents\My Games\<Game>`，用 `config_index` 选择）、`data`（插件私有目录，无需额外 capability）。

- `fs.roots` `{ game_id }`
- `fs.list` `{ root, path, game_id?, profile_id?, config_index? }`
- `fs.read` 返回 `{ encoding: 'utf8'|'base64', text?, data?, size }`，上限 256 KiB
- `fs.write` `{ text }` 或 `{ data: base64 }`，禁止写入 exe/dll/bat/ps1 等，上限 32 MiB
- `fs.mkdir` / `fs.remove`

路径必须是相对路径，禁止 `..`、绝对盘符、UNC。

## AI Skills

完整步骤、manifest 示例和工具名单见 [ai-skills.md](ai-skills.md)。

`kind` 为 `ai_skill` 且声明 `ai.tools.call` 时：

- `ai.tools.list` — 本技能允许调用的助手工具
- `ai.tools.call` `{ tool, arguments?, game_id?, skill_id? }` — 调用助手的本地工具。联网搜索和资料库查询只能由助手在对话中通过 `ai.skill.invoke` 调用

已启用的技能会放进助手回合的 `local_context.ai_skills`。同一份上下文里的 `desktop_tools` 列出助手能在本机执行的工具，其中包括下面的汉化工具。助手调用：

`ai.skill.invoke`，参数 `{ extension_id?, skill_id, tool?, arguments? }`。不带 `tool` 时返回技能说明和允许的工具名。

## 汉化与 BSA

助手和 AI Skill 可以直接调用这些工具。插件面板用同样的名字，但要声明上面的 capability。

- `loc.extract` `{ game_id, mod_id? | folder_name? | path }` — 只读。从 jar、语言文件，或 BSA 抽出 `{ key, source, kind, file }`。`kind: "id"` 的是注册名一类，不要翻译。
- `loc.write` `{ game_id, mod_id?, confirm, pack_format?, entries: [{ key, text, file, source? }] }` — `confirm` 不为 true 时只返回将写入的路径。确认后写覆盖文件，不改原 jar / BSA / ESP。
- `esp.extract` `{ game_id, mod_id? | folder_name? | path, offset?, limit? }` — 只读。从 ESP/ESM/ESL 抽出名称、书信和对话。一页最多 400 条；`truncated` 为 true 时增大 `offset` 再读。贴图路径和编辑器 ID 不会出现。插件若已把文本放进字符串表，改用 `loc.extract`。
- `esp.write` `{ game_id, mod_id?, confirm, entries: [{ key, text, file, source? }] }` — `confirm` 不为 true 时只返回将写入的路径。确认后在档案覆盖目录写一份新的中文插件，原 ESP 不改。经典版按 GBK 编码，特别版按 UTF-8。多次写入会叠在同一份中文插件上。
- `bsa.list` `{ game_id, path }` — 列出 `.bsa` 内的路径。
- `bsa.unpack` `{ game_id, path, dest? }` — 把 `.bsa` 解到散文件。不填 dest 时解到管理器数据目录。

BSA 由管理器直接读取和解包，不需要 `BSArch.exe`。原 BSA 不被改写。原 ESP 只读。
