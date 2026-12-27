/* global modtools */
const INVOKE_TIMEOUT_MS = 20000;

function setOut(text) {
  const box = document.getElementById('out');
  if (box) box.textContent = text;
}

function withTimeout(promise, ms, label) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(label + ' 超时（' + Math.round(ms / 1000) + 's）。请确认已登录，且 Core 管道正常。')), ms);
    promise.then(
      (v) => { clearTimeout(t); resolve(v); },
      (e) => { clearTimeout(t); reject(e); }
    );
  });
}

function hostApi() {
  return window.ModPilot || window.modtools || null;
}

function invoke(call, args) {
  const api = hostApi();
  if (!api || typeof api.invoke !== 'function') {
    return Promise.reject(new Error('宿主桥接未注入（ModPilot/modtools 不可用）。请关闭面板后重新打开。'));
  }
  return withTimeout(api.invoke(call, args || {}), INVOKE_TIMEOUT_MS, call);
}

async function waitForBridge(ms) {
  const start = Date.now();
  while (!hostApi() || typeof hostApi().invoke !== 'function') {
    if (Date.now() - start > ms) {
      throw new Error('等待宿主桥接超时。请关闭面板再打开，或检查是否从「已安装」打开界面。');
    }
    await new Promise((r) => setTimeout(r, 40));
  }
}

async function refresh() {
  const btn = document.getElementById('run');
  if (btn) btn.disabled = true;
  setOut('加载中…');
  try {
    await waitForBridge(5000);
    const listed = await invoke('games.list', {});
    const games = listed.games || [];
    if (!games.length) {
      setOut('还没有添加游戏。请先到游戏管理里添加。');
      return;
    }
    const chunks = [];
    for (const game of games) {
      const [profiles, mods, launch] = await Promise.all([
        invoke('profiles.list', { game_id: game.id }),
        invoke('mods.list', { game_id: game.id }),
        invoke('launch.status', { game_id: game.id }),
      ]);
      const profileList = profiles.profiles || [];
      const modList = mods.mods || [];
      const enabled = modList.filter((m) => m.enabled).length;
      const active = profileList.find((p) => p.is_active);
      chunks.push(
        game.name +
          '\n  安装: ' + (game.install_path || '—') +
          '\n  档案: ' + profileList.length + '（当前 ' + (active ? active.name : '无') + '）' +
          '\n  Mod: ' + enabled + ' / ' + modList.length + ' 已启用' +
          '\n  启动: ' + (launch.running ? '运行中' : '未运行')
      );
    }
    setOut(chunks.join('\n\n'));
  } catch (err) {
    setOut(String(err && err.message ? err.message : err));
  } finally {
    if (btn) btn.disabled = false;
  }
}

document.getElementById('run').addEventListener('click', () => { void refresh(); });
void refresh();
