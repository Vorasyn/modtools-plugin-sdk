/* global modtools */
(function () {
  const INVOKE_TIMEOUT_MS = 20000;
  const TARGET_FILES = {
    prefs: ['SkyrimPrefs.ini', 'skyrimprefs.ini'],
    ini: ['Skyrim.ini', 'Skyrim.INI', 'skyrim.ini'],
  };

  /** @type {{ gameId: number, configIndex: number, path: string, prefsName: string, iniName: string } | null} */
  let ctx = null;
  /** @type {{ prefs: FileState, ini: FileState }} */
  let files = {
    prefs: emptyFile(),
    ini: emptyFile(),
  };
  let activeTab = 'prefs-form';

  const RES_PRESETS = [
    { w: 1280, h: 720, label: '1280 × 720' },
    { w: 1366, h: 768, label: '1366 × 768' },
    { w: 1600, h: 900, label: '1600 × 900' },
    { w: 1920, h: 1080, label: '1920 × 1080（推荐）' },
    { w: 1920, h: 1200, label: '1920 × 1200' },
    { w: 2560, h: 1440, label: '2560 × 1440' },
    { w: 2560, h: 1600, label: '2560 × 1600' },
    { w: 3840, h: 2160, label: '3840 × 2160' },
  ];

  /** Ordered common Prefs keys (visual first). */
  const COMMON_PREFS = [
    { section: 'Display', key: '__resolution__', type: 'resolution', label: '分辨率' },
    { section: 'Display', key: 'bFull Screen', label: '独占全屏（分辨率须显示器支持）' },
    { section: 'Display', key: 'bBorderless', label: '无边框窗口（推荐）' },
    { section: 'Display', key: 'iPresentInterval', label: '垂直同步 (PresentInterval)' },
    { section: 'Display', key: 'iMultiSample', label: '多重采样 MSAA' },
    { section: 'Display', key: 'iMaxAnisotropy', label: '各向异性过滤' },
    { section: 'Display', key: 'bFXAAEnabled', label: 'FXAA' },
    { section: 'Display', key: 'fGamma', label: 'Gamma' },
    { section: 'Display', key: 'fShadowDistance', label: '阴影距离' },
    { section: 'Display', key: 'iShadowMapResolution', label: '阴影贴图分辨率' },
    { section: 'Display', key: 'bDrawShadows', label: '绘制阴影' },
    { section: 'Display', key: 'bTreesReceiveShadows', label: '树木接收阴影' },
    { section: 'Display', key: 'bDrawLandShadows', label: '地形阴影' },
    { section: 'Imagespace', key: 'bDoDepthOfField', label: '景深' },
    { section: 'Imagespace', key: 'iRadialBlurLevel', label: '径向模糊等级' },
    { section: 'MAIN', key: 'bCrosshairEnabled', label: '准星' },
    { section: 'MAIN', key: 'fHUDOpacity', label: 'HUD 不透明度' },
    { section: 'MAIN', key: 'bGamepadEnable', label: '启用手柄' },
    { section: 'Interface', key: 'bShowCompass', label: '罗盘' },
    { section: 'Interface', key: 'bDialogueSubtitles', label: '对话字幕' },
    { section: 'Interface', key: 'bGeneralSubtitles', label: '一般字幕' },
    { section: 'Interface', key: 'fMouseCursorSpeed', label: '鼠标指针速度' },
    { section: 'GamePlay', key: 'iDifficulty', label: '难度 (0–5)' },
    { section: 'GamePlay', key: 'bShowQuestMarkers', label: '任务标记' },
    { section: 'GamePlay', key: 'bShowFloatingQuestMarkers', label: '浮动任务标记' },
    { section: 'Controls', key: 'fMouseHeadingSensitivity', label: '鼠标转向灵敏度' },
    { section: 'Controls', key: 'bAlwaysRunByDefault', label: '默认跑步' },
    { section: 'Controls', key: 'bInvertYValues', label: '反转 Y 轴' },
    { section: 'Controls', key: 'bGamePadRumble', label: '手柄震动' },
    { section: 'MAIN', key: 'bSaveOnPause', label: '暂停时自动存档' },
    { section: 'MAIN', key: 'bSaveOnTravel', label: '旅行时自动存档' },
    { section: 'MAIN', key: 'bSaveOnWait', label: '等待时自动存档' },
    { section: 'MAIN', key: 'bSaveOnRest', label: '休息时自动存档' },
    { section: 'SaveGame', key: 'fAutosaveEveryXMins', label: '定时自动存档（分钟）' },
    { section: 'AudioMenu', key: 'fAudioMasterVolume', label: '主音量' },
    { section: 'Grass', key: 'fGrassStartFadeDistance', label: '草地淡出距离' },
    { section: 'LOD', key: 'fLODFadeOutMultObjects', label: '物体 LOD 倍数' },
    { section: 'LOD', key: 'fLODFadeOutMultActors', label: '角色 LOD 倍数' },
    { section: 'LOD', key: 'fLODFadeOutMultItems', label: '物品 LOD 倍数' },
    { section: 'Water', key: 'bUseWaterReflections', label: '水面反射' },
    { section: 'BlurShaderHDR', key: 'bDoHighDynamicRange', label: 'HDR' },
    { section: 'Launcher', key: 'bEnableFileSelection', label: '启动器允许选 Mod 文件' },
  ];

  /** Ordered common Skyrim.ini keys. */
  const COMMON_INI = [
    { section: 'General', key: 'sLanguage', label: '语言' },
    { section: 'General', key: 'uExterior Cell Buffer', label: '外部 Cell 缓冲' },
    { section: 'General', key: 'uGridsToLoad', label: 'uGridsToLoad（高危）' },
    { section: 'General', key: 'bBorderRegionsEnabled', label: '边界区域' },
    { section: 'Display', key: 'fDefaultWorldFOV', label: '第三人称 FOV' },
    { section: 'Display', key: 'fDefault1stPersonFOV', label: '第一人称 FOV' },
    { section: 'Display', key: 'iPresentInterval', label: 'PresentInterval / VSync' },
    { section: 'Display', key: 'bAllowScreenshot', label: '允许截图' },
    { section: 'Display', key: 'iShadowMapResolutionPrimary', label: '主阴影分辨率' },
    { section: 'Archive', key: 'bInvalidateOlderFiles', label: '失效旧 BSA（Mod 常用）' },
    { section: 'Archive', key: 'sResourceArchiveList', label: '资源 BSA 列表 1' },
    { section: 'Archive', key: 'sResourceArchiveList2', label: '资源 BSA 列表 2' },
    { section: 'Papyrus', key: 'fPostLoadUpdateTimeMS', label: 'PostLoadUpdateTimeMS' },
    { section: 'Papyrus', key: 'bEnableLogging', label: '脚本日志' },
    { section: 'Papyrus', key: 'bEnableTrace', label: '脚本 Trace' },
    { section: 'Papyrus', key: 'bLoadDebugInformation', label: '加载调试信息' },
    { section: 'Combat', key: 'f1PArrowTiltUpAngle', label: '第一人称箭矢仰角' },
    { section: 'Combat', key: 'f3PArrowTiltUpAngle', label: '第三人称箭矢仰角' },
    { section: 'Water', key: 'bReflectLODObjects', label: '水面反射 LOD 物体' },
    { section: 'Water', key: 'bReflectLODLand', label: '水面反射 LOD 地形' },
    { section: 'Water', key: 'bReflectSky', label: '水面反射天空' },
    { section: 'Water', key: 'bReflectLODTrees', label: '水面反射 LOD 树木' },
    { section: 'Grass', key: 'bAllowCreateGrass', label: '允许生成草地' },
    { section: 'Launcher', key: 'bEnableFileSelection', label: '启动器允许选文件' },
  ];

  const EXTRA_LABELS = {
    'Display|fShadowBiasScale': '阴影偏移',
    'Display|fInteriorShadowDistance': '室内阴影距离',
    'Display|iBlurDeferredShadowMask': '延迟阴影模糊',
    'Display|bFloatPointRenderTarget': '浮点渲染目标',
    'Display|iShadowMaskQuarter': '阴影遮罩四分',
    'Display|fLeafAnimDampenDistEnd': '树叶动画衰减终点',
    'Display|fLeafAnimDampenDistStart': '树叶动画衰减起点',
    'Display|fTreesMidLODSwitchDist': '树木中 LOD 切换距离',
    'Display|iShadowFilter': '阴影过滤',
    'Display|bShadowsOnGrass': '草地阴影',
    'Display|fDecalLOD1': '贴花 LOD1',
    'Display|fDecalLOD2': '贴花 LOD2',
    'Display|fSpecularLODStartFade': '高光 LOD 淡出',
    'Display|fShadowLODStartFade': '阴影 LOD 淡出',
    'Display|fLightLODStartFade': '灯光 LOD 淡出',
    'Display|iTexMipMapMinimum': '纹理 Mip 最小',
    'Display|iTexMipMapSkip': '跳过纹理 Mip',
    'Display|bTransparencyMultisampling': '透明多重采样',
    'Display|iWaterMultiSamples': '水面多重采样',
    'Display|bDeferredShadows': '延迟阴影',
    'Display|iShadowMode': '阴影模式',
    'Display|fMeshLODFadePercentDefault': '网格 LOD 淡出百分比',
    'Display|fMeshLODFadeBoundDefault': '网格 LOD 淡出 Bound',
    'Display|fMeshLODLevel1FadeDist': '网格 LOD1 淡出距离',
    'Display|fMeshLODLevel2FadeDist': '网格 LOD2 淡出距离',
    'Display|fMeshLODLevel1FadeTreeDistance': '树木 LOD1 淡出',
    'Display|fMeshLODLevel2FadeTreeDistance': '树木 LOD2 淡出',
    'Display|iScreenShotIndex': '截图序号',
    'Display|bShadowMaskZPrepass': '阴影遮罩 Z Prepass',
    'Display|bMainZPrepass': '主 Z Prepass',
    'Display|iMaxSkinDecalsPerFrame': '每帧最大皮肤贴花',
    'Display|iMaxDecalsPerFrame': '每帧最大贴花',
    'Display|sD3DDevice': 'D3D 设备名',
    'Display|iAdapter': '显卡适配器索引',
    'Display|fShadowLODMaxStartFade': '阴影 LOD 最大起始淡出',
    'Display|fSpecularLODMaxStartFade': '高光 LOD 最大起始淡出',
    'Display|fLightLODMaxStartFade': '灯光 LOD 最大起始淡出',
    'Grass|b30GrassVS': '草地 VS',
    'Grass|fGrassMaxStartFadeDistance': '草地最大淡出',
    'Grass|fGrassMinStartFadeDistance': '草地最小淡出',
    'Grass|bAllowLoadGrass': '允许加载草地',
    'Water|iWaterReflectHeight': '水面反射高度',
    'Water|iWaterReflectWidth': '水面反射宽度',
    'Water|bUseWaterDisplacements': '水面置换',
    'Water|bUseWaterRefractions': '水面折射',
    'Water|bUseWaterDepth': '水面深度',
    'MAIN|fSkyCellRefFadeDistance': '天空 Cell 引用淡出',
    'Controls|bUseKinect': 'Kinect',
    'Controls|fGamepadHeadingSensitivity': '手柄转向灵敏度',
    'Controls|bMouseAcceleration': '鼠标加速',
    'Particles|iMaxDesired': '最大粒子数',
    'Clouds|fCloudLevel0Distance': '云层 0 距离',
    'Clouds|fCloudLevel1Distance': '云层 1 距离',
    'Clouds|fCloudLevel2Distance': '云层 2 距离',
    'Clouds|fCloudNearFadeDistance': '近云淡出',
    'General|iStoryManagerLoggingEvent': '故事管理器日志事件',
    'General|bEnableStoryManagerLogging': '故事管理器日志',
    'TerrainManager|fTreeLoadDistance': '树木加载距离',
    'TerrainManager|fBlockMaximumDistance': '地形块最大距离',
    'TerrainManager|fBlockLevel0Distance': '地形块 L0 距离',
    'TerrainManager|fBlockLevel1Distance': '地形块 L1 距离',
    'TerrainManager|fSplitDistanceMult': '地形分割距离倍数',
    'TerrainManager|bShowLODInEditor': '编辑器显示 LOD',
    'Trees|bRenderSkinnedTrees': '蒙皮树木渲染',
    'Trees|uiMaxSkinnedTreesToRender': '最大蒙皮树木数',
    'Decals|uMaxDecals': '最大贴花',
    'Decals|bDecals': '启用贴花',
    'Decals|bSkinnedDecals': '蒙皮贴花',
    'Decals|uMaxSkinDecals': '最大皮肤贴花',
    'Decals|uMaxSkinDecalsPerActor': '每角色最大皮肤贴花',
    'LOD|fLODFadeOutMultSkyCell': '天空 Cell LOD 倍数',
    'BlurShader|bUseBlurShader': '模糊着色器',
    'Launcher|bShowAllResolutions': '显示全部分辨率',
    'Launcher|uLastAspectRatio': '上次宽高比',
    'Audio|fMusicDuckingSeconds': '音乐压低秒数',
    'Audio|fMusicUnDuckingSeconds': '音乐恢复秒数',
    'Audio|fMenuModeFadeOutTime': '菜单淡出',
    'Audio|fMenuModeFadeInTime': '菜单淡入',
    'Combat|fMagnetismStrafeHeadingMult': '磁性扫射朝向',
    'Combat|fMagnetismLookingMult': '磁性视角',
    'Archive|SInvalidationFile': '失效文件名',
    'GeneralWarnings|SGeneralMasterMismatchWarning': '主文件不匹配警告文案',
  };

  function emptyFile() {
    return {
      name: '',
      text: '',
      encoding: 'utf8',
      dirty: false,
      exists: false,
    };
  }

  function $(id) {
    return document.getElementById(id);
  }

  function el(id) {
    return document.getElementById(id);
  }

  function setStatus(text, kind) {
    const node = $('status');
    if (!node) return;
    node.textContent = text;
    node.className = kind || '';
  }

  function withTimeout(promise, ms, label) {
    return new Promise((resolve, reject) => {
      const t = setTimeout(
        () => reject(new Error(label + ' 超时（' + Math.round(ms / 1000) + 's）')),
        ms
      );
      promise.then(
        (v) => {
          clearTimeout(t);
          resolve(v);
        },
        (e) => {
          clearTimeout(t);
          reject(e);
        }
      );
    });
  }

  function hostApi() {
    return window.ModPilot || window.modtools || null;
  }

  function invoke(call, args) {
    const api = hostApi();
    if (!api || typeof api.invoke !== 'function') {
      return Promise.reject(new Error('宿主桥接未注入（ModPilot/modtools 不可用）'));
    }
    return withTimeout(api.invoke(call, args || {}), INVOKE_TIMEOUT_MS, call);
  }

  async function waitForBridge(ms) {
    const start = Date.now();
    while (!hostApi() || typeof hostApi().invoke !== 'function') {
      if (Date.now() - start > ms) {
        throw new Error(
          '等待宿主桥接超时。请关闭面板再打开；确认从「扩展 → 已安装」打开（不要用外部浏览器）。'
        );
      }
      await new Promise((r) => setTimeout(r, 40));
    }
  }

  function isSkyrimGame(game) {
    const blob = ((game.name || '') + ' ' + (game.install_path || '')).toLowerCase();
    return /skyrim|tesv|enderal/.test(blob);
  }

  function pickMyGamesRoot(roots) {
    const configs = (roots || []).filter((r) => r.root === 'config');
    const myGames = configs.find(
      (r) => /My Games/i.test(r.path || '') && /Skyrim|Enderal/i.test(r.path || '')
    );
    if (myGames) return myGames;
    const anySkyrim = configs.find((r) => /Skyrim|Enderal/i.test(r.path || ''));
    return anySkyrim || configs[configs.length - 1] || null;
  }

  function bytesToBase64(bytes) {
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  function base64ToBytes(b64) {
    const binary = atob(b64);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
    return out;
  }

  function decodeFilePayload(payload) {
    if (payload.encoding === 'utf8' && typeof payload.text === 'string') {
      return { text: payload.text, encoding: 'utf8' };
    }
    if (!payload.data) throw new Error('无法解码文件内容');
    const bytes = base64ToBytes(payload.data);
    if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
      let text = '';
      for (let i = 2; i + 1 < bytes.length; i += 2) {
        text += String.fromCharCode(bytes[i] | (bytes[i + 1] << 8));
      }
      return { text, encoding: 'utf16le' };
    }
    if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
      let text = '';
      for (let i = 2; i + 1 < bytes.length; i += 2) {
        text += String.fromCharCode(bytes[i + 1] | (bytes[i] << 8));
      }
      return { text, encoding: 'utf16le' };
    }
    if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
      return { text: new TextDecoder('utf-8').decode(bytes.subarray(3)), encoding: 'utf8' };
    }
    let nulls = 0;
    const sample = Math.min(bytes.length, 200);
    for (let i = 1; i < sample; i += 2) if (bytes[i] === 0) nulls += 1;
    if (sample > 20 && nulls > sample / 6) {
      let text = '';
      const start = bytes.length % 2 === 0 ? 0 : 1;
      for (let i = start; i + 1 < bytes.length; i += 2) {
        text += String.fromCharCode(bytes[i] | (bytes[i + 1] << 8));
      }
      return { text, encoding: 'utf16le' };
    }
    return { text: new TextDecoder('utf-8', { fatal: false }).decode(bytes), encoding: 'utf8' };
  }

  function encodeFilePayload(text, encoding) {
    if (encoding === 'utf16le') {
      const out = new Uint8Array(2 + text.length * 2);
      out[0] = 0xff;
      out[1] = 0xfe;
      for (let i = 0; i < text.length; i++) {
        const c = text.charCodeAt(i);
        out[2 + i * 2] = c & 0xff;
        out[3 + i * 2] = (c >> 8) & 0xff;
      }
      return { data: bytesToBase64(out) };
    }
    return { text };
  }

  function parseIni(text) {
    const sections = Object.create(null);
    const order = [];
    let current = '';
    const lines = String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith(';') || trimmed.startsWith('#')) continue;
      const sec = trimmed.match(/^\[(.+)\]$/);
      if (sec) {
        current = sec[1];
        if (!sections[current]) {
          sections[current] = Object.create(null);
          order.push(current);
        }
        continue;
      }
      const eq = line.indexOf('=');
      if (eq < 0) continue;
      const key = line.slice(0, eq).trim();
      const value = line.slice(eq + 1).trim();
      if (!sections[current]) {
        sections[current] = Object.create(null);
        order.push(current);
      }
      sections[current][key] = value;
    }
    return { sections, order };
  }

  function getIniValue(parsed, section, key) {
    const sec = parsed.sections[section];
    if (!sec) return undefined;
    if (Object.prototype.hasOwnProperty.call(sec, key)) return sec[key];
    const lower = key.toLowerCase();
    for (const k of Object.keys(sec)) {
      if (k.toLowerCase() === lower) return sec[k];
    }
    return undefined;
  }

  function setIniValue(text, section, key, value) {
    const lines = String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/);
    const secHeader = '[' + section + ']';
    let secStart = -1;
    let secEnd = lines.length;
    for (let i = 0; i < lines.length; i++) {
      const t = lines[i].trim();
      if (/^\[.+\]$/.test(t)) {
        if (secStart >= 0) {
          secEnd = i;
          break;
        }
        if (t.toLowerCase() === secHeader.toLowerCase()) secStart = i;
      }
    }
    if (secStart < 0) {
      const block = [];
      if (lines.length && lines[lines.length - 1] !== '') block.push('');
      block.push(secHeader);
      block.push(key + '=' + value);
      return lines.concat(block).join('\r\n');
    }
    let keyLine = -1;
    for (let i = secStart + 1; i < secEnd; i++) {
      const raw = lines[i];
      const t = raw.trim();
      if (!t || t.startsWith(';') || t.startsWith('#')) continue;
      const eq = raw.indexOf('=');
      if (eq < 0) continue;
      if (raw.slice(0, eq).trim().toLowerCase() === key.toLowerCase()) {
        keyLine = i;
        break;
      }
    }
    if (keyLine >= 0) {
      const eq = lines[keyLine].indexOf('=');
      lines[keyLine] = lines[keyLine].slice(0, eq) + '=' + value;
    } else {
      lines.splice(secEnd, 0, key + '=' + value);
    }
    return lines.join('\r\n');
  }

  function boolToIni(v) {
    return v ? '1' : '0';
  }

  function iniToBool(v) {
    const s = String(v == null ? '' : v).trim().toLowerCase();
    return s === '1' || s === 'true' || s === 'yes';
  }

  function inferType(key, value) {
    const k = String(key || '');
    const v = String(value == null ? '' : value).trim();
    if (/^b[A-Z0-9_]|^b[A-Za-z]/.test(k) || /^(true|false|0|1)$/i.test(v) && /^b/i.test(k)) {
      if (/^b/i.test(k)) return 'bool';
    }
    if (/^f[A-Z]/.test(k) || (/^f/i.test(k) && v.includes('.'))) return 'float';
    if (/^[iu][A-Z]/.test(k) || /^ui[A-Z]/.test(k)) return 'int';
    if (/^[sS]/.test(k)) return 'string';
    if (v === '0' || v === '1') return 'bool';
    if (/^-?\d+$/.test(v)) return 'int';
    if (/^-?\d+\.\d+$/.test(v)) return 'float';
    return 'string';
  }

  function labelFor(section, key, fallback) {
    if (fallback) return fallback;
    const hit = EXTRA_LABELS[section + '|' + key];
    if (hit) return hit;
    return key;
  }

  function idKey(section, key) {
    return section + '\0' + key.toLowerCase();
  }

  function buildFormModel(which) {
    const parsed = parseIni(files[which].text);
    const commonCat = which === 'prefs' ? COMMON_PREFS : COMMON_INI;
    const used = Object.create(null);
    const commonItems = [];

    for (const item of commonCat) {
      if (item.type === 'resolution') {
        commonItems.push(item);
        used[idKey('Display', 'iSize W')] = true;
        used[idKey('Display', 'iSize H')] = true;
        continue;
      }
      used[idKey(item.section, item.key)] = true;
      commonItems.push({
        section: item.section,
        key: item.key,
        type: item.type || inferType(item.key, getIniValue(parsed, item.section, item.key)),
        label: labelFor(item.section, item.key, item.label),
      });
    }

    const uncommonGroups = [];
    for (const section of parsed.order) {
      const keys = Object.keys(parsed.sections[section] || {});
      const items = [];
      for (const key of keys) {
        const id = idKey(section, key);
        if (used[id]) continue;
        // Skip ephemeral audio channel IDs clutter — still show, but mark
        const val = parsed.sections[section][key];
        items.push({
          section,
          key,
          type: inferType(key, val),
          label: labelFor(section, key),
        });
        used[id] = true;
      }
      if (items.length) {
        uncommonGroups.push({
          title: '不常用 · [' + section + ']',
          kind: 'uncommon',
          section,
          items,
        });
      }
    }

    return {
      parsed,
      groups: [
        { title: '常用配置', kind: 'common', items: commonItems },
        ...uncommonGroups,
      ],
    };
  }

  function readResolution(parsed) {
    const w = parseInt(getIniValue(parsed, 'Display', 'iSize W'), 10);
    const h = parseInt(getIniValue(parsed, 'Display', 'iSize H'), 10);
    return {
      w: Number.isFinite(w) ? w : 0,
      h: Number.isFinite(h) ? h : 0,
    };
  }

  function warnDisplayRisk(text) {
    const parsed = parseIni(text);
    const full = iniToBool(getIniValue(parsed, 'Display', 'bFull Screen'));
    const { w, h } = readResolution(parsed);
    const msaa = parseInt(getIniValue(parsed, 'Display', 'iMultiSample'), 10) || 0;
    const known = RES_PRESETS.some((p) => p.w === w && p.h === h);
    if (full && w && h && !known) {
      return (
        '警告：独占全屏 ' +
        w +
        '×' +
        h +
        ' 可能不被显示器支持。建议点「修复显示」。'
      );
    }
    if (full && (w >= 2560 || h >= 1440)) {
      return '警告：独占全屏 ' + w + '×' + h + '。异形屏建议改用无边框窗口。';
    }
    if (msaa >= 8) {
      return '提示：iMultiSample=' + msaa + ' 较高，可降到 0/2/4。';
    }
    return '';
  }

  function applySafeDisplayToPrefs() {
    let t = files.prefs.text || '';
    t = setIniValue(t, 'Display', 'bFull Screen', '0');
    t = setIniValue(t, 'Display', 'bBorderless', '1');
    t = setIniValue(t, 'Display', 'iSize W', '1920');
    t = setIniValue(t, 'Display', 'iSize H', '1080');
    t = setIniValue(t, 'Display', 'iMultiSample', '0');
    files.prefs.text = t;
    files.prefs.dirty = true;
    syncRawFromState('prefs');
    if (activeTab === 'prefs-form') renderForm('prefsForm', 'prefs');
    updateSaveButtons();
  }

  function createField(item, which, parsed) {
    const val = item.type === 'resolution' ? null : getIniValue(parsed, item.section, item.key);
    const label = document.createElement('label');

    if (item.type === 'bool') {
      label.className = 'field row';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = iniToBool(val);
      input.dataset.which = which;
      input.dataset.section = item.section;
      input.dataset.key = item.key;
      input.dataset.type = 'bool';
      input.addEventListener('change', onFormChange);
      const span = document.createElement('span');
      span.innerHTML =
        '<strong>' +
        escapeHtml(item.label) +
        '</strong><small>[' +
        escapeHtml(item.section) +
        '] ' +
        escapeHtml(item.key) +
        '</small>';
      label.appendChild(input);
      label.appendChild(span);
      return label;
    }

    if (item.type === 'resolution') {
      label.className = 'field';
      label.innerHTML =
        '<span><strong>' +
        escapeHtml(item.label) +
        '</strong><small>[Display] iSize W / iSize H</small></span>';
      const { w, h } = readResolution(parsed);
      const select = document.createElement('select');
      select.dataset.which = which;
      select.dataset.type = 'resolution';
      let matched = false;
      for (const p of RES_PRESETS) {
        const opt = document.createElement('option');
        opt.value = p.w + 'x' + p.h;
        opt.textContent = p.label;
        if (p.w === w && p.h === h) {
          opt.selected = true;
          matched = true;
        }
        select.appendChild(opt);
      }
      const custom = document.createElement('option');
      custom.value = 'custom';
      custom.textContent = w && h ? '当前 ' + w + ' × ' + h + '（自定义）' : '自定义（见原文或不常用）';
      if (!matched) custom.selected = true;
      select.appendChild(custom);
      select.addEventListener('change', onResolutionChange);
      label.appendChild(select);
      return label;
    }

    label.className = 'field';
    label.innerHTML =
      '<span><strong>' +
      escapeHtml(item.label) +
      '</strong><small>[' +
      escapeHtml(item.section) +
      '] ' +
      escapeHtml(item.key) +
      '</small></span>';

    const long = item.type === 'string' && String(val || '').length > 48;
    const input = document.createElement(long ? 'textarea' : 'input');
    if (!long) {
      input.type = item.type === 'float' || item.type === 'string' ? 'text' : 'number';
      if (item.type === 'int') input.step = '1';
    } else {
      input.rows = 3;
      input.className = 'long';
    }
    input.value = val == null ? '' : val;
    input.placeholder = val == null ? '（文件中未设置，填写后保存会写入）' : '';
    input.dataset.which = which;
    input.dataset.section = item.section;
    input.dataset.key = item.key;
    input.dataset.type = item.type;
    input.addEventListener('change', onFormChange);
    input.addEventListener('input', () => {
      files[which].dirty = true;
      updateSaveButtons();
    });
    label.appendChild(input);
    return label;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderForm(containerId, which) {
    const root = $(containerId);
    if (!root) return;
    root.innerHTML = '';
    const model = buildFormModel(which);
    let uncommonCount = 0;

    for (const group of model.groups) {
      const isCommon = group.kind === 'common';
      const wrap = document.createElement(isCommon ? 'div' : 'details');
      wrap.className = 'section ' + (isCommon ? 'section-common' : 'section-uncommon');
      if (!isCommon) {
        wrap.open = uncommonCount === 0; // first uncommon section open for discoverability
        uncommonCount += 1;
        const summary = document.createElement('summary');
        summary.textContent = group.title + '（' + group.items.length + '）';
        wrap.appendChild(summary);
      } else {
        const h = document.createElement('h2');
        h.innerHTML = '常用配置 <span class="badge">推荐先改这里</span>';
        wrap.appendChild(h);
      }

      const grid = document.createElement('div');
      grid.className = 'grid';
      for (const item of group.items) {
        grid.appendChild(createField(item, which, model.parsed));
      }
      wrap.appendChild(grid);
      root.appendChild(wrap);
    }

    const totalUncommon = model.groups.filter((g) => g.kind === 'uncommon').reduce((n, g) => n + g.items.length, 0);
    const tip = document.createElement('p');
    tip.className = 'hint';
    tip.textContent =
      '共 ' +
      model.groups[0].items.length +
      ' 项常用 + ' +
      totalUncommon +
      ' 项不常用（按 INI 小节折叠）。文件里有的键都会出现；常用里未写入的项可直接填值，保存时会创建。';
    root.appendChild(tip);

    if (which === 'prefs') {
      const risk = warnDisplayRisk(files.prefs.text);
      if (risk) setStatus(risk, 'warn');
    }
  }

  function onResolutionChange(ev) {
    const select = ev.target;
    const which = select.dataset.which;
    if (select.value === 'custom') return;
    const parts = select.value.split('x');
    let t = files[which].text;
    t = setIniValue(t, 'Display', 'iSize W', parts[0]);
    t = setIniValue(t, 'Display', 'iSize H', parts[1]);
    files[which].text = t;
    files[which].dirty = true;
    syncRawFromState(which);
    updateSaveButtons();
    const risk = warnDisplayRisk(t);
    if (risk) setStatus(risk, 'warn');
  }

  function onFormChange(ev) {
    const input = ev.target;
    const which = input.dataset.which;
    const section = input.dataset.section;
    const key = input.dataset.key;
    let value;
    if (input.dataset.type === 'bool') {
      value = boolToIni(input.checked);
    } else {
      value = String(input.value);
      if (input.dataset.type !== 'string' && !String(value).trim()) return;
    }
    files[which].text = setIniValue(files[which].text, section, key, value);
    files[which].dirty = true;
    syncRawFromState(which);
    updateSaveButtons();
    if (which === 'prefs') {
      const risk = warnDisplayRisk(files.prefs.text);
      if (risk) setStatus(risk, 'warn');
    }
  }

  function syncRawFromState(which) {
    if (which === 'prefs' && $('prefsRaw')) $('prefsRaw').value = files.prefs.text;
    if (which === 'ini' && $('iniRaw')) $('iniRaw').value = files.ini.text;
  }

  function syncStateFromRaw(which) {
    if (which === 'prefs') {
      files.prefs.text = $('prefsRaw').value;
      files.prefs.dirty = true;
    } else {
      files.ini.text = $('iniRaw').value;
      files.ini.dirty = true;
    }
    updateSaveButtons();
  }

  function updateSaveButtons() {
    const any = files.prefs.dirty || files.ini.dirty;
    const current = activeTab.indexOf('prefs') === 0 ? 'prefs' : 'ini';
    const save = el('save');
    const saveBoth = el('saveBoth');
    const fix = el('fixDisplay');
    if (save) save.disabled = !ctx || !files[current].dirty;
    if (saveBoth) saveBoth.disabled = !ctx || !any;
    if (fix) fix.disabled = !ctx;
  }

  function setTab(tab) {
    activeTab = tab;
    document.querySelectorAll('.tabs button').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    ['prefs-form', 'ini-form', 'prefs-raw', 'ini-raw'].forEach((id) => {
      const node = $('tab-' + id);
      if (node) node.classList.toggle('hidden', id !== tab);
    });
    if (tab === 'prefs-form') renderForm('prefsForm', 'prefs');
    if (tab === 'ini-form') renderForm('iniForm', 'ini');
    updateSaveButtons();
  }

  async function findIniNames(gameId, configIndex) {
    const listed = await invoke('fs.list', {
      root: 'config',
      path: '',
      game_id: gameId,
      config_index: configIndex,
    });
    const names = (listed.entries || [])
      .filter((e) => e.kind === 'file')
      .map((e) => e.name);
    const lowerMap = Object.create(null);
    for (const n of names) lowerMap[n.toLowerCase()] = n;

    function pick(cands) {
      for (const c of cands) {
        if (lowerMap[c.toLowerCase()]) return lowerMap[c.toLowerCase()];
      }
      return cands[0];
    }
    return {
      prefsName: pick(TARGET_FILES.prefs),
      iniName: pick(TARGET_FILES.ini),
    };
  }

  async function readOne(gameId, configIndex, fileName) {
    try {
      const payload = await invoke('fs.read', {
        root: 'config',
        path: fileName,
        game_id: gameId,
        config_index: configIndex,
      });
      const decoded = decodeFilePayload(payload);
      return {
        name: fileName,
        text: decoded.text,
        encoding: decoded.encoding,
        dirty: false,
        exists: true,
      };
    } catch (err) {
      const msg = String(err && err.message ? err.message : err);
      if (/not found|not a file|PATH_DENIED/i.test(msg)) {
        return {
          name: fileName,
          text: '',
          encoding: 'utf8',
          dirty: false,
          exists: false,
        };
      }
      throw err;
    }
  }

  async function backupBeforeWrite(which, text) {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const dir = 'backup/' + stamp;
    await invoke('fs.mkdir', { root: 'data', path: dir });
    await invoke('fs.write', {
      root: 'data',
      path: dir + '/' + (files[which].name || which + '.ini'),
      text,
    });
  }

  async function writeOne(which) {
    if (!ctx) throw new Error('未选择游戏');
    const state = files[which];
    if (!state.name) throw new Error('文件名未知');
    if (state.exists || state.text) {
      try {
        const disk = await readOne(ctx.gameId, ctx.configIndex, state.name);
        await backupBeforeWrite(which, disk.exists ? disk.text : state.text);
      } catch (_) {
        await backupBeforeWrite(which, state.text);
      }
    }
    const payload = encodeFilePayload(state.text, state.encoding);
    await invoke('fs.write', {
      root: 'config',
      path: state.name,
      game_id: ctx.gameId,
      config_index: ctx.configIndex,
      ...payload,
    });
    state.dirty = false;
    state.exists = true;
  }

  async function loadGames() {
    const listed = await invoke('games.list', {});
    const games = (listed.games || []).filter(isSkyrimGame);
    const sel = $('game');
    sel.innerHTML = '';
    if (!games.length) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = '未找到 Skyrim 游戏，请先在管理器中添加';
      sel.appendChild(opt);
      sel.disabled = true;
      if ($('reload')) $('reload').disabled = true;
      setStatus('请先在管理器添加 Skyrim（或 Enderal）。', 'warn');
      return;
    }
    sel.disabled = false;
    if ($('reload')) $('reload').disabled = false;
    for (const g of games) {
      const opt = document.createElement('option');
      opt.value = String(g.id);
      opt.textContent = g.name || ('游戏 #' + g.id);
      sel.appendChild(opt);
    }
    await loadSelectedGame();
  }

  async function loadSelectedGame() {
    const gameId = Number($('game').value);
    if (!gameId) return;
    setStatus('正在定位 My Games 配置目录…');
    const rootsRes = await invoke('fs.roots', { game_id: gameId });
    const root = pickMyGamesRoot(rootsRes.roots || []);
    if (!root || root.config_index == null) {
      throw new Error('未找到 Documents\\My Games\\Skyrim 类配置目录（需要 fs.config）');
    }
    const names = await findIniNames(gameId, root.config_index);
    ctx = {
      gameId,
      configIndex: root.config_index,
      path: root.path,
      prefsName: names.prefsName,
      iniName: names.iniName,
    };
    $('path').textContent =
      '配置目录：' + root.path + '\n目标文件：' + names.iniName + ' / ' + names.prefsName;

    setStatus('正在读取 INI…');
    files.prefs = await readOne(gameId, root.config_index, names.prefsName);
    files.ini = await readOne(gameId, root.config_index, names.iniName);
    files.prefs.name = names.prefsName;
    files.ini.name = names.iniName;
    syncRawFromState('prefs');
    syncRawFromState('ini');
    setTab(activeTab);

    const missing = [];
    if (!files.prefs.exists) missing.push(names.prefsName);
    if (!files.ini.exists) missing.push(names.iniName);
    if (missing.length) {
      setStatus(
        '已定位目录，但缺少：' + missing.join('、') + '。可在表单填写后保存创建。',
        'warn'
      );
    } else {
      setStatus('已加载全部键的可视化表单。修改后记得保存。', 'ok');
    }
    updateSaveButtons();
  }

  async function saveCurrent() {
    const which = activeTab.indexOf('prefs') === 0 ? 'prefs' : 'ini';
    if (activeTab.endsWith('raw')) syncStateFromRaw(which);
    else syncRawFromState(which);
    if (which === 'prefs') {
      const risk = warnDisplayRisk(files.prefs.text);
      if (risk && !window.confirm(risk + '\n\n仍要保存吗？')) {
        setStatus('已取消保存。', 'warn');
        return;
      }
    }
    setStatus('正在保存 ' + files[which].name + '…');
    await writeOne(which);
    updateSaveButtons();
    setStatus('已保存 ' + files[which].name + '（已写入插件 data/backup）', 'ok');
  }

  async function saveBoth() {
    if (activeTab === 'prefs-raw') syncStateFromRaw('prefs');
    if (activeTab === 'ini-raw') syncStateFromRaw('ini');
    if (files.prefs.dirty) {
      const risk = warnDisplayRisk(files.prefs.text);
      if (risk && !window.confirm(risk + '\n\n仍要保存吗？')) {
        setStatus('已取消保存。', 'warn');
        return;
      }
    }
    setStatus('正在保存两个 INI…');
    if (files.prefs.dirty) await writeOne('prefs');
    if (files.ini.dirty) await writeOne('ini');
    updateSaveButtons();
    setStatus('已全部保存（含备份）', 'ok');
  }

  async function fixDisplayAndSave() {
    applySafeDisplayToPrefs();
    setStatus('正在写入安全显示设置（无边框 1920×1080）…');
    await writeOne('prefs');
    updateSaveButtons();
    setStatus('已修复显示：无边框窗口 1920×1080，MSAA=0。请重新启动游戏。', 'ok');
  }

  function on(id, event, handler) {
    const node = el(id);
    if (node) node.addEventListener(event, handler);
  }

  function bind() {
    document.querySelectorAll('.tabs button').forEach((btn) => {
      btn.addEventListener('click', () => setTab(btn.dataset.tab));
    });
    on('game', 'change', () => {
      loadSelectedGame().catch((err) =>
        setStatus(String(err && err.message ? err.message : err), 'err')
      );
    });
    on('reload', 'click', () => {
      loadSelectedGame().catch((err) =>
        setStatus(String(err && err.message ? err.message : err), 'err')
      );
    });
    on('fixDisplay', 'click', () => {
      fixDisplayAndSave().catch((err) =>
        setStatus(String(err && err.message ? err.message : err), 'err')
      );
    });
    on('save', 'click', () => {
      saveCurrent().catch((err) =>
        setStatus(String(err && err.message ? err.message : err), 'err')
      );
    });
    on('saveBoth', 'click', () => {
      saveBoth().catch((err) =>
        setStatus(String(err && err.message ? err.message : err), 'err')
      );
    });
    on('prefsRaw', 'input', () => {
      files.prefs.dirty = true;
      updateSaveButtons();
    });
    on('iniRaw', 'input', () => {
      files.ini.dirty = true;
      updateSaveButtons();
    });
    on('prefsRaw', 'change', () => syncStateFromRaw('prefs'));
    on('iniRaw', 'change', () => syncStateFromRaw('ini'));
  }

  async function boot() {
    window.__skyrimIniBooted = true;
    try {
      bind();
      setStatus('正在连接宿主…');
      await waitForBridge(8000);
      setStatus('宿主已连接，正在读取游戏列表…');
      await loadGames();
    } catch (err) {
      setStatus(String(err && err.message ? err.message : err), 'err');
    }
  }

  void boot();
})();
