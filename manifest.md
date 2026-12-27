# manifest.json

| 字段 | 说明 |
|---|---|
| `id` | 反向域名，小写 `[a-z0-9.-]`，须含 `.`，3～80 字符。全局唯一，绑定作者。 |
| `name` / `version` | 显示名与 semver 风格字符串 |
| `engines.modtools` | 最低管理器版本，例如 `>=0.1.0` |
| `main` | 可选脚本入口（面板内用 `<script>` 加载即可） |
| `kind` | `manager`（默认，沙箱插件）或 `ai_skill`（AI Skills） |
| `skills` | 仅 `ai_skill`。`{ id, name, description, instructions?, tools? }`，1～16 个。`id` 为 `[a-z0-9_-]`。`tools` 省略表示可调用全部助手工具 |
| `capabilities` | 见下表，安装时展示，Core 强制校验 |
| `ui.contributes.views` | `{ id, title, path }`，`path` 相对包根，如 `ui/index.html` |
| `ui.contributes.commands` | `{ id, title }` |
| `games` | 可选，仅某些游戏族显示（后续版本） |

## capabilities

- `games.read`
- `mods.read` / `launch.read`
- `profiles.read` / `profiles.write`
- `fs.mod_root` / `fs.install` / `fs.saves` / `fs.config`
- `ai.tools.call` — 仅 `kind: ai_skill`。面板可 `ai.tools.list` / `ai.tools.call`；助手对话里用 `ai.skill.invoke`
- `loc.read` — `loc.extract`、`esp.extract`、`bsa.list`
- `loc.write` — `loc.write`、`esp.write`（确认后才落盘）
- `bsa.unpack` — `bsa.unpack`，由管理器直接解包 `.bsa`

禁止：`fs.arbitrary`、`process.spawn`、默认联网。包内不得含 `.exe/.dll/.bat/.ps1` 等。
