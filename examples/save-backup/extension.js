/* global ModPilot, modtools */
function hostApi() {
  return window.ModPilot || window.modtools || null;
}

async function backup() {
  const log = document.getElementById('log');
  try {
    const api = hostApi();
    if (!api || typeof api.invoke !== 'function') {
      throw new Error('宿主桥接未注入（ModPilot/modtools 不可用）');
    }
    const games = await api.invoke('games.list', {});
    const game = (games.games || [])[0];
    if (!game) {
      log.textContent = '请先在管理器中添加游戏。';
      return;
    }
    const listed = await api.invoke('fs.list', { root: 'saves', game_id: game.id, path: '' });
    const entries = listed.entries || [];
    let copied = 0;
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    await api.invoke('fs.mkdir', { root: 'data', path: stamp });
    for (const item of entries) {
      if (item.kind !== 'file') continue;
      const file = await api.invoke('fs.read', { root: 'saves', game_id: game.id, path: item.name });
      await api.invoke('fs.write', {
        root: 'data',
        path: stamp + '/' + item.name,
        text: file.encoding === 'utf8' ? file.text : undefined,
        data: file.encoding === 'base64' ? file.data : undefined,
      });
      copied += 1;
    }
    log.textContent = '已备份 ' + copied + ' 个存档文件到插件私有 data/' + stamp;
  } catch (err) {
    log.textContent = String(err && err.message ? err.message : err);
  }
}

document.getElementById('run').addEventListener('click', backup);
