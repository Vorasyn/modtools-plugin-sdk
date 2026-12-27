/* global ModPilot, modtools */
const INVOKE_TIMEOUT_MS = 120000;

const state = {
  games: [],
  mods: [],
  rows: [],
  family: '',
};

function hostApi() {
  return window.ModPilot || window.modtools || null;
}

function withTimeout(promise, ms, label) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(label + ' 超时。'));
    }, ms);
    promise.then(
      (value) => { clearTimeout(timer); resolve(value); },
      (error) => { clearTimeout(timer); reject(error); }
    );
  });
}

function invoke(call, args) {
  const api = hostApi();
  if (!api || typeof api.invoke !== 'function') {
    return Promise.reject(new Error('宿主桥接未注入。请关闭面板后重新打开。'));
  }
  return withTimeout(api.invoke(call, args || {}), INVOKE_TIMEOUT_MS, call);
}

async function waitForBridge(ms) {
  const start = Date.now();
  while (!hostApi() || typeof hostApi().invoke !== 'function') {
    if (Date.now() - start > ms) throw new Error('等待宿主桥接超时。');
    await new Promise((resolve) => setTimeout(resolve, 40));
  }
}

function setStatus(text, kind) {
  const box = document.getElementById('status');
  box.textContent = text;
  box.className = kind || '';
}

function looksLikeElderScrolls(game) {
  const blob = [game.name, game.category_slug, game.category_name].filter(Boolean).join(' ').toLowerCase();
  return blob.includes('skyrim') || blob.includes('oblivion') || blob.includes('enderal')
    || (game.name || '').includes('上古卷轴') || (game.name || '').includes('天际') || (game.name || '').includes('末日');
}

function selectedGameId() {
  return Number(document.getElementById('game').value || 0);
}

function selectedModId() {
  return Number(document.getElementById('mod').value || 0);
}

function fillSelect(el, items, labelOf, empty) {
  el.replaceChildren();
  if (!items.length) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = empty;
    el.appendChild(option);
    return;
  }
  for (const item of items) {
    const option = document.createElement('option');
    option.value = String(item.id);
    option.textContent = labelOf(item);
    el.appendChild(option);
  }
}

async function loadMods() {
  const gameId = selectedGameId();
  state.mods = [];
  if (!gameId) {
    fillSelect(document.getElementById('mod'), [], null, '没有 Mod');
    return;
  }
  const listed = await invoke('mods.list', { game_id: gameId });
  state.mods = listed.mods || [];
  fillSelect(
    document.getElementById('mod'),
    state.mods,
    (mod) => (mod.enabled ? '' : '（未启用）') + (mod.display_name || mod.folder_name || ('#' + mod.id)),
    '这个档案里没有 Mod'
  );
}

async function loadGames() {
  setStatus('正在读取游戏…');
  const listed = await invoke('games.list', {});
  const games = listed.games || [];
  state.games = games.slice().sort((a, b) => Number(looksLikeElderScrolls(b)) - Number(looksLikeElderScrolls(a)));
  fillSelect(
    document.getElementById('game'),
    state.games,
    (game) => (looksLikeElderScrolls(game) ? '' : '（非上古卷轴）') + game.name,
    '还没有添加游戏'
  );
  await loadMods();
  const current = state.games.find((game) => game.id === selectedGameId());
  if (!current) setStatus('请先在游戏管理里添加上古卷轴。');
  else if (!looksLikeElderScrolls(current)) setStatus('当前游戏不像上古卷轴。写入格式按天际的译文覆盖处理。', 'warn');
  else setStatus('选择一个 Mod，然后读取原文。语言文件和 ESP 里的文本都会读取。');
}

function renderTable() {
  const host = document.getElementById('table');
  const query = (document.getElementById('filter').value || '').trim().toLowerCase();
  host.replaceChildren();
  if (!state.rows.length) return;
  const table = document.createElement('table');
  const head = document.createElement('tr');
  for (const label of ['键', '原文', '译文']) {
    const th = document.createElement('th');
    th.textContent = label;
    head.appendChild(th);
  }
  const thead = document.createElement('thead');
  thead.appendChild(head);
  table.appendChild(thead);
  const body = document.createElement('tbody');
  for (const row of state.rows) {
    const hay = (row.key + '\n' + row.source).toLowerCase();
    if (query && !hay.includes(query)) continue;
    const tr = document.createElement('tr');
    if (row.kind === 'id') tr.className = 'skip';
    const keyCell = document.createElement('td');
    const key = document.createElement('div');
    key.className = 'key';
    key.textContent = row.key;
    keyCell.appendChild(key);
    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = row.kind === 'id' ? '注册名，不写入' : row.file;
    keyCell.appendChild(meta);
    const srcCell = document.createElement('td');
    srcCell.className = 'src';
    srcCell.textContent = row.source;
    const editCell = document.createElement('td');
    if (row.kind === 'id') {
      editCell.textContent = '跳过';
    } else {
      const area = document.createElement('textarea');
      area.value = row.text;
      area.addEventListener('input', () => { row.text = area.value; });
      editCell.appendChild(area);
    }
    tr.append(keyCell, srcCell, editCell);
    body.appendChild(tr);
  }
  table.appendChild(body);
  host.appendChild(table);
}

function writableEntries() {
  return state.rows
    .filter((row) => row.kind !== 'id' && row.text.trim())
    .map((row) => ({
      key: row.key,
      text: row.text.trim(),
      file: row.file,
      source: row.source,
      kind: 'text',
    }));
}

function isPluginFile(file) {
  const name = String(file || '').toLowerCase();
  return name.endsWith('.esp') || name.endsWith('.esm') || name.endsWith('.esl');
}

function mapEntries(entries) {
  return (entries || []).map((entry) => ({
    key: entry.key || '',
    source: entry.source || '',
    file: entry.file || '',
    kind: entry.kind || 'text',
    text: '',
  }));
}

async function readPlugins(gameId, modId) {
  const entries = [];
  const notes = [];
  let truncated = false;
  let offset = 0;
  try {
    for (let page = 0; page < 20; page++) {
      const data = await invoke('esp.extract', { game_id: gameId, mod_id: modId, offset: offset });
      const batch = data.entries || [];
      entries.push.apply(entries, batch);
      if (page === 0) notes.push.apply(notes, data.notes || []);
      truncated = !!data.truncated;
      if (!truncated || !batch.length) break;
      offset = (data.offset || 0) + batch.length;
    }
  } catch (error) {
    notes.push(String(error && error.message ? error.message : error));
  }
  return { entries: entries, notes: notes, truncated: truncated };
}

async function extract() {
  const gameId = selectedGameId();
  const modId = selectedModId();
  if (!gameId || !modId) {
    setStatus('请先选择游戏和 Mod。', 'warn');
    return;
  }
  document.getElementById('extract').disabled = true;
  setStatus('正在读取语言文本和插件…');
  try {
    const data = await invoke('loc.extract', { game_id: gameId, mod_id: modId });
    const plugins = await readPlugins(gameId, modId);
    state.family = data.family || '';
    state.rows = mapEntries(data.entries).concat(mapEntries(plugins.entries));
    const langCount = (data.entries || []).length;
    const notes = []
      .concat(data.notes || [])
      .concat(plugins.notes || [])
      .filter((note) => {
        if (plugins.entries.length && note.indexOf('没有找到语言文件') >= 0) return false;
        if (langCount && note.indexOf('没有找到 ESP') >= 0) return false;
        return true;
      })
      .join(' ');
    const translatable = state.rows.filter((row) => row.kind !== 'id').length;
    let message = '读到 ' + state.rows.length + ' 条，其中可翻译 ' + translatable + ' 条。';
    if (data.truncated || plugins.truncated) message += ' 后面的条目这次被截断了。';
    if (state.family && state.family !== 'skyrim') message += ' 当前识别为 ' + state.family + '，覆盖文件仍按天际格式写。';
    if (notes) message += ' ' + notes;
    setStatus(message, 'ok');
    document.getElementById('preview').disabled = translatable === 0;
    document.getElementById('write').disabled = translatable === 0;
    renderTable();
  } catch (error) {
    setStatus(String(error && error.message ? error.message : error), 'warn');
  } finally {
    document.getElementById('extract').disabled = false;
  }
}

async function writeOverlay(confirm) {
  const entries = writableEntries();
  if (!entries.length) {
    setStatus('请先在「译文」里填写要写入的中文。', 'warn');
    return;
  }
  const button = document.getElementById(confirm ? 'write' : 'preview');
  button.disabled = true;
  setStatus(confirm ? '正在写入覆盖文件…' : '正在计算将写入的路径…');
  const lang = entries.filter((entry) => !isPluginFile(entry.file));
  const plugins = entries.filter((entry) => isPluginFile(entry.file));
  const files = [];
  let written = false;
  let hinted = '';
  try {
    const calls = [];
    if (lang.length) calls.push(['loc.write', lang]);
    if (plugins.length) calls.push(['esp.write', plugins]);
    for (let i = 0; i < calls.length; i++) {
      const data = await invoke(calls[i][0], {
        game_id: selectedGameId(),
        mod_id: selectedModId(),
        confirm: confirm,
        entries: calls[i][1],
      });
      files.push.apply(files, data.files || []);
      written = written || !!data.written;
      if (data.hint) hinted = data.hint;
    }
    if (written) setStatus('已写入 ' + files.length + ' 个覆盖文件：\n' + files.join('\n'), 'ok');
    else setStatus('尚未写入。确认后将写到：\n' + files.join('\n') + (hinted ? '\n' + hinted : ''), 'warn');
  } catch (error) {
    const prefix = files.length ? '已处理：\n' + files.join('\n') + '\n' : '';
    setStatus(prefix + String(error && error.message ? error.message : error), 'warn');
  } finally {
    button.disabled = false;
  }
}

document.getElementById('game').addEventListener('change', () => {
  void loadMods().catch((error) => setStatus(String(error && error.message ? error.message : error), 'warn'));
});
document.getElementById('extract').addEventListener('click', () => { void extract(); });
document.getElementById('preview').addEventListener('click', () => { void writeOverlay(false); });
document.getElementById('write').addEventListener('click', () => { void writeOverlay(true); });
document.getElementById('filter').addEventListener('input', renderTable);

void (async () => {
  try {
    await waitForBridge(5000);
    await loadGames();
  } catch (error) {
    setStatus(String(error && error.message ? error.message : error), 'warn');
  }
})();
