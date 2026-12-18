import {
  App,
  applyDocumentTheme,
  applyHostFonts,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';

const app = new App({ name: 'Antigravity Token & Cache', version: '2.2.0' }, {});

const FONT_OPTIONS = [
  {
    id: 'system',
    nameZh: '跟随 Antigravity',
    nameEn: 'Antigravity Native',
    sample: 'Aa 150.9 tok/s 缓存',
    licenseZh: '宿主默认字体',
    licenseEn: 'Host default',
    previewFont: 'var(--font-system)',
  },
  {
    id: 'inter',
    nameZh: 'Inter',
    nameEn: 'Inter',
    sample: 'Aa 150.9 tok/s 95.8%',
    licenseZh: 'SIL OFL 1.1 · 离线内置',
    licenseEn: 'SIL OFL 1.1 · Bundled',
    previewFont: '"ATC Inter", var(--font-system)',
  },
  {
    id: 'jakarta',
    nameZh: 'Plus Jakarta Sans',
    nameEn: 'Plus Jakarta Sans',
    sample: 'Aa 150.9 tok/s 95.8%',
    licenseZh: 'SIL OFL 1.1 · 离线内置',
    licenseEn: 'SIL OFL 1.1 · Bundled',
    previewFont: '"ATC Plus Jakarta Sans", var(--font-system)',
  },
  {
    id: 'ibm-plex',
    nameZh: 'IBM Plex Sans',
    nameEn: 'IBM Plex Sans',
    sample: 'Aa 150.9 tok/s 95.8%',
    licenseZh: 'SIL OFL 1.1 · 离线内置',
    licenseEn: 'SIL OFL 1.1 · Bundled',
    previewFont: '"ATC IBM Plex Sans", var(--font-system)',
  },
  {
    id: 'jetbrains-mono',
    nameZh: 'JetBrains Mono',
    nameEn: 'JetBrains Mono',
    sample: '0x9F 150.9 tok/s',
    licenseZh: 'SIL OFL 1.1 · 等宽极客',
    licenseEn: 'SIL OFL 1.1 · Monospace',
    previewFont: '"ATC JetBrains Mono", var(--mono)',
  },
];

const DEFAULT_SETTINGS = {
  lang: 'auto', // 'auto' | 'zh' | 'en'
  fontFamily: 'system', // 'system' | 'inter' | 'jakarta' | 'ibm-plex' | 'jetbrains-mono'
  fontSize: 13, // 11..18
  density: 'default', // 'compact' | 'default' | 'comfortable'
  refreshIntervalMs: 1000, // 1000 | 2000 | 3000 | 5000
  defaultChartMode: 'auto', // 'auto' | 'curve' | 'bars'
  showEnumInline: false, // false = hover tooltip only, true = show M535 badge inline
  trackEnumRouteSwitch: true, // true = also flag & split route when model_enum changes
};

const I18N = {
  zh: {
    brandTitle: 'Token & Cache',
    live: 'Live',
    paused: '已暂停',
    toggleLiveTitle: (sec) => `切换 ${sec} 秒自动刷新`,
    langSwitchTitle: '热切换界面语言（中文 / English）',
    langBtnText: 'EN',
    settingsBtnTitle: '插件设置（字体、字号、语言与刷新）',
    pricingBtnTitle: '自定义公开 API 参考单价',
    pricingBtnText: '$ 单价',
    refreshBtnTitle: '立即刷新',
    done: '完成',
    selectConvo: '选择对话...',
    autoFollowOn: '⚡ 自动跟随',
    autoFollowOff: '🔒 已锁定',
    autoFollowOnTitle: '当前已开启自动跟随正在查看的对话，点击切换为锁定当前对话',
    autoFollowOffTitle: '当前已锁定此对话，点击开启自动跟随正在查看的对话',
    followingStatus: (id) => `自动跟随中 · 当前 ID: ${id}`,
    lockedStatus: (id) => `仅统计此对话 · ID: ${id}`,
    showSubagents: '显示子任务',
    showSubagentsTitle: '在下拉列表中包含子 Agent 对话',
    loading: '正在读取本地对话日志...',
    readFailed: (err) => `读取失败：${err}`,
    emptyTranscript: '未找到本地 <code>transcript.jsonl</code> 对话记录。开始一次对话后点击刷新即可显示。',
    latestContextTitle: '最近请求上下文',
    actualModel: '实际模型',
    routesCount: (n) => `共 ${n} 个路由`,
    uiTierLabel: '界面档位',
    enumLabel: '枚举',
    allRoutesLabel: '本对话全部后端路由',
    timesUnit: (n) => `${n}次`,
    usedPct: (pct) => `已用 ${pct}%`,
    nearCompaction: ' · 临近压缩',
    tokensOf: (used, max) => `${used} / ${max} tokens`,
    cacheRead: 'Cache Read',
    stepHitSub: (pct) => `(单步命中 ${pct})`,
    uncachedInput: 'Uncached Input',
    freeCtx: 'Free',
    cacheHitAndCost: '缓存命中与费用估算',
    scopeTurn: '本轮',
    scopeAll: '本对话全程',
    turnCacheHitTitle: (idx) => `本轮缓存命中率 (Turn #${idx})`,
    allCacheHitTitle: '本对话累计缓存命中率',
    turnsStepsSub: (turns, steps, tools, isTurn) =>
      `${!isTurn ? `${turns} 轮 · ` : ''}${steps} 步${tools ? ` · ${tools} 次工具` : ''}`,
    latestStepHitTitle: '最近一步缓存命中',
    cumulativeCacheSub: '(多步累计命中)',
    newInputSub: '(新输入)',
    outputLabel: 'Output',
    outputSplitSub: '(思考+回复)',
    outputIncThinkSub: '(含思考)',
    thinkingLabel: '思考',
    responseLabel: '回复',
    turnEstCost: '本轮估算费用',
    allEstCost: '本对话累计估算费用',
    savedByCache: (usd) => `缓存约省 ${usd}`,
    speedAndLatency: '速度与耗时',
    turnStatsSub: '本轮统计',
    allStatsSub: '本对话统计',
    avgSpeed: '平均速度',
    peakSpeed: '峰值速度',
    latestSpeed: '最近速度',
    modelTime: '模型用时',
    toolTime: '工具用时',
    ttftLabel: '首 Token 延迟',
    avgShort: (val) => `(均 ${val})`,
    footnoteLeft: '按公开 API 参考价估算 · 本地只读',
    syncedAt: (t) => `同步于 ${t}`,
    recentThroughputAndCache: '近期吞吐与缓存',
    cacheHitTrend: '缓存命中趋势',
    cacheHitTrendCount: (shown, total) =>
      shown < total ? `缓存命中趋势（近 ${shown} / ${total} 步）` : `缓存命中趋势（近 ${total} 步）`,
    chartCurve: '曲线',
    chartBars: '柱图',
    recentCountSlice: (n, total) => (n < total ? `近 ${n} / ${total} 次` : `近 ${n} 次`),
    avgSpeedSlice: (v) => `均值 ${v} tok/s`,
    cacheOnlyData: '仅缓存数据',
    legendSpeed: '速度 (tok/s)',
    legendCache: '缓存命中率 (%)',
    outputShort: '输出',
    speedShort: '速度',
    streamingTag: '流式',
    prevStep: '上一步',
    nextStep: '下一步',
    thinkShort: '思',
    respShort: '答',
    routeSwitched: '路由切换',
    evInitial: '首次建立缓存',
    evModelSwitch: '切换模型 · 缓存重建',
    evCompaction: '上下文压缩后',
    evCacheMiss: '缓存未命中',
    byActualModel: '按实际模型汇总',
    byModel: '按模型汇总',
    backendRoutesCount: (n) => `${n} 个后端路由`,
    modelsCount: (n) => `${n} 个模型`,
    callsCount: (n) => `${n} 次调用`,
    avgSpeedShort: '均速',
    turnsDetailTitle: '逐轮明细（最新在前）',
    turnsSummary: (shown, total, compactions) =>
      `${total > shown ? `近 ${shown} / ` : ''}共 ${total} 轮${compactions > 0 ? ` · ${compactions} 次压缩` : ''}`,
    stepsCount: (n) => `${n} 步`,
    compactedTag: '已压缩',
    truncatedStepsHint: (n) => `（仅展示本轮最后 40 步，较早 ${n} 步已计入合计）`,
    pricingTitle: '公开 API 参考单价 ($ / 1M Tokens)',
    pricingSub: '仅用于本地估算美元消耗，保存后持久化在插件数据目录',
    modelFamilyCol: '模型系列',
    customizedTag: '已自定义',
    resetDefaults: '恢复默认',
    saveAndRecalc: '保存并重算',
    settingsTitle: '插件外观与基础设置',
    settingsSub: '全部设置本地保存，实时生效，零外部网络请求',
    settingLang: '界面语言',
    settingLangDesc: '支持随时热切换，Auto 自动跟随系统语言',
    langAuto: '自动',
    langZh: '中文',
    langEn: 'English',
    settingFont: '界面字体',
    settingFontDesc: '以下开源字体均采用 SIL OFL 1.1 协议，已离线打包内置',
    settingFontSize: '字体大小',
    settingFontSizeDesc: '等比例缩放所有文字与数字（11px – 18px）',
    settingDensity: '布局密度',
    densityCompact: '紧凑',
    densityDefault: '标准',
    densityComfortable: '宽松',
    settingRefresh: '实时刷新间隔',
    refreshOption: (sec) => `${sec}秒`,
    settingDefaultChart: '默认趋势图模式',
    chartAuto: '自动',
    settingShowEnum: '直接显示内部枚举代号',
    settingShowEnumDesc: '默认仅鼠标悬停可见（如 M535）；开启后在模型标签旁直接展示',
    settingTrackEnumRoute: '按枚举变化识别灰度路由',
    settingTrackEnumRouteDesc: '实际代号或内部枚举任一变化即触发「路由切换」并分行汇总',
    hoverEnumHint: '悬停可看内部枚举',
    previewTitle: '实时预览 · Antigravity Token & Cache',
    previewSub: 'gemini-4-neon-s · 150.9 tok/s · 缓存命中 95.8% · $1.21',
    justNow: '刚刚',
    secAgo: (n) => `${n}秒前`,
    minAgo: (n) => `${n}分钟前`,
    hrAgo: (n) => `${n}小时前`,
    dayAgo: (n) => `${n}天前`,
  },
  en: {
    brandTitle: 'Token & Cache',
    live: 'Live',
    paused: 'Paused',
    toggleLiveTitle: (sec) => `Toggle ${sec}s auto-refresh`,
    langSwitchTitle: 'Switch interface language (English / 中文)',
    langBtnText: '中',
    settingsBtnTitle: 'Settings (font, size, language & refresh)',
    pricingBtnTitle: 'Customize reference public API rates',
    pricingBtnText: '$ Rates',
    refreshBtnTitle: 'Refresh now',
    done: 'Done',
    selectConvo: 'Select conversation...',
    autoFollowOn: '⚡ Auto-Follow',
    autoFollowOff: '🔒 Locked',
    autoFollowOnTitle: 'Following active conversation — click to lock to this one',
    autoFollowOffTitle: 'Locked to this conversation — click to auto-follow active tab',
    followingStatus: (id) => `Auto-following · ID: ${id}`,
    lockedStatus: (id) => `Locked to session · ID: ${id}`,
    showSubagents: 'Subagents',
    showSubagentsTitle: 'Include subagent conversations in the dropdown',
    loading: 'Reading local conversation logs...',
    readFailed: (err) => `Failed to load: ${err}`,
    emptyTranscript: 'No local <code>transcript.jsonl</code> found yet. Start a conversation and click refresh.',
    latestContextTitle: 'Latest Request Context',
    actualModel: 'Actual Model',
    routesCount: (n) => `${n} routes`,
    uiTierLabel: 'UI tier',
    enumLabel: 'Enum',
    allRoutesLabel: 'All backend routes in session',
    timesUnit: (n) => `${n}x`,
    usedPct: (pct) => `${pct}% used`,
    nearCompaction: ' · Near limit',
    tokensOf: (used, max) => `${used} of ${max} tokens`,
    cacheRead: 'Cache Read',
    stepHitSub: (pct) => `(step ${pct})`,
    uncachedInput: 'Uncached Input',
    freeCtx: 'Free',
    cacheHitAndCost: 'Cache Hit & Est. Cost',
    scopeTurn: 'Turn',
    scopeAll: 'Full Session',
    turnCacheHitTitle: (idx) => `Turn Cache Hit Rate (Turn #${idx})`,
    allCacheHitTitle: 'Session Cache Hit Rate',
    turnsStepsSub: (turns, steps, tools, isTurn) =>
      `${!isTurn ? `${turns} turns · ` : ''}${steps} steps${tools ? ` · ${tools} tools` : ''}`,
    latestStepHitTitle: 'Latest Step Cache Hit',
    cumulativeCacheSub: '(cumulative)',
    newInputSub: '(new input)',
    outputLabel: 'Output',
    outputSplitSub: '(think + reply)',
    outputIncThinkSub: '(incl. thinking)',
    thinkingLabel: 'Thinking',
    responseLabel: 'Response',
    turnEstCost: 'Turn Est. Cost',
    allEstCost: 'Session Est. Cost',
    savedByCache: (usd) => `Saved ~${usd} via cache`,
    speedAndLatency: 'Speed & Latency',
    turnStatsSub: 'This turn',
    allStatsSub: 'Full session',
    avgSpeed: 'Avg Speed',
    peakSpeed: 'Peak Speed',
    latestSpeed: 'Latest Speed',
    modelTime: 'Model Time',
    toolTime: 'Tool Time',
    ttftLabel: 'TTFT',
    avgShort: (val) => `(avg ${val})`,
    footnoteLeft: 'Est. public API rates · Local read-only',
    syncedAt: (t) => `Synced ${t}`,
    recentThroughputAndCache: 'Throughput & Cache',
    cacheHitTrend: 'Cache Hit Trend',
    cacheHitTrendCount: (shown, total) =>
      shown < total ? `Cache Trend (last ${shown}/${total})` : `Cache Trend (last ${total})`,
    chartCurve: 'Curve',
    chartBars: 'Bars',
    recentCountSlice: (n, total) => (n < total ? `Last ${n} / ${total}` : `Last ${n} calls`),
    avgSpeedSlice: (v) => `Avg ${v} tok/s`,
    cacheOnlyData: 'Cache data only',
    legendSpeed: 'Speed (tok/s)',
    legendCache: 'Cache Hit (%)',
    outputShort: 'Out',
    speedShort: 'Speed',
    streamingTag: 'Stream',
    prevStep: 'Previous step',
    nextStep: 'Next step',
    thinkShort: 'T',
    respShort: 'R',
    routeSwitched: 'Route Switch',
    evInitial: 'Cache Warmup',
    evModelSwitch: 'Model Switch · Rebuilt',
    evCompaction: 'Post-Compaction',
    evCacheMiss: 'Cache Miss',
    byActualModel: 'By Actual Model',
    byModel: 'By Model',
    backendRoutesCount: (n) => `${n} routes`,
    modelsCount: (n) => `${n} models`,
    callsCount: (n) => `${n} calls`,
    avgSpeedShort: 'Avg',
    turnsDetailTitle: 'Turn Breakdown (Newest First)',
    turnsSummary: (shown, total, compactions) =>
      `${total > shown ? `Last ${shown}/` : ''}${total} turns${compactions > 0 ? ` · ${compactions} compacted` : ''}`,
    stepsCount: (n) => `${n} steps`,
    compactedTag: 'Compacted',
    truncatedStepsHint: (n) => `(Showing last 40 steps; ${n} earlier steps included in totals)`,
    pricingTitle: 'Reference API Rates ($ / 1M Tokens)',
    pricingSub: 'Used only for local USD estimation; saved in local plugin data',
    modelFamilyCol: 'Model Family',
    customizedTag: 'Custom',
    resetDefaults: 'Reset Defaults',
    saveAndRecalc: 'Save & Recalculate',
    settingsTitle: 'Appearance & Settings',
    settingsSub: 'Saved locally, applied live, zero network requests',
    settingLang: 'Language',
    settingLangDesc: 'Hot-switch anytime; Auto follows system locale',
    langAuto: 'Auto',
    langZh: '中文',
    langEn: 'English',
    settingFont: 'Interface Font',
    settingFontDesc: 'All bundled fonts are SIL OFL 1.1 open-source & 100% offline',
    settingFontSize: 'Font Size',
    settingFontSizeDesc: 'Scales all UI text & tabular numbers (11px – 18px)',
    settingDensity: 'Layout Density',
    densityCompact: 'Compact',
    densityDefault: 'Default',
    densityComfortable: 'Comfy',
    settingRefresh: 'Live Refresh Interval',
    refreshOption: (sec) => `${sec}s`,
    settingDefaultChart: 'Default Trend View',
    chartAuto: 'Auto',
    settingShowEnum: 'Show Internal Enum Inline',
    settingShowEnumDesc: 'Hover-only by default (e.g. M535); toggle on to display beside model ID',
    settingTrackEnumRoute: 'Detect Canary Enum Route Switches',
    settingTrackEnumRouteDesc: 'Flag & split routes whenever either actual ID or model_enum changes',
    hoverEnumHint: 'Hover for internal enum',
    previewTitle: 'Live Preview · Antigravity Token & Cache',
    previewSub: 'gemini-4-neon-s · 150.9 tok/s · Cache Hit 95.8% · $1.21',
    justNow: 'just now',
    secAgo: (n) => `${n}s ago`,
    minAgo: (n) => `${n}m ago`,
    hrAgo: (n) => `${n}h ago`,
    dayAgo: (n) => `${n}d ago`,
  },
};

const state = {
  snapshot: null,
  lastDataSignature: '',
  settings: { ...DEFAULT_SETTINGS },
  settingsLoadedFromServer: false,
  scope: 'all', // 'turn' | 'all'
  chartModeOverride: null, // null -> use settings.defaultChartMode
  autoFollow: true,
  selectedConversationId: null,
  includeSubagents: false,
  autoRefresh: true,
  isRefreshing: false,
  activeModal: null, // null | 'pricing' | 'settings'
  dropdownOpen: false,
  expandedTurns: new Set(),
  selectedStepIndex: null,
  followingLatestStep: true,
  viewportWidth: typeof window !== 'undefined' ? window.innerWidth : 400,
  error: null,
  lastSyncedLabel: '',
};

let refreshTimer = null;
let resizeRaf = null;
let saveSettingsTimer = null;

function detectSystemLang() {
  try {
    const navLang = (
      navigator.language ||
      (Array.isArray(navigator.languages) ? navigator.languages[0] : '') ||
      'en'
    ).toLowerCase();
    return navLang.startsWith('zh') ? 'zh' : 'en';
  } catch {
    return 'en';
  }
}

function getEffectiveLang() {
  if (state.settings.lang === 'zh' || state.settings.lang === 'en') {
    return state.settings.lang;
  }
  return detectSystemLang();
}

function L() {
  return I18N[getEffectiveLang()] || I18N.en;
}

function applyAppearanceSettings() {
  const root = document.documentElement;
  if (!root) return;
  const effLang = getEffectiveLang();
  root.setAttribute('lang', effLang === 'zh' ? 'zh-CN' : 'en');
  if (state.settings.fontFamily && state.settings.fontFamily !== 'system') {
    root.setAttribute('data-font', state.settings.fontFamily);
  } else {
    root.removeAttribute('data-font');
  }
  if (state.settings.density && state.settings.density !== 'default') {
    root.setAttribute('data-density', state.settings.density);
  } else {
    root.removeAttribute('data-density');
  }
  const px = Math.max(11, Math.min(18, Number(state.settings.fontSize) || 13));
  root.style.setProperty('--font-scale', (px / 13).toFixed(4));
}

function shortModelEnum(modelEnum) {
  if (!modelEnum) return '';
  const m = String(modelEnum).match(/(M\d+)$/i);
  return m ? m[1].toUpperCase() : String(modelEnum);
}

function modelTooltip(uiLabel, actualModel, modelEnum, extra = '') {
  const t = L();
  return [
    uiLabel ? `${t.uiTierLabel}: ${uiLabel}` : '',
    actualModel ? `${t.actualModel}: ${actualModel}` : '',
    modelEnum ? `${t.enumLabel}: ${modelEnum}` : '',
    extra,
  ]
    .filter(Boolean)
    .join('\n');
}

function persistSettingsDebounced(partial, { refetchSnapshot = false } = {}) {
  state.settings = { ...state.settings, ...partial };
  applyAppearanceSettings();
  if (saveSettingsTimer) clearTimeout(saveSettingsTimer);
  saveSettingsTimer = setTimeout(async () => {
    saveSettingsTimer = null;
    try {
      await app.callServerTool({
        name: 'save_settings',
        arguments: { settings: state.settings },
      });
      if (refetchSnapshot) {
        await fetchSnapshot({ silent: false, forceRender: true });
      }
    } catch {
      // Best-effort persistence; local state remains active
    }
  }, 160);
}

function getChartInnerWidth() {
  const vw = state.viewportWidth || (typeof window !== 'undefined' ? window.innerWidth : 400);
  const shellW = Math.min(1120, vw) - 24;
  const colW = vw >= 820 ? Math.max(260, shellW - 430) : shellW;
  return Math.max(120, colW - 34);
}

function computeVisibleBarCount(totalLen) {
  const barsInnerW = getChartInnerWidth();
  const maxFit = Math.max(8, Math.floor((barsInnerW + 3) / 8));
  return Math.min(totalLen, maxFit);
}

function computeVisibleCurveCount(totalLen) {
  const innerW = getChartInnerWidth();
  const maxFit = Math.max(10, Math.min(48, Math.floor(innerW / 13)));
  return Math.min(totalLen, maxFit);
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtTokens(n) {
  const num = Number(n || 0);
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
  return String(Math.round(num));
}

function fmtPct(fraction) {
  const pct = Math.max(0, Math.min(100, Number(fraction || 0) * 100));
  if (pct === 0 || pct === 100) return `${Math.round(pct)}%`;
  return `${pct.toFixed(1)}%`;
}

function fmtUsd(n) {
  const num = Number(n || 0);
  if (num === 0) return '$0.0000';
  if (num >= 10) return `$${num.toFixed(2)}`;
  if (num >= 0.1) return `$${num.toFixed(3)}`;
  return `$${num.toFixed(4)}`;
}

function fmtTokPerSec(v) {
  if (v === null || v === undefined || !Number.isFinite(Number(v))) return '—';
  return `${Number(v).toFixed(1)} tok/s`;
}

function fmtSecShort(sec) {
  if (sec === null || sec === undefined || !Number.isFinite(Number(sec))) return '—';
  const n = Number(sec);
  const zh = getEffectiveLang() === 'zh';
  if (n < 1) return zh ? `${n.toFixed(2)}秒` : `${n.toFixed(2)}s`;
  if (n < 60) return zh ? `${n.toFixed(1)}秒` : `${n.toFixed(1)}s`;
  const m = Math.floor(n / 60);
  const s = Math.round(n % 60);
  if (zh) return s > 0 ? `${m}分${s}秒` : `${m}分`;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

function fmtDuration(sec) {
  const n = Number(sec || 0);
  const zh = getEffectiveLang() === 'zh';
  if (!Number.isFinite(n) || n <= 0) return zh ? '0秒' : '0s';
  if (n < 1) return zh ? `${n.toFixed(1)}秒` : `${n.toFixed(1)}s`;
  if (n < 60) return zh ? `${Math.round(n)}秒` : `${Math.round(n)}s`;
  const totalSec = Math.round(n);
  const hr = Math.floor(totalSec / 3600);
  const min = Math.floor((totalSec % 3600) / 60);
  const rem = totalSec % 60;
  if (zh) {
    if (hr > 0) return min > 0 ? `${hr}小时${min}分` : `${hr}小时`;
    return rem > 0 ? `${min}分${rem}秒` : `${min}分`;
  }
  if (hr > 0) return min > 0 ? `${hr}h ${min}m` : `${hr}h`;
  return rem > 0 ? `${min}m ${rem}s` : `${min}m`;
}

function fmtRelativeTime(iso) {
  if (!iso) return '';
  const t = L();
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 10) return t.justNow;
  if (diffSec < 60) return t.secAgo(diffSec);
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return t.minAgo(diffMin);
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return t.hrAgo(diffHr);
  return t.dayAgo(Math.floor(diffHr / 24));
}

function hitColorClass(rate) {
  if (rate >= 0.7) return 'green';
  if (rate >= 0.3) return 'amber';
  return 'red';
}

function hitColorVar(rate) {
  if (rate >= 0.7) return 'var(--green)';
  if (rate >= 0.3) return 'var(--amber)';
  return 'var(--red)';
}

function hitBarClass(rate) {
  if (rate >= 0.7) return 'hit-high';
  if (rate >= 0.3) return 'hit-mid';
  return 'hit-low';
}

function cacheEventLabel(ev) {
  const t = L();
  switch (ev) {
    case 'initial':
      return { text: t.evInitial, cls: 'amber' };
    case 'model_switch':
      return { text: t.evModelSwitch, cls: 'red' };
    case 'compaction':
      return { text: t.evCompaction, cls: 'amber' };
    case 'cache_miss':
      return { text: t.evCacheMiss, cls: 'red' };
    default:
      return null;
  }
}

function renderRing(fraction, color = 'var(--green)') {
  const r = 6.5;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, Number(fraction || 0)));
  const offset = circ * (1 - clamped);
  return `
    <svg class="ring-svg" viewBox="0 0 18 18" aria-hidden="true">
      <circle cx="9" cy="9" r="${r}" fill="none" stroke="currentColor" stroke-opacity="0.18" stroke-width="2.1" />
      <circle cx="9" cy="9" r="${r}" fill="none" stroke="${color}" stroke-width="2.1"
              stroke-linecap="round" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" />
    </svg>
  `;
}

function applyHostContext(ctx) {
  if (!ctx) return;
  if (ctx.theme) {
    applyDocumentTheme(ctx.theme);
    document.documentElement.setAttribute('data-theme', ctx.theme);
  }
  if (ctx.styles?.variables) {
    applyHostStyleVariables(ctx.styles.variables);
  }
  if (ctx.styles?.css?.fonts) {
    applyHostFonts(ctx.styles.css.fonts);
  }
  applyAppearanceSettings();
}

function computeSignature(snapshot) {
  if (!snapshot) return '';
  const c = snapshot.conversation;
  const t = c?.totals;
  const ls = c?.latestStep;
  const listSig = (snapshot.conversations || [])
    .slice(0, 12)
    .map((x) => `${x.id}:${x.title}`)
    .join('|');
  return JSON.stringify([
    c?.id || '',
    c?.title || '',
    c?.latestActualModel || '',
    c?.latestModelEnum || '',
    c?.byModel?.length || 0,
    c?.turnCount || 0,
    c?.compactionCount || 0,
    t?.stepCount || 0,
    t?.totalTokens || 0,
    t?.thinkingTokens || 0,
    Math.round((t?.totalUsd || 0) * 10000),
    t?.avgTokPerSec ?? -1,
    t?.latestTtftSec ?? -1,
    Math.round(t?.modelTimeSec || 0),
    Math.round(t?.toolTimeSec || 0),
    ls?.stepIndex ?? -1,
    ls?.totalInput ?? 0,
    ls?.actualModel || '',
    listSig,
  ]);
}

function updateSnapshot(snapshot, { forceRender = false } = {}) {
  if (!snapshot) return;
  const prevConvoId = state.snapshot?.conversation?.id;
  const newSig = computeSignature(snapshot);
  let changed = forceRender || newSig !== state.lastDataSignature;

  if (snapshot.settings && !state.settingsLoadedFromServer) {
    const prevRefresh = state.settings.refreshIntervalMs;
    state.settings = { ...DEFAULT_SETTINGS, ...snapshot.settings };
    state.settingsLoadedFromServer = true;
    applyAppearanceSettings();
    if (state.settings.refreshIntervalMs !== prevRefresh) {
      resetAutoRefreshTimer();
    }
    changed = true;
  }

  state.snapshot = snapshot;
  state.lastDataSignature = newSig;
  state.error = null;
  state.lastSyncedLabel = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  if (snapshot.requestedConversationId) {
    state.autoFollow = false;
    state.selectedConversationId = snapshot.requestedConversationId;
  }

  if (snapshot.conversation) {
    if (state.autoFollow || !state.selectedConversationId) {
      state.selectedConversationId = snapshot.conversation.id;
    }
    if (prevConvoId !== snapshot.conversation.id) {
      state.expandedTurns.clear();
      const turns = snapshot.conversation.turns || [];
      if (turns.length > 0) {
        state.expandedTurns.add(turns[0].turnIndex);
      }
      const tl = snapshot.conversation.timeline || [];
      state.followingLatestStep = true;
      state.selectedStepIndex = tl.length > 0 ? tl[tl.length - 1].stepIndex : null;
    } else {
      const tl = snapshot.conversation.timeline || [];
      if (tl.length > 0) {
        if (
          state.followingLatestStep ||
          state.selectedStepIndex === null ||
          !tl.some((s) => s.stepIndex === state.selectedStepIndex)
        ) {
          state.selectedStepIndex = tl[tl.length - 1].stepIndex;
        }
      }
    }
  }

  if (state.activeModal || state.dropdownOpen) {
    return;
  }
  if (changed) {
    const scrollY = window.scrollY;
    render();
    if (scrollY > 0) window.scrollTo(0, scrollY);
  } else {
    const el = document.getElementById('sync-time-label');
    if (el) el.textContent = L().syncedAt(state.lastSyncedLabel);
  }
}

async function fetchSnapshot({ silent = false, forceRender = false } = {}) {
  if (state.isRefreshing) return;
  if (silent && (state.dropdownOpen || state.activeModal)) return;
  state.isRefreshing = true;
  if (!silent) {
    const btn = document.getElementById('btn-refresh');
    if (btn) btn.classList.add('spin');
  }
  try {
    const args = {
      includeSubagents: state.includeSubagents,
    };
    if (!state.autoFollow && state.selectedConversationId) {
      args.conversationId = state.selectedConversationId;
    }
    const res = await app.callServerTool({
      name: 'get_usage_snapshot',
      arguments: args,
    });
    if (res?.structuredContent) {
      updateSnapshot(res.structuredContent, { forceRender: forceRender || !silent });
    }
  } catch (err) {
    state.error = err?.message || String(err);
    render();
  } finally {
    state.isRefreshing = false;
    const btn = document.getElementById('btn-refresh');
    if (btn) btn.classList.remove('spin');
  }
}

function resetAutoRefreshTimer() {
  if (refreshTimer) {
    clearInterval(refreshTimer);
    refreshTimer = null;
  }
  if (state.autoRefresh) {
    const interval = state.settings.refreshIntervalMs || 1000;
    refreshTimer = setInterval(() => {
      if (document.visibilityState === 'visible' && !state.activeModal && !state.dropdownOpen) {
        fetchSnapshot({ silent: true });
      }
    }, interval);
  }
}

function renderPricingEditor(pricing) {
  const t = L();
  const keys = Object.keys(pricing || {});
  return `
    <div class="card">
      <div class="card-section">
        <div class="section-header">
          <div>
            <div class="section-title">${t.pricingTitle}</div>
            <div class="section-sub">${t.pricingSub}</div>
          </div>
          <button class="icon-btn" id="btn-close-modal">${t.done}</button>
        </div>
        <div class="pricing-scroll">
        <table class="pricing-table">
          <thead>
            <tr>
              <th>${t.modelFamilyCol}</th>
              <th style="text-align:right">Input</th>
              <th style="text-align:right">Cache</th>
              <th style="text-align:right">Output</th>
            </tr>
          </thead>
          <tbody>
            ${keys
              .map((k) => {
                const p = pricing[k];
                return `
                  <tr data-family="${esc(k)}">
                    <td>
                      <div style="font-weight:500">${esc(p.label)}</div>
                      ${p.isCustom ? `<span class="pill green">${t.customizedTag}</span>` : ''}
                    </td>
                    <td style="text-align:right">
                      <input class="rate-input" data-field="input" type="number" step="0.01" min="0" value="${p.input}" />
                    </td>
                    <td style="text-align:right">
                      <input class="rate-input" data-field="cacheRead" type="number" step="0.005" min="0" value="${p.cacheRead}" />
                    </td>
                    <td style="text-align:right">
                      <input class="rate-input" data-field="output" type="number" step="0.01" min="0" value="${p.output}" />
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
        </div>
        <div class="pricing-actions">
          <button class="icon-btn" id="btn-reset-pricing">${t.resetDefaults}</button>
          <button class="btn-primary" id="btn-save-pricing">${t.saveAndRecalc}</button>
        </div>
      </div>
    </div>
  `;
}

function renderSettingsPanel() {
  const t = L();
  const s = state.settings;
  const zh = getEffectiveLang() === 'zh';
  const refreshChoices = [1000, 2000, 3000, 5000];

  return `
    <div class="card">
      <div class="card-section">
        <div class="section-header">
          <div>
            <div class="section-title">${t.settingsTitle}</div>
            <div class="section-sub">${t.settingsSub}</div>
          </div>
          <button class="icon-btn" id="btn-close-modal">${t.done}</button>
        </div>

        <div class="settings-group">
          <div class="settings-row">
            <div>
              <div class="settings-label">${t.settingLang}</div>
              <div class="settings-desc">${t.settingLangDesc}</div>
            </div>
            <div class="segmented" role="radiogroup">
              <button type="button" class="seg-btn ${s.lang === 'auto' ? 'active' : ''}" data-set-lang="auto">${t.langAuto}</button>
              <button type="button" class="seg-btn ${s.lang === 'zh' ? 'active' : ''}" data-set-lang="zh">${t.langZh}</button>
              <button type="button" class="seg-btn ${s.lang === 'en' ? 'active' : ''}" data-set-lang="en">${t.langEn}</button>
            </div>
          </div>

          <div class="perf-divider"></div>

          <div class="settings-row-col">
            <div>
              <div class="settings-label">${t.settingFont}</div>
              <div class="settings-desc">${t.settingFontDesc}</div>
            </div>
            <div class="font-grid">
              ${FONT_OPTIONS.map((f) => {
                const isAct = s.fontFamily === f.id;
                const name = zh ? f.nameZh : f.nameEn;
                const lic = zh ? f.licenseZh : f.licenseEn;
                return `
                  <button type="button" class="font-card ${isAct ? 'active' : ''}" data-set-font="${f.id}">
                    <span class="font-card-name" style="font-family:${f.previewFont}">${esc(name)}</span>
                    <span class="font-card-sample num" style="font-family:${f.previewFont}">${esc(f.sample)}</span>
                    <span class="font-card-license">${esc(lic)}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div class="perf-divider"></div>

          <div class="settings-row">
            <div>
              <div class="settings-label">${t.settingFontSize}</div>
              <div class="settings-desc">${t.settingFontSizeDesc}</div>
            </div>
            <div class="size-stepper">
              <button type="button" class="step-nav-btn" id="btn-font-dec" ${s.fontSize <= 11 ? 'disabled' : ''}>−</button>
              <input class="size-slider" id="rng-font-size" type="range" min="11" max="18" step="1" value="${s.fontSize}" />
              <button type="button" class="step-nav-btn" id="btn-font-inc" ${s.fontSize >= 18 ? 'disabled' : ''}>+</button>
              <span class="size-val num" id="lbl-font-size">${s.fontSize}px</span>
            </div>
          </div>

          <div class="settings-row">
            <div class="settings-label">${t.settingDensity}</div>
            <div class="segmented" role="radiogroup">
              <button type="button" class="seg-btn ${s.density === 'compact' ? 'active' : ''}" data-set-density="compact">${t.densityCompact}</button>
              <button type="button" class="seg-btn ${s.density === 'default' ? 'active' : ''}" data-set-density="default">${t.densityDefault}</button>
              <button type="button" class="seg-btn ${s.density === 'comfortable' ? 'active' : ''}" data-set-density="comfortable">${t.densityComfortable}</button>
            </div>
          </div>

          <div class="settings-row">
            <div class="settings-label">${t.settingRefresh}</div>
            <div class="segmented" role="radiogroup">
              ${refreshChoices
                .map(
                  (ms) =>
                    `<button type="button" class="seg-btn ${s.refreshIntervalMs === ms ? 'active' : ''}" data-set-refresh="${ms}">${t.refreshOption(ms / 1000)}</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="settings-row">
            <div class="settings-label">${t.settingDefaultChart}</div>
            <div class="segmented" role="radiogroup">
              <button type="button" class="seg-btn ${s.defaultChartMode === 'auto' ? 'active' : ''}" data-set-defchart="auto">${t.chartAuto}</button>
              <button type="button" class="seg-btn ${s.defaultChartMode === 'curve' ? 'active' : ''}" data-set-defchart="curve">${t.chartCurve}</button>
              <button type="button" class="seg-btn ${s.defaultChartMode === 'bars' ? 'active' : ''}" data-set-defchart="bars">${t.chartBars}</button>
            </div>
          </div>

          <div class="perf-divider"></div>

          <div class="settings-row">
            <div style="flex:1;min-width:160px">
              <div class="settings-label">${t.settingShowEnum}</div>
              <div class="settings-desc">${t.settingShowEnumDesc}</div>
            </div>
            <button type="button" class="switch-btn ${s.showEnumInline ? 'on' : ''}" id="btn-toggle-enum-inline" role="switch" aria-checked="${s.showEnumInline ? 'true' : 'false'}"></button>
          </div>

          <div class="settings-row">
            <div style="flex:1;min-width:160px">
              <div class="settings-label">${t.settingTrackEnumRoute}</div>
              <div class="settings-desc">${t.settingTrackEnumRouteDesc}</div>
            </div>
            <button type="button" class="switch-btn ${s.trackEnumRouteSwitch ? 'on' : ''}" id="btn-toggle-enum-route" role="switch" aria-checked="${s.trackEnumRouteSwitch ? 'true' : 'false'}"></button>
          </div>

          <div class="settings-preview">
            <div class="settings-preview-top">
              <span>${t.previewTitle}</span>
              <span class="actual-model-pill">gemini-4-neon-s</span>
            </div>
            <div class="settings-preview-sub num">${t.previewSub}</div>
          </div>
        </div>

        <div class="settings-footer">
          <button type="button" class="icon-btn" id="btn-reset-settings">${t.resetDefaults}</button>
          <button type="button" class="btn-primary" id="btn-close-modal-bottom">${t.done}</button>
        </div>
      </div>
    </div>
  `;
}

function buildMonotonePath(pts, minY, maxY) {
  const n = pts.length;
  if (n === 0) return '';
  if (n === 1) return `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;

  const dx = [];
  const dy = [];
  const slopes = [];
  for (let i = 0; i < n - 1; i++) {
    const dxi = Math.max(0.001, pts[i + 1].x - pts[i].x);
    const dyi = pts[i + 1].y - pts[i].y;
    dx.push(dxi);
    dy.push(dyi);
    slopes.push(dyi / dxi);
  }

  const tangents = new Array(n).fill(0);
  tangents[0] = slopes[0];
  tangents[n - 1] = slopes[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (slopes[i - 1] * slopes[i] <= 0) {
      tangents[i] = 0;
    } else {
      tangents[i] = (slopes[i - 1] + slopes[i]) / 2;
    }
  }

  for (let i = 0; i < n - 1; i++) {
    const m = slopes[i];
    if (Math.abs(m) < 1e-6) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const a = tangents[i] / m;
      const b = tangents[i + 1] / m;
      const h = Math.hypot(a, b);
      if (h > 3) {
        const scale = 3 / h;
        tangents[i] = scale * a * m;
        tangents[i + 1] = scale * b * m;
      }
    }
  }

  const clampY = (y) => Math.max(minY, Math.min(maxY, y));
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const seg = dx[i] / 3;
    const cp1x = pts[i].x + seg;
    const cp1y = clampY(pts[i].y + tangents[i] * seg);
    const cp2x = pts[i + 1].x - seg;
    const cp2y = clampY(pts[i + 1].y - tangents[i + 1] * seg);
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${pts[i + 1].x.toFixed(2)} ${pts[i + 1].y.toFixed(2)}`;
  }
  return d;
}

function renderDualCurveChart(visibleTl, activeStep, totalLen) {
  const t = L();
  const W = Math.max(180, Math.round(getChartInnerWidth() - 22));
  const H = 76;
  const padL = 6;
  const padR = 8;
  const padT = 8;
  const padB = 8;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const bottomY = padT + plotH;
  const n = visibleTl.length;
  const xAt = (i) => (n <= 1 ? padL + plotW / 2 : padL + (i / (n - 1)) * plotW);

  const speedSamples = [];
  let speedSum = 0;
  let speedCount = 0;
  let maxSpeedVal = 0;
  for (let i = 0; i < n; i++) {
    const s = visibleTl[i];
    if (s.tokPerSec !== null && Number.isFinite(s.tokPerSec) && s.tokPerSec > 0) {
      speedSum += s.tokPerSec;
      speedCount += 1;
      if (s.tokPerSec > maxSpeedVal) maxSpeedVal = s.tokPerSec;
    }
  }
  const avgSpeed = speedCount > 0 ? speedSum / speedCount : null;
  const speedCeiling = Math.max(20, maxSpeedVal * 1.16);
  const speedY = (v) => padT + (1 - Math.min(1, Math.max(0, v / speedCeiling))) * plotH;
  const cacheY = (r) => padT + (1 - Math.min(1, Math.max(0, r))) * plotH;

  const cachePts = [];
  let selPos = -1;
  for (let i = 0; i < n; i++) {
    const s = visibleTl[i];
    const x = xAt(i);
    if (s.stepIndex === activeStep.stepIndex) selPos = i;
    cachePts.push({ x, y: cacheY(s.cacheHitRate || 0), step: s });
    if (s.tokPerSec !== null && Number.isFinite(s.tokPerSec) && s.tokPerSec > 0) {
      speedSamples.push({ x, y: speedY(s.tokPerSec), step: s, pos: i });
    }
  }

  const speedPath = buildMonotonePath(speedSamples, padT, bottomY);
  const speedAreaPath =
    speedSamples.length >= 2
      ? `${speedPath} L ${speedSamples[speedSamples.length - 1].x.toFixed(2)} ${bottomY.toFixed(2)} L ${speedSamples[0].x.toFixed(2)} ${bottomY.toFixed(2)} Z`
      : '';
  const cachePath = buildMonotonePath(cachePts, padT, bottomY);
  const avgLineY = avgSpeed !== null ? speedY(avgSpeed) : null;

  const selCachePt = selPos >= 0 ? cachePts[selPos] : null;
  const selSpeedPt = selPos >= 0 ? speedSamples.find((p) => p.pos === selPos) || null : null;

  const colW = n > 1 ? plotW / (n - 1) : plotW;
  const hitRects = visibleTl
    .map((s, i) => {
      const cx = xAt(i);
      const rx = Math.max(0, i === 0 ? 0 : cx - colW / 2);
      const rw = i === 0 || i === n - 1 ? Math.min(W - rx, colW / 2 + (i === 0 ? padL : padR)) : colW;
      const tipParts = [
        `Step #${s.stepIndex} (Turn ${s.turnIndex})`,
        s.actualModel || s.modelLabel,
        `Hit ${fmtPct(s.cacheHitRate)}`,
      ];
      if (s.tokPerSec !== null) tipParts.push(`${s.tokPerSec.toFixed(1)} tok/s`);
      if (s.ttftSec !== null) tipParts.push(`TTFT ${fmtSecShort(s.ttftSec)}`);
      return `<rect class="chart-hit" data-step-idx="${s.stepIndex}" x="${rx.toFixed(2)}" y="0" width="${Math.max(4, rw).toFixed(2)}" height="${H}"><title>${esc(tipParts.join(' · '))}</title></rect>`;
    })
    .join('');

  const sliceLabel = t.recentCountSlice(n, totalLen);
  const avgLabel = avgSpeed !== null ? t.avgSpeedSlice(avgSpeed.toFixed(1)) : t.cacheOnlyData;

  return `
    <div class="dual-chart-box">
      <div class="dual-chart-head num">
        <span>${sliceLabel}</span>
        <span>${avgLabel}</span>
      </div>
      <div class="dual-chart-svg-wrap">
        <svg class="dual-chart-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(t.recentThroughputAndCache)}">
          <defs>
            <linearGradient id="speedAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="var(--blue-stroke)" stop-opacity="0.30" />
              <stop offset="100%" stop-color="var(--blue-stroke)" stop-opacity="0.02" />
            </linearGradient>
          </defs>
          ${
            avgLineY !== null
              ? `<line x1="${padL}" y1="${avgLineY.toFixed(2)}" x2="${W - padR}" y2="${avgLineY.toFixed(2)}" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" stroke-dasharray="3 3" vector-effect="non-scaling-stroke" />`
              : ''
          }
          ${
            selCachePt
              ? `<line x1="${selCachePt.x.toFixed(2)}" y1="${padT}" x2="${selCachePt.x.toFixed(2)}" y2="${bottomY}" stroke="currentColor" stroke-opacity="0.16" stroke-width="1" vector-effect="non-scaling-stroke" />`
              : ''
          }
          ${speedAreaPath ? `<path d="${speedAreaPath}" fill="url(#speedAreaGrad)" />` : ''}
          ${
            speedPath
              ? `<path d="${speedPath}" fill="none" stroke="var(--blue-stroke)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />`
              : ''
          }
          ${
            cachePath
              ? `<path d="${cachePath}" fill="none" stroke="var(--green)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />`
              : ''
          }
          ${
            selCachePt
              ? `<circle cx="${selCachePt.x.toFixed(2)}" cy="${selCachePt.y.toFixed(2)}" r="4.5" fill="var(--green)" fill-opacity="0.22" />
                 <circle cx="${selCachePt.x.toFixed(2)}" cy="${selCachePt.y.toFixed(2)}" r="2.4" fill="var(--green)" />`
              : ''
          }
          ${
            selSpeedPt
              ? `<circle cx="${selSpeedPt.x.toFixed(2)}" cy="${selSpeedPt.y.toFixed(2)}" r="5" fill="var(--blue-stroke)" fill-opacity="0.28" />
                 <circle cx="${selSpeedPt.x.toFixed(2)}" cy="${selSpeedPt.y.toFixed(2)}" r="2.6" fill="var(--blue)" />`
              : ''
          }
          ${hitRects}
        </svg>
      </div>
      <div class="dual-chart-legend">
        <span class="legend-item"><span class="legend-dash speed"></span>${t.legendSpeed}</span>
        <span class="legend-item"><span class="legend-dash cache"></span>${t.legendCache}</span>
      </div>
      <div class="dual-chart-foot num">
        <div class="dual-chart-foot-metrics">
          <span>${t.outputShort} <strong>${fmtTokens(activeStep.output)}</strong></span>
          ${activeStep.ttftSec !== null ? `<span>TTFT <strong>${fmtSecShort(activeStep.ttftSec)}</strong></span>` : ''}
          ${activeStep.tokPerSec !== null ? `<span>${t.speedShort} <strong style="color:var(--blue)">${activeStep.tokPerSec.toFixed(1)} tok/s</strong></span>` : ''}
        </div>
        ${activeStep.isStreaming ? `<span class="stream-tag">${t.streamingTag}</span>` : ''}
      </div>
    </div>
  `;
}

function renderTimelineCard(convo) {
  const t = L();
  const tl = convo.timeline || [];
  if (tl.length === 0) return '';

  const hasSpeedData = tl.some((s) => s.tokPerSec !== null && Number.isFinite(s.tokPerSec));
  const preferredMode = state.chartModeOverride || state.settings.defaultChartMode || 'auto';
  const activeMode =
    preferredMode === 'auto'
      ? hasSpeedData && tl.length >= 2
        ? 'curve'
        : 'bars'
      : preferredMode === 'curve' && tl.length < 2
        ? 'bars'
        : preferredMode;

  let activePos = tl.findIndex((s) => s.stepIndex === state.selectedStepIndex);
  if (activePos === -1) activePos = tl.length - 1;
  const activeStep = tl[activePos];
  const hasPrev = activePos > 0;
  const hasNext = activePos < tl.length - 1;
  const ev = cacheEventLabel(activeStep.cacheEvent);

  let chartVisualHtml = '';
  let titleText = hasSpeedData ? t.recentThroughputAndCache : t.cacheHitTrend;

  if (activeMode === 'curve') {
    const visibleCount = computeVisibleCurveCount(tl.length);
    const visibleTl = tl.slice(-visibleCount);
    chartVisualHtml = renderDualCurveChart(visibleTl, activeStep, tl.length);
  } else {
    const visibleCount = computeVisibleBarCount(tl.length);
    const visibleTl = tl.slice(-visibleCount);
    const barsHtml = visibleTl
      .map((s) => {
        const h = Math.max(8, Math.round(s.cacheHitRate * 100));
        const cls = hitBarClass(s.cacheHitRate);
        const isSel = s.stepIndex === activeStep.stepIndex;
        const tip = `Step #${s.stepIndex} (Turn ${s.turnIndex}) · ${s.actualModel || s.modelLabel} · Hit ${fmtPct(s.cacheHitRate)}${s.tokPerSec !== null ? ` · ${s.tokPerSec.toFixed(1)} tok/s` : ''}`;
        return `
          <div class="spark-col ${isSel ? 'selected' : ''}" data-step-idx="${s.stepIndex}" title="${esc(tip)}">
            <div class="spark-bar ${cls}" style="height:${h}%"></div>
          </div>
        `;
      })
      .join('');
    titleText = t.cacheHitTrendCount(visibleTl.length, tl.length);
    chartVisualHtml = `<div class="spark-bars" id="spark-bars">${barsHtml}</div>`;
  }

  const outBreakdownText =
    activeStep.hasOutputBreakdown &&
    activeStep.thinkingTokens !== null &&
    activeStep.responseTokens !== null
      ? ` <span style="color:var(--text-3)">(${t.thinkShort} ${fmtTokens(activeStep.thinkingTokens)} / ${t.respShort} ${fmtTokens(activeStep.responseTokens)})</span>`
      : '';

  const showEnum = Boolean(state.settings.showEnumInline);
  const stepTip = modelTooltip(activeStep.modelLabel, activeStep.actualModel, activeStep.modelEnum);

  return `
    <div class="card">
      <div class="card-section">
        <div class="section-header">
          <span class="section-title">${titleText}</span>
          <div class="segmented" role="tablist">
            <button type="button" class="seg-btn ${activeMode === 'curve' ? 'active' : ''}" data-chart-mode="curve" ${tl.length < 2 ? 'disabled' : ''}>${t.chartCurve}</button>
            <button type="button" class="seg-btn ${activeMode === 'bars' ? 'active' : ''}" data-chart-mode="bars">${t.chartBars}</button>
          </div>
        </div>
        <div class="spark-wrap">
          ${chartVisualHtml}
          <div class="spark-detail">
            <div class="spark-detail-top">
              <span class="spark-detail-title" title="${esc(stepTip)}">
                <span>Step #${activeStep.stepIndex} · Turn ${activeStep.turnIndex}</span>
                <span class="model-tier-sub">${esc(activeStep.modelLabel)}</span>
                ${
                  activeStep.actualModel
                    ? `<span class="route-arrow">→</span><span class="actual-model-pill" title="${esc(stepTip)}">${esc(activeStep.actualModel)}</span>`
                    : ''
                }
                ${
                  showEnum && activeStep.modelEnum
                    ? `<span class="enum-chip" title="${esc(activeStep.modelEnum)}">${esc(shortModelEnum(activeStep.modelEnum))}</span>`
                    : ''
                }
              </span>
              <div class="spark-detail-right">
                <button type="button" class="step-nav-btn" id="btn-step-prev" ${hasPrev ? '' : 'disabled'} title="${t.prevStep}">‹</button>
                <button type="button" class="step-nav-btn" id="btn-step-next" ${hasNext ? '' : 'disabled'} title="${t.nextStep}">›</button>
                <span class="pill ${hitColorClass(activeStep.cacheHitRate)} num">Hit ${fmtPct(activeStep.cacheHitRate)}</span>
              </div>
            </div>
            <div class="spark-detail-grid num">
              <span>Cache: <strong>${fmtTokens(activeStep.cacheRead)}</strong></span>
              <span>New In: <strong>${fmtTokens(activeStep.uncachedInput)}</strong></span>
              <span>Out: <strong>${fmtTokens(activeStep.output)}</strong>${outBreakdownText}</span>
              ${activeStep.tokPerSec !== null ? `<span>${t.speedShort}: <strong style="color:var(--blue)">${activeStep.tokPerSec.toFixed(1)} tok/s</strong></span>` : ''}
              ${activeStep.ttftSec !== null ? `<span>TTFT: <strong>${fmtSecShort(activeStep.ttftSec)}</strong></span>` : ''}
              <span>Est: <strong>${fmtUsd(activeStep.totalUsd)}</strong></span>
              ${activeStep.silentRouteSwitch ? `<span class="pill blue">${t.routeSwitched}</span>` : ''}
              ${ev ? `<span class="pill ${ev.cls}">${ev.text}</span>` : ''}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderModelsCard(convo) {
  const t = L();
  const models = convo.byModel || [];
  if (models.length === 0) return '';
  const hasActual = models.some((m) => Boolean(m.actualModel));
  const showEnum = Boolean(state.settings.showEnumInline);
  return `
    <div class="card">
      <div class="card-section">
        <div class="section-header">
          <span class="section-title">${hasActual ? t.byActualModel : t.byModel}</span>
          <span class="section-sub num">${hasActual ? t.backendRoutesCount(models.length) : t.modelsCount(models.length)}</span>
        </div>
        <div>
          ${models
            .map((m) => {
              const tip = modelTooltip(m.modelLabel, m.actualModel, m.modelEnum);
              return `
            <div class="model-row">
              <div class="model-head">
                <div class="model-head-left" title="${esc(tip)}">
                  <span class="model-name">${esc(m.modelLabel)}</span>
                  ${
                    m.actualModel
                      ? `<span class="route-arrow">→</span><span class="actual-model-pill" title="${esc(tip)}">${esc(m.actualModel)}</span>`
                      : ''
                  }
                  ${
                    showEnum && m.modelEnum
                      ? `<span class="enum-chip" title="${esc(m.modelEnum)}">${esc(shortModelEnum(m.modelEnum))}</span>`
                      : ''
                  }
                </div>
                <span class="num" style="font-weight:600;flex-shrink:0">${fmtUsd(m.totalUsd)}</span>
              </div>
              <div class="model-meta num">
                <span>${t.callsCount(m.stepCount)}</span>
                <span>Hit <strong style="color:${hitColorVar(m.cacheHitRate)}">${fmtPct(m.cacheHitRate)}</strong></span>
                ${m.avgTokPerSec !== null ? `<span>${t.avgSpeedShort} <strong style="color:var(--blue)">${m.avgTokPerSec.toFixed(1)} tok/s</strong></span>` : ''}
                ${m.avgTtftSec !== null ? `<span>TTFT ${fmtSecShort(m.avgTtftSec)}</span>` : ''}
                <span>Cache ${fmtTokens(m.cacheRead)}</span>
                <span>In ${fmtTokens(m.uncachedInput)}</span>
                <span>Out ${fmtTokens(m.output)}</span>
              </div>
            </div>
          `;
            })
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function renderTurnsCard(convo) {
  const t = L();
  const turns = convo.turns || [];
  if (turns.length === 0) return '';
  return `
    <div class="card">
      <div class="card-section" style="padding-bottom:8px">
        <div class="section-header" style="margin-bottom:2px">
          <span class="section-title">${t.turnsDetailTitle}</span>
          <span class="section-sub num">${t.turnsSummary(turns.length, convo.totalTurnsCount, convo.compactionCount)}</span>
        </div>
      </div>
      <div class="turn-list">
        ${turns
          .map((turn) => {
            const isOpen = state.expandedTurns.has(turn.turnIndex);
            return `
              <div class="turn-item ${isOpen ? 'open' : ''}" data-turn="${turn.turnIndex}">
                <button class="turn-summary" data-toggle-turn="${turn.turnIndex}">
                  <div class="turn-top">
                    <div class="turn-prompt">
                      <svg class="turn-chev" width="12" height="12" viewBox="0 0 16 16" fill="none">
                        <path d="M6 4l4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                      <span class="turn-prompt-text">#${turn.turnIndex} ${esc(turn.prompt)}</span>
                    </div>
                    <span class="num" style="font-size:0.75rem;font-weight:600;flex-shrink:0">${fmtUsd(turn.totalUsd)}</span>
                  </div>
                  <div class="turn-stats num">
                    <span style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap">
                      <span class="pill ${hitColorClass(turn.cacheHitRate)}">Hit ${fmtPct(turn.cacheHitRate)}</span>
                      <span>${t.stepsCount(turn.stepCount)}</span>
                      ${turn.avgTokPerSec !== null ? `<span style="color:var(--blue)">${turn.avgTokPerSec.toFixed(1)} tok/s</span>` : ''}
                      ${turn.compactedBefore ? `<span class="pill amber">${t.compactedTag}</span>` : ''}
                    </span>
                    <span>Cache ${fmtTokens(turn.cacheRead)} · In ${fmtTokens(turn.uncachedInput)} · Out ${fmtTokens(turn.output)}</span>
                  </div>
                </button>
                <div class="turn-steps">
                  ${
                    turn.truncatedSteps > 0
                      ? `<div class="section-sub">${t.truncatedStepsHint(turn.truncatedSteps)}</div>`
                      : ''
                  }
                  ${turn.steps
                    .map((s) => {
                      const ev = cacheEventLabel(s.cacheEvent);
                      const showEnum = Boolean(state.settings.showEnumInline);
                      const sTip = modelTooltip(s.modelLabel, s.actualModel, s.modelEnum);
                      return `
                        <div class="step-row">
                          <div class="step-top">
                            <span style="display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;font-weight:500" title="${esc(sTip)}">
                              <span>Step #${s.stepIndex}</span>
                              <span class="model-tier-sub">${esc(s.modelLabel)}</span>
                              ${
                                s.actualModel
                                  ? `<span class="route-arrow">→</span><span class="actual-model-pill" title="${esc(sTip)}">${esc(s.actualModel)}</span>`
                                  : ''
                              }
                              ${
                                showEnum && s.modelEnum
                                  ? `<span class="enum-chip" title="${esc(s.modelEnum)}">${esc(shortModelEnum(s.modelEnum))}</span>`
                                  : ''
                              }
                            </span>
                            <span style="display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap" class="num">
                              ${s.silentRouteSwitch ? `<span class="pill blue">${t.routeSwitched}</span>` : ''}
                              ${ev ? `<span class="pill ${ev.cls}">${ev.text}</span>` : ''}
                              <span style="color:${hitColorVar(s.cacheHitRate)};font-weight:500">${fmtPct(s.cacheHitRate)}</span>
                              <span style="font-weight:600">${fmtUsd(s.totalUsd)}</span>
                            </span>
                          </div>
                          <div class="step-nums num">
                            <span>Cache: ${fmtTokens(s.cacheRead)}</span>
                            <span>New In: ${fmtTokens(s.uncachedInput)}</span>
                            <span>Out: ${fmtTokens(s.output)}${s.hasOutputBreakdown && s.thinkingTokens !== null && s.responseTokens !== null ? ` (${t.thinkShort} ${fmtTokens(s.thinkingTokens)}/${t.respShort} ${fmtTokens(s.responseTokens)})` : ''}</span>
                            ${s.tokPerSec !== null ? `<span style="color:var(--blue)">${s.tokPerSec.toFixed(1)} tok/s</span>` : ''}
                            ${s.ttftSec !== null ? `<span>TTFT ${fmtSecShort(s.ttftSec)}</span>` : ''}
                            ${s.toolCallCount > 0 ? `<span>Tools: ${s.toolCallCount}</span>` : ''}
                          </div>
                        </div>
                      `;
                    })
                    .join('')}
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

function render() {
  const root = document.getElementById('app');
  if (!root) return;

  const t = L();
  const snap = state.snapshot;
  const convo = snap?.conversation;
  const convos = snap?.conversations || [];

  const refreshSvg = `
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
      <path d="M13.5 8a5.5 5.5 0 1 1-1.36-3.62M13.5 2.5v2.75h-2.75" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;

  const gearSvg = `
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="2.3" stroke="currentColor" stroke-width="1.4"/>
      <path d="M8 1.8v1.5M8 12.7v1.5M1.8 8h1.5M12.7 8h1.5M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M12.4 3.6l-1.1 1.1M4.7 11.3l-1.1 1.1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
    </svg>
  `;

  let bodyHtml = '';
  if (state.activeModal === 'settings') {
    bodyHtml = renderSettingsPanel();
  } else if (!snap) {
    bodyHtml = `
      <div class="card">
        <div class="empty-state">
          ${state.error ? esc(t.readFailed(state.error)) : t.loading}
        </div>
      </div>
    `;
  } else if (state.activeModal === 'pricing') {
    bodyHtml = renderPricingEditor(snap.pricing);
  } else if (!convo) {
    bodyHtml = `
      <div class="card">
        <div class="empty-state">${t.emptyTranscript}</div>
      </div>
    `;
  } else {
    const activeScope = state.scope === 'turn' && convo.latestTurn ? convo.latestTurn : convo.totals;
    const isTurnScope = state.scope === 'turn' && Boolean(convo.latestTurn);
    const latest = convo.latestStep;

    const maxCtx = latest?.maxContextTokens || 512000;
    const latestTotalIn = latest?.totalInput || 0;
    const latestCachePctOfCtx = maxCtx > 0 ? Math.min(100, ((latest?.cacheRead || 0) / maxCtx) * 100) : 0;
    const latestUncachedPctOfCtx =
      maxCtx > 0 ? Math.min(100 - latestCachePctOfCtx, ((latest?.uncachedInput || 0) / maxCtx) * 100) : 0;
    const latestFree = Math.max(0, maxCtx - latestTotalIn);
    const ctxUsedPct = maxCtx > 0 ? Math.round((latestTotalIn / maxCtx) * 100) : 0;
    const ctxWarnCls = ctxUsedPct >= 93 ? 'danger' : ctxUsedPct >= 80 ? 'warn' : '';

    const actualModelId = latest?.actualModel || convo.latestActualModel || null;
    const activeModelEnum = latest?.modelEnum || convo.latestModelEnum || null;
    const actualModelList = convo.actualModels || [];
    const showEnumInline = Boolean(state.settings.showEnumInline);
    const routesSummary =
      actualModelList.length > 1
        ? `${t.allRoutesLabel}: ${actualModelList
            .map((x) => {
              const enumPart = x.modelEnum ? ` [${shortModelEnum(x.modelEnum)}]` : '';
              return `${x.id}${enumPart} (${t.timesUnit(x.count)})`;
            })
            .join(', ')}`
        : '';
    const actualModelsTooltip = modelTooltip(
      latest?.modelLabel,
      actualModelId,
      activeModelEnum,
      routesSummary
    );

    const hasPerfStats =
      activeScope.avgTokPerSec !== null ||
      activeScope.avgTtftSec !== null ||
      activeScope.latestTtftSec !== null ||
      (activeScope.modelTimeSec || 0) > 0 ||
      (activeScope.toolTimeSec || 0) > 0;

    const primaryCardHtml = `
      <div class="card">
        ${
          latest
            ? `
          <div class="card-section">
            <div class="section-header" style="margin-bottom:8px">
              <span class="section-title">${t.latestContextTitle}</span>
              ${
                activeModelEnum && !showEnumInline
                  ? `<span class="section-sub" title="${esc(actualModelsTooltip)}">${t.hoverEnumHint}</span>`
                  : ''
              }
            </div>
            <div class="actual-model-row" title="${esc(actualModelsTooltip)}">
              <div class="actual-model-top">
                <span class="actual-model-label">
                  <span>${t.actualModel}</span>
                  ${
                    actualModelList.length > 1
                      ? `<span class="pill blue" title="${esc(actualModelsTooltip)}">${t.routesCount(actualModelList.length)}</span>`
                      : ''
                  }
                </span>
                ${
                  showEnumInline && activeModelEnum
                    ? `<span class="enum-chip" title="${esc(activeModelEnum)}">${esc(shortModelEnum(activeModelEnum))}</span>`
                    : ''
                }
              </div>
              <div class="actual-model-pair">
                <span class="ui-tier-chip" title="${esc(actualModelsTooltip)}">${esc(latest.modelLabel)}</span>
                ${
                  actualModelId
                    ? `<span class="actual-model-right"><span class="route-arrow">→</span><span class="actual-model-badge" title="${esc(actualModelsTooltip)}">${esc(actualModelId)}</span></span>`
                    : ''
                }
              </div>
            </div>
            <div class="metric-headline num">
              <span class="metric-big ${ctxWarnCls}">${t.usedPct(ctxUsedPct)}${ctxUsedPct >= 85 ? t.nearCompaction : ''}</span>
              <span class="metric-muted">${t.tokensOf(fmtTokens(latestTotalIn), fmtTokens(maxCtx))}</span>
            </div>
            <div class="progress-track" role="img" aria-label="${ctxUsedPct}% context used">
              <div class="bar-cache" style="width:${latestCachePctOfCtx.toFixed(2)}%" title="Cache Hit: ${fmtTokens(latest.cacheRead)}"></div>
              <div class="bar-input" style="width:${latestUncachedPctOfCtx.toFixed(2)}%" title="Uncached Input: ${fmtTokens(latest.uncachedInput)}"></div>
            </div>
            <dl class="kv-list">
              <div class="kv-row">
                <span class="swatch cache"></span>
                <dt class="kv-label">${t.cacheRead} <span class="sub">${t.stepHitSub(fmtPct(latest.cacheHitRate))}</span></dt>
                <dd class="kv-val num">${fmtTokens(latest.cacheRead)}</dd>
              </div>
              <div class="kv-row">
                <span class="swatch input"></span>
                <dt class="kv-label">${t.uncachedInput}</dt>
                <dd class="kv-val num">${fmtTokens(latest.uncachedInput)}</dd>
              </div>
              <div class="kv-row">
                <span class="swatch free"></span>
                <dt class="kv-label">${t.freeCtx}</dt>
                <dd class="kv-val num">${fmtTokens(latestFree)}</dd>
              </div>
            </dl>
          </div>
        `
            : ''
        }

        <div class="card-section">
          <div class="section-header">
            <span class="section-title">${t.cacheHitAndCost}</span>
            <div class="segmented" role="tablist">
              <button class="seg-btn ${isTurnScope ? 'active' : ''}" data-scope="turn" ${!convo.latestTurn ? 'disabled' : ''}>${t.scopeTurn}</button>
              <button class="seg-btn ${!isTurnScope ? 'active' : ''}" data-scope="all">${t.scopeAll}</button>
            </div>
          </div>

          <div class="ring-row">
            <div class="ring-left">
              <span class="ring-title">${isTurnScope ? t.turnCacheHitTitle(convo.latestTurn.turnIndex) : t.allCacheHitTitle}</span>
              <span class="ring-sub num">${t.turnsStepsSub(convo.turnCount, activeScope.stepCount, activeScope.toolCallCount, isTurnScope)}</span>
            </div>
            <div class="ring-right">
              <span class="ring-value num">${fmtPct(activeScope.cacheHitRate)}</span>
              ${renderRing(activeScope.cacheHitRate, hitColorVar(activeScope.cacheHitRate))}
            </div>
          </div>

          ${
            latest
              ? `
            <div class="ring-row" style="margin-bottom:10px">
              <div class="ring-left">
                <span class="ring-title">${t.latestStepHitTitle}</span>
                <span class="ring-sub num">Step #${latest.stepIndex} · ${fmtRelativeTime(latest.createdAt)}</span>
              </div>
              <div class="ring-right">
                <span class="ring-value num">${fmtPct(latest.cacheHitRate)}</span>
                ${renderRing(latest.cacheHitRate, hitColorVar(latest.cacheHitRate))}
              </div>
            </div>
          `
              : ''
          }

          <dl class="kv-list">
            <div class="kv-row">
              <span class="swatch cache"></span>
              <dt class="kv-label">${t.cacheRead} <span class="sub">${t.cumulativeCacheSub}</span></dt>
              <dd class="kv-val num">
                <span>${fmtTokens(activeScope.cacheRead)}</span>
                <span class="kv-cost">${fmtUsd(activeScope.cacheReadUsd)}</span>
              </dd>
            </div>
            <div class="kv-row">
              <span class="swatch input"></span>
              <dt class="kv-label">${t.uncachedInput} <span class="sub">${t.newInputSub}</span></dt>
              <dd class="kv-val num">
                <span>${fmtTokens(activeScope.uncachedInput)}</span>
                <span class="kv-cost">${fmtUsd(activeScope.inputUsd)}</span>
              </dd>
            </div>
            <div class="kv-row">
              <span class="swatch output"></span>
              <dt class="kv-label">${t.outputLabel} <span class="sub">${activeScope.hasOutputBreakdown ? t.outputSplitSub : t.outputIncThinkSub}</span></dt>
              <dd class="kv-val num">
                <span>${fmtTokens(activeScope.output)}</span>
                <span class="kv-cost">${fmtUsd(activeScope.outputUsd)}</span>
              </dd>
            </div>
            ${
              activeScope.hasOutputBreakdown
                ? `
              <div class="kv-sub-breakdown num">
                <span><span class="sub-dot think"></span>${t.thinkingLabel} <strong>${fmtTokens(activeScope.thinkingTokens)}</strong></span>
                <span><span class="sub-dot resp"></span>${t.responseLabel} <strong>${fmtTokens(activeScope.responseTokens)}</strong></span>
              </div>
            `
                : ''
            }
          </dl>

          <div class="total-cost-row">
            <div>
              <div class="total-cost-label">${isTurnScope ? t.turnEstCost : t.allEstCost}</div>
              ${
                activeScope.savedByCacheUsd > 0.0001
                  ? `<div class="saved-badge num">${t.savedByCache(fmtUsd(activeScope.savedByCacheUsd))}</div>`
                  : ''
              }
            </div>
            <div class="total-cost-val num">${fmtUsd(activeScope.totalUsd)}</div>
          </div>
          ${
            !hasPerfStats
              ? `
            <div class="footnote">
              <span>${t.footnoteLeft}</span>
              <span class="num" id="sync-time-label">${state.lastSyncedLabel ? t.syncedAt(state.lastSyncedLabel) : ''}</span>
            </div>
          `
              : ''
          }
        </div>

        ${
          hasPerfStats
            ? `
          <div class="card-section">
            <div class="section-header" style="margin-bottom:8px">
              <span class="section-title">${t.speedAndLatency}</span>
              <span class="section-sub num">${isTurnScope ? t.turnStatsSub : t.allStatsSub}</span>
            </div>
            <div class="perf-list num">
              ${
                activeScope.avgTokPerSec !== null
                  ? `
                <div class="perf-row">
                  <span class="perf-label">${t.avgSpeed}</span>
                  <span class="perf-val">${fmtTokPerSec(activeScope.avgTokPerSec)}</span>
                </div>
                <div class="perf-row">
                  <span class="perf-label">${t.peakSpeed}</span>
                  <span class="perf-val">${fmtTokPerSec(activeScope.peakTokPerSec)}</span>
                </div>
                <div class="perf-row">
                  <span class="perf-label">${t.latestSpeed}</span>
                  <span class="perf-val">${fmtTokPerSec(activeScope.latestTokPerSec)}</span>
                </div>
                <div class="perf-divider"></div>
              `
                  : ''
              }
              <div class="perf-row">
                <span class="perf-label">${t.modelTime}</span>
                <span class="perf-val">${fmtDuration(activeScope.modelTimeSec)}</span>
              </div>
              <div class="perf-row">
                <span class="perf-label">${t.toolTime}</span>
                <span class="perf-val">${fmtDuration(activeScope.toolTimeSec)}</span>
              </div>
              <div class="perf-row">
                <span class="perf-label">${t.ttftLabel}</span>
                <span class="perf-val">
                  ${fmtSecShort(activeScope.latestTtftSec ?? activeScope.avgTtftSec)}${
                    activeScope.ttftCount > 1 && activeScope.avgTtftSec !== null
                      ? `<span class="perf-sub">${t.avgShort(fmtSecShort(activeScope.avgTtftSec))}</span>`
                      : ''
                  }
                </span>
              </div>
            </div>
            <div class="footnote">
              <span>${t.footnoteLeft}</span>
              <span class="num" id="sync-time-label">${state.lastSyncedLabel ? t.syncedAt(state.lastSyncedLabel) : ''}</span>
            </div>
          </div>
        `
            : ''
        }
      </div>
    `;

    bodyHtml = `
      <div class="grid-layout">
        <div class="col-stack">
          ${primaryCardHtml}
          ${renderModelsCard(convo)}
        </div>
        <div class="col-stack">
          ${renderTimelineCard(convo)}
          ${renderTurnsCard(convo)}
        </div>
      </div>
    `;
  }

  const refreshSec = (state.settings.refreshIntervalMs || 1000) / 1000;

  root.innerHTML = `
    <div class="app-shell">
      <div class="topbar">
        <div class="topbar-left">
          <span class="brand-title">${esc(t.brandTitle)}</span>
          <button class="live-pill ${state.autoRefresh ? 'active' : ''}" id="btn-live" title="${esc(t.toggleLiveTitle(refreshSec))}">
            <span class="live-dot"></span>
            <span>${state.autoRefresh ? t.live : t.paused}</span>
          </button>
        </div>
        <div class="topbar-actions">
          <button class="icon-btn lang-btn" id="btn-lang-toggle" title="${esc(t.langSwitchTitle)}">${t.langBtnText}</button>
          <button class="icon-btn ${state.activeModal === 'pricing' ? 'active' : ''}" id="btn-pricing" title="${esc(t.pricingBtnTitle)}">${t.pricingBtnText}</button>
          <button class="icon-btn square ${state.activeModal === 'settings' ? 'active' : ''}" id="btn-settings" title="${esc(t.settingsBtnTitle)}">${gearSvg}</button>
          <button class="icon-btn square" id="btn-refresh" title="${esc(t.refreshBtnTitle)}">${refreshSvg}</button>
        </div>
      </div>

      ${
        !state.activeModal
          ? `
        <div class="convo-bar">
          <div class="convo-dropdown-wrap" id="convo-dropdown-wrap">
            <button type="button" class="convo-trigger ${state.dropdownOpen ? 'open' : ''}" id="convo-trigger" aria-haspopup="listbox" aria-expanded="${state.dropdownOpen ? 'true' : 'false'}">
              <span class="convo-trigger-label">${
                convo
                  ? `${convo.isSubagent ? '[Sub] ' : ''}${esc(convo.title)} · ${esc(convo.id.slice(0, 8))}`
                  : t.selectConvo
              }</span>
              <svg class="convo-trigger-chev" width="12" height="12" viewBox="0 0 16 16" fill="none">
                <path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            ${
              state.dropdownOpen
                ? `
              <div class="convo-menu" id="convo-menu" role="listbox">
                ${convos
                  .map((c) => {
                    const isAct = convo && convo.id === c.id;
                    return `
                      <button type="button" class="convo-option ${isAct ? 'active' : ''}" data-pick-convo="${esc(c.id)}" role="option" aria-selected="${isAct ? 'true' : 'false'}">
                        <div class="convo-option-main">
                          <div class="convo-option-title">${c.isSubagent ? '[Sub] ' : ''}${esc(c.title)}</div>
                          <div class="convo-option-meta num">${esc(c.id.slice(0, 8))}${c.lastModelLabel ? ` · ${esc(c.lastModelLabel)}` : ''} · ${fmtRelativeTime(c.updatedAt)}</div>
                        </div>
                        ${
                          isAct
                            ? `<svg class="convo-option-check" width="14" height="14" viewBox="0 0 16 16" fill="none">
                                 <path d="M3.5 8.5l3 3 6-6.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
                               </svg>`
                            : ''
                        }
                      </button>
                    `;
                  })
                  .join('')}
              </div>
            `
                : ''
            }
          </div>
          <button class="icon-btn ${state.autoFollow ? 'follow-on' : ''}" id="btn-follow" title="${esc(state.autoFollow ? t.autoFollowOnTitle : t.autoFollowOffTitle)}">
            <span>${state.autoFollow ? t.autoFollowOn : t.autoFollowOff}</span>
          </button>
        </div>
        ${
          convo
            ? `<div class="section-sub num" style="padding:0 2px;display:flex;justify-content:space-between;align-items:center;gap:8px">
                <span>${state.autoFollow ? t.followingStatus(esc(convo.id.slice(0, 8))) : t.lockedStatus(esc(convo.id.slice(0, 8)))}</span>
                <label class="toggle-check" title="${esc(t.showSubagentsTitle)}">
                  <input type="checkbox" id="chk-subagents" ${state.includeSubagents ? 'checked' : ''} />
                  <span>${t.showSubagents}</span>
                </label>
              </div>`
            : ''
        }
      `
          : ''
      }

      ${bodyHtml}
    </div>
  `;

  bindEvents();
}

function bindEvents() {
  const btnLive = document.getElementById('btn-live');
  if (btnLive) {
    btnLive.addEventListener('click', () => {
      state.autoRefresh = !state.autoRefresh;
      resetAutoRefreshTimer();
      render();
    });
  }

  const btnLangToggle = document.getElementById('btn-lang-toggle');
  if (btnLangToggle) {
    btnLangToggle.addEventListener('click', () => {
      const nextLang = getEffectiveLang() === 'zh' ? 'en' : 'zh';
      persistSettingsDebounced({ lang: nextLang });
      render();
    });
  }

  const btnRefresh = document.getElementById('btn-refresh');
  if (btnRefresh) {
    btnRefresh.addEventListener('click', () => fetchSnapshot({ silent: false }));
  }

  const btnPricing = document.getElementById('btn-pricing');
  if (btnPricing) {
    btnPricing.addEventListener('click', () => {
      state.dropdownOpen = false;
      state.activeModal = state.activeModal === 'pricing' ? null : 'pricing';
      render();
    });
  }

  const btnSettings = document.getElementById('btn-settings');
  if (btnSettings) {
    btnSettings.addEventListener('click', () => {
      state.dropdownOpen = false;
      state.activeModal = state.activeModal === 'settings' ? null : 'settings';
      render();
    });
  }

  const closeModal = () => {
    state.activeModal = null;
    render();
  };
  document.getElementById('btn-close-modal')?.addEventListener('click', closeModal);
  document.getElementById('btn-close-modal-bottom')?.addEventListener('click', closeModal);

  // Settings panel live controls
  document.querySelectorAll('[data-set-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-set-lang');
      if (val && val !== state.settings.lang) {
        persistSettingsDebounced({ lang: val });
        render();
      }
    });
  });

  document.querySelectorAll('[data-set-font]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-set-font');
      if (val && val !== state.settings.fontFamily) {
        persistSettingsDebounced({ fontFamily: val });
        render();
      }
    });
  });

  const applyFontSize = (nextSize, rerender = true) => {
    const clamped = Math.max(11, Math.min(18, Math.round(Number(nextSize) || 13)));
    if (clamped === state.settings.fontSize) return;
    persistSettingsDebounced({ fontSize: clamped });
    if (rerender) {
      render();
    } else {
      const lbl = document.getElementById('lbl-font-size');
      if (lbl) lbl.textContent = `${clamped}px`;
      const dec = document.getElementById('btn-font-dec');
      const inc = document.getElementById('btn-font-inc');
      if (dec) dec.disabled = clamped <= 11;
      if (inc) inc.disabled = clamped >= 18;
    }
  };

  document.getElementById('rng-font-size')?.addEventListener('input', (e) => {
    applyFontSize(e.target.value, false);
  });
  document.getElementById('rng-font-size')?.addEventListener('change', (e) => {
    applyFontSize(e.target.value, true);
  });
  document.getElementById('btn-font-dec')?.addEventListener('click', () => {
    applyFontSize(state.settings.fontSize - 1, true);
  });
  document.getElementById('btn-font-inc')?.addEventListener('click', () => {
    applyFontSize(state.settings.fontSize + 1, true);
  });

  document.querySelectorAll('[data-set-density]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-set-density');
      if (val && val !== state.settings.density) {
        persistSettingsDebounced({ density: val });
        render();
      }
    });
  });

  document.querySelectorAll('[data-set-refresh]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = Number(btn.getAttribute('data-set-refresh'));
      if (Number.isFinite(val) && val !== state.settings.refreshIntervalMs) {
        persistSettingsDebounced({ refreshIntervalMs: val });
        resetAutoRefreshTimer();
        render();
      }
    });
  });

  document.querySelectorAll('[data-set-defchart]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-set-defchart');
      if (val && val !== state.settings.defaultChartMode) {
        state.chartModeOverride = null;
        persistSettingsDebounced({ defaultChartMode: val });
        render();
      }
    });
  });

  document.getElementById('btn-toggle-enum-inline')?.addEventListener('click', () => {
    persistSettingsDebounced({ showEnumInline: !state.settings.showEnumInline });
    render();
  });

  document.getElementById('btn-toggle-enum-route')?.addEventListener('click', () => {
    persistSettingsDebounced(
      { trackEnumRouteSwitch: !state.settings.trackEnumRouteSwitch },
      { refetchSnapshot: true }
    );
    render();
  });

  document.getElementById('btn-reset-settings')?.addEventListener('click', async () => {
    state.settings = { ...DEFAULT_SETTINGS };
    state.chartModeOverride = null;
    applyAppearanceSettings();
    resetAutoRefreshTimer();
    render();
    try {
      const res = await app.callServerTool({ name: 'reset_settings', arguments: {} });
      if (res?.structuredContent?.settings) {
        state.settings = { ...DEFAULT_SETTINGS, ...res.structuredContent.settings };
        applyAppearanceSettings();
        await fetchSnapshot({ silent: true, forceRender: false });
        render();
      }
    } catch {
      // Ignore
    }
  });

  // Pricing actions
  const btnSavePricing = document.getElementById('btn-save-pricing');
  if (btnSavePricing) {
    btnSavePricing.addEventListener('click', async () => {
      const overrides = {};
      document.querySelectorAll('tr[data-family]').forEach((row) => {
        const fam = row.getAttribute('data-family');
        const input = parseFloat(row.querySelector('[data-field="input"]')?.value ?? '0');
        const cacheRead = parseFloat(row.querySelector('[data-field="cacheRead"]')?.value ?? '0');
        const output = parseFloat(row.querySelector('[data-field="output"]')?.value ?? '0');
        if (fam && Number.isFinite(input) && Number.isFinite(cacheRead) && Number.isFinite(output)) {
          overrides[fam] = { input, cacheRead, output };
        }
      });
      try {
        const res = await app.callServerTool({
          name: 'save_pricing_overrides',
          arguments: {
            overrides,
            conversationId: state.autoFollow ? undefined : state.selectedConversationId || undefined,
            includeSubagents: state.includeSubagents,
          },
        });
        state.activeModal = null;
        if (res?.structuredContent) updateSnapshot(res.structuredContent, { forceRender: true });
        else render();
      } catch (err) {
        state.error = err?.message || String(err);
        state.activeModal = null;
        render();
      }
    });
  }

  const btnResetPricing = document.getElementById('btn-reset-pricing');
  if (btnResetPricing) {
    btnResetPricing.addEventListener('click', async () => {
      try {
        const res = await app.callServerTool({
          name: 'reset_pricing_overrides',
          arguments: {
            conversationId: state.autoFollow ? undefined : state.selectedConversationId || undefined,
            includeSubagents: state.includeSubagents,
          },
        });
        state.activeModal = null;
        if (res?.structuredContent) updateSnapshot(res.structuredContent, { forceRender: true });
        else render();
      } catch (err) {
        state.error = err?.message || String(err);
        state.activeModal = null;
        render();
      }
    });
  }

  const convoTrigger = document.getElementById('convo-trigger');
  if (convoTrigger) {
    convoTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      state.dropdownOpen = !state.dropdownOpen;
      render();
    });
  }

  document.querySelectorAll('[data-pick-convo]').forEach((opt) => {
    opt.addEventListener('click', (e) => {
      e.stopPropagation();
      const val = opt.getAttribute('data-pick-convo');
      state.dropdownOpen = false;
      if (val) {
        state.autoFollow = false;
        state.selectedConversationId = val;
        render();
        fetchSnapshot({ silent: false, forceRender: true });
      }
    });
  });

  const btnFollow = document.getElementById('btn-follow');
  if (btnFollow) {
    btnFollow.addEventListener('click', () => {
      state.dropdownOpen = false;
      state.autoFollow = !state.autoFollow;
      if (state.autoFollow) {
        state.selectedConversationId = null;
        fetchSnapshot({ silent: false, forceRender: true });
      } else {
        if (state.snapshot?.conversation?.id) {
          state.selectedConversationId = state.snapshot.conversation.id;
        }
        render();
      }
    });
  }

  const chkSub = document.getElementById('chk-subagents');
  if (chkSub) {
    chkSub.addEventListener('change', (e) => {
      state.includeSubagents = Boolean(e.target.checked);
      fetchSnapshot({ silent: false });
    });
  }

  document.querySelectorAll('[data-scope]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sc = btn.getAttribute('data-scope');
      if (sc && sc !== state.scope) {
        state.scope = sc;
        render();
      }
    });
  });

  document.querySelectorAll('[data-chart-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-chart-mode');
      if (mode && mode !== state.chartModeOverride) {
        state.chartModeOverride = mode;
        render();
      }
    });
  });

  document.querySelectorAll('[data-toggle-turn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-toggle-turn'));
      if (state.expandedTurns.has(idx)) {
        state.expandedTurns.delete(idx);
      } else {
        state.expandedTurns.add(idx);
      }
      render();
    });
  });

  document.querySelectorAll('[data-step-idx]').forEach((col) => {
    col.addEventListener('click', () => {
      const idx = Number(col.getAttribute('data-step-idx'));
      const tl = state.snapshot?.conversation?.timeline || [];
      const lastIdx = tl.length > 0 ? tl[tl.length - 1].stepIndex : null;
      state.selectedStepIndex = idx;
      state.followingLatestStep = idx === lastIdx;
      render();
    });
  });

  const btnStepPrev = document.getElementById('btn-step-prev');
  if (btnStepPrev) {
    btnStepPrev.addEventListener('click', () => {
      const tl = state.snapshot?.conversation?.timeline || [];
      const pos = tl.findIndex((s) => s.stepIndex === state.selectedStepIndex);
      const cur = pos === -1 ? tl.length - 1 : pos;
      if (cur > 0) {
        state.selectedStepIndex = tl[cur - 1].stepIndex;
        state.followingLatestStep = false;
        render();
      }
    });
  }

  const btnStepNext = document.getElementById('btn-step-next');
  if (btnStepNext) {
    btnStepNext.addEventListener('click', () => {
      const tl = state.snapshot?.conversation?.timeline || [];
      const pos = tl.findIndex((s) => s.stepIndex === state.selectedStepIndex);
      const cur = pos === -1 ? tl.length - 1 : pos;
      if (cur < tl.length - 1) {
        state.selectedStepIndex = tl[cur + 1].stepIndex;
        state.followingLatestStep = cur + 1 === tl.length - 1;
        render();
      }
    });
  }
}

// Register handlers BEFORE connect() so no host notification is missed.
app.ontoolinput = ({ arguments: args } = {}) => {
  if (args && typeof args.conversationId === 'string' && args.conversationId.trim()) {
    state.autoFollow = false;
    state.selectedConversationId = args.conversationId.trim();
  }
  if (!state.snapshot) render();
};

app.ontoolresult = (result) => {
  if (result?.structuredContent) {
    updateSnapshot(result.structuredContent);
  } else {
    fetchSnapshot({ silent: true });
  }
};

app.onhostcontextchanged = (ctx) => {
  applyHostContext(ctx);
};

async function init() {
  applyAppearanceSettings();
  render();
  await app.connect();
  applyHostContext(app.getHostContext());
  resetAutoRefreshTimer();
  setTimeout(() => {
    if (!state.snapshot) {
      fetchSnapshot({ silent: true });
    }
  }, 250);
}

function triggerImmediateSync() {
  if (state.autoRefresh && !state.activeModal && !state.dropdownOpen) {
    fetchSnapshot({ silent: true });
    if (state.autoFollow) {
      setTimeout(() => {
        if (
          document.visibilityState === 'visible' &&
          state.autoRefresh &&
          !state.activeModal &&
          !state.dropdownOpen
        ) {
          fetchSnapshot({ silent: true });
        }
      }, 450);
    }
  }
}

document.addEventListener('click', (e) => {
  if (!state.dropdownOpen) return;
  const wrap = document.getElementById('convo-dropdown-wrap');
  if (wrap && !wrap.contains(e.target)) {
    state.dropdownOpen = false;
    render();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (state.dropdownOpen) {
      state.dropdownOpen = false;
      render();
    } else if (state.activeModal) {
      state.activeModal = null;
      render();
    }
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    triggerImmediateSync();
  }
});

window.addEventListener('focus', () => {
  triggerImmediateSync();
});

function handleViewportResize() {
  if (resizeRaf) cancelAnimationFrame(resizeRaf);
  resizeRaf = requestAnimationFrame(() => {
    resizeRaf = null;
    const nextW = document.documentElement?.clientWidth || window.innerWidth;
    if (Math.abs(nextW - state.viewportWidth) >= 6) {
      state.viewportWidth = nextW;
      if (state.snapshot && !state.activeModal && !state.dropdownOpen) {
        const scrollY = window.scrollY;
        render();
        if (scrollY > 0) window.scrollTo(0, scrollY);
      }
    }
  });
}

window.addEventListener('resize', handleViewportResize);

if (typeof ResizeObserver !== 'undefined' && document.documentElement) {
  new ResizeObserver(handleViewportResize).observe(document.documentElement);
}

init().catch((err) => {
  state.error = err?.message || String(err);
  render();
});
