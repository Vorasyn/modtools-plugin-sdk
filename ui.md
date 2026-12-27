# UI 贡献

启用的插件若声明 `ui.contributes.views`，可在「扩展 → 已安装」里打开隔离 WebView2 面板。

- 宿主只加载插件包内页面，禁止任意导航到外站
- 无 Node、无系统文件直访
- 与宿主通信只能使用 `ModPilot.invoke`（兼容 `modtools.invoke`）

```html
<button id="run">跑</button>
<script>
  document.getElementById('run').onclick = async () => {
    const api = window.ModPilot || window.modtools;
    const games = await api.invoke('games.list', {});
    console.log(games);
  };
</script>
```
