import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

let DatabaseSync = null;
try {
  ({ DatabaseSync } = await import('node:sqlite'));
} catch {
  // Older Node without built-in node:sqlite; gracefully fall back to transcript-only mode.
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const APP_URI = 'ui://token-monitor/app.html';
const APP_MIME_TYPE = 'text/html;profile=mcp-app';

function getArgValue(prefix) {
  const arg = process.argv.find((a) => a.startsWith(prefix));
  return arg ? arg.slice(prefix.length) : null;
}

const DATA_DIR =
  getArgValue('--data-dir=') ||
  path.join(os.homedir(), '.gemini', 'config', 'plugin-data', 'token-monitor');
const PRICING_FILE = path.join(DATA_DIR, 'pricing.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');
const HTML_OVERRIDE = process.env.TOKEN_MONITOR_APP_HTML || null;
const DEFAULT_HTML_PATH = path.join(PLUGIN_ROOT, 'dist', 'app.html');

const DEFAULT_SETTINGS = {
  lang: 'auto', // 'auto' | 'zh' | 'en'
  fontFamily: 'system', // 'system' | 'inter' | 'jakarta' | 'ibm-plex' | 'jetbrains-mono'
  fontSize: 13, // 11..18 px
  density: 'default', // 'compact' | 'default' | 'comfortable'
  refreshIntervalMs: 1000, // 1000 | 2000 | 3000 | 5000
  defaultChartMode: 'auto', // 'auto' | 'curve' | 'bars'
  showEnumInline: false, // false = tooltip only (default), true = show M535 badge inline
  trackEnumRouteSwitch: true, // true (default) = split/flag route switch on actualModel OR model_enum change
};

const VALID_LANGS = new Set(['auto', 'zh', 'en']);
const VALID_FONTS = new Set(['system', 'inter', 'jakarta', 'ibm-plex', 'jetbrains-mono']);
const VALID_DENSITIES = new Set(['compact', 'default', 'comfortable']);
const VALID_CHART_MODES = new Set(['auto', 'curve', 'bars']);
const VALID_REFRESH_MS = new Set([1000, 2000, 3000, 5000]);

function sanitizeSettings(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const fontSizeNum = Math.round(Number(src.fontSize));
  const refreshNum = Number(src.refreshIntervalMs);
  return {
    lang: VALID_LANGS.has(src.lang) ? src.lang : DEFAULT_SETTINGS.lang,
    fontFamily: VALID_FONTS.has(src.fontFamily) ? src.fontFamily : DEFAULT_SETTINGS.fontFamily,
    fontSize:
      Number.isFinite(fontSizeNum) && fontSizeNum >= 11 && fontSizeNum <= 18
        ? fontSizeNum
        : DEFAULT_SETTINGS.fontSize,
    density: VALID_DENSITIES.has(src.density) ? src.density : DEFAULT_SETTINGS.density,
    refreshIntervalMs: VALID_REFRESH_MS.has(refreshNum)
      ? refreshNum
      : DEFAULT_SETTINGS.refreshIntervalMs,
    defaultChartMode: VALID_CHART_MODES.has(src.defaultChartMode)
      ? src.defaultChartMode
      : DEFAULT_SETTINGS.defaultChartMode,
    showEnumInline:
      typeof src.showEnumInline === 'boolean'
        ? src.showEnumInline
        : DEFAULT_SETTINGS.showEnumInline,
    trackEnumRouteSwitch:
      typeof src.trackEnumRouteSwitch === 'boolean'
        ? src.trackEnumRouteSwitch
        : DEFAULT_SETTINGS.trackEnumRouteSwitch,
  };
}

function loadSettings() {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      const raw = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
      return sanitizeSettings(raw);
    }
  } catch {
    // Ignore malformed user settings file and fall back to defaults.
  }
  return { ...DEFAULT_SETTINGS };
}

function saveSettings(partial) {
  const current = loadSettings();
  const merged = sanitizeSettings({ ...current, ...(partial || {}) });
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(merged, null, 2), 'utf8');
  return merged;
}

function resetSettings() {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      fs.unlinkSync(SETTINGS_FILE);
    }
  } catch {
    // Ignore
  }
  return { ...DEFAULT_SETTINGS };
}

// Public API reference pricing ($ per 1M tokens). Users can customize in UI.
const DEFAULT_PRICING = {
  'gemini-4-neon': {
    label: 'Gemini 4 Neon',
    input: 3.0,
    cacheRead: 0.15,
    output: 15.0,
    contextWindow: 512000,
  },
  'gemini-4-hydrogen': {
    label: 'Gemini 4 Hydrogen',
    input: 1.5,
    cacheRead: 0.075,
    output: 7.5,
    contextWindow: 512000,
  },
  'gemini-4-carbon': {
    label: 'Gemini 4 Carbon',
    input: 4.0,
    cacheRead: 0.2,
    output: 20.0,
    contextWindow: 512000,
  },
  'gemini-4-argon': {
    label: 'Gemini 4 Argon',
    input: 0.5,
    cacheRead: 0.025,
    output: 3.0,
    contextWindow: 512000,
  },
  'gemini-3': {
    label: 'Gemini 3 Series',
    input: 1.25,
    cacheRead: 0.125,
    output: 10.0,
    contextWindow: 512000,
  },
  'claude-opus-5-5': {
    label: 'Claude Opus 5.5',
    input: 4.0,
    cacheRead: 0.2,
    output: 20.0,
    contextWindow: 200000,
  },
  'claude-sonnet-5-5': {
    label: 'Claude Sonnet 5.5',
    input: 2.0,
    cacheRead: 0.1,
    output: 10.0,
    contextWindow: 200000,
  },
  default: {
    label: 'Other / Default',
    input: 2.0,
    cacheRead: 0.1,
    output: 10.0,
    contextWindow: 512000,
  },
};

function loadPricing() {
  const merged = {};
  for (const [k, v] of Object.entries(DEFAULT_PRICING)) {
    merged[k] = { ...v, isCustom: false };
  }
  try {
    if (fs.existsSync(PRICING_FILE)) {
      const raw = JSON.parse(fs.readFileSync(PRICING_FILE, 'utf8'));
      if (raw && typeof raw === 'object') {
        for (const [k, v] of Object.entries(raw)) {
          if (!v || typeof v !== 'object') continue;
          const base = merged[k] || { ...DEFAULT_PRICING.default, label: k };
          const input = Number(v.input);
          const cacheRead = Number(v.cacheRead);
          const output = Number(v.output);
          merged[k] = {
            ...base,
            input: Number.isFinite(input) && input >= 0 ? input : base.input,
            cacheRead: Number.isFinite(cacheRead) && cacheRead >= 0 ? cacheRead : base.cacheRead,
            output: Number.isFinite(output) && output >= 0 ? output : base.output,
            isCustom: true,
          };
        }
      }
    }
  } catch {
    // Ignore malformed user override file and fall back to defaults.
  }
  return merged;
}

function savePricingOverrides(overrides) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const cleaned = {};
  for (const [k, v] of Object.entries(overrides || {})) {
    if (!Object.prototype.hasOwnProperty.call(DEFAULT_PRICING, k)) continue;
    const input = Number(v.input);
    const cacheRead = Number(v.cacheRead);
    const output = Number(v.output);
    if (
      Number.isFinite(input) &&
      input >= 0 &&
      Number.isFinite(cacheRead) &&
      cacheRead >= 0 &&
      Number.isFinite(output) &&
      output >= 0
    ) {
      cleaned[k] = { input, cacheRead, output };
    }
  }
  fs.writeFileSync(PRICING_FILE, JSON.stringify(cleaned, null, 2), 'utf8');
  return loadPricing();
}

function resetPricingOverrides() {
  try {
    if (fs.existsSync(PRICING_FILE)) {
      fs.unlinkSync(PRICING_FILE);
    }
  } catch {
    // Ignore
  }
  return loadPricing();
}

function resolveModelFamily(modelId) {
  const m = String(modelId || '').toLowerCase();
  if (!m || m === 'unknown') return 'default';
  if (m.includes('gemini-4-neon') || m.includes('neon')) return 'gemini-4-neon';
  if (m.includes('gemini-4-hydrogen') || m.includes('hydrogen')) return 'gemini-4-hydrogen';
  if (m.includes('gemini-4-carbon') || m.includes('carbon')) return 'gemini-4-carbon';
  if (m.includes('gemini-4-argon') || m.includes('argon')) return 'gemini-4-argon';
  if (m.includes('gemini-3')) return 'gemini-3';
  if (m.includes('claude-opus-5-5') || m.includes('opus')) return 'claude-opus-5-5';
  if (m.includes('claude-sonnet-5-5') || m.includes('sonnet')) return 'claude-sonnet-5-5';
  return 'default';
}

function formatModelDisplayName(modelId) {
  const raw = String(modelId || '').trim();
  if (!raw || raw === 'unknown') return 'Unknown Model';
  const effortMap = {
    xhigh: 'XHigh',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
  };
  const m = raw.toLowerCase();
  let effort = '';
  for (const [k, label] of Object.entries(effortMap)) {
    if (m.endsWith('-' + k)) {
      effort = label;
      break;
    }
  }
  const fam = resolveModelFamily(raw);
  const baseLabel = DEFAULT_PRICING[fam]?.label;
  if (baseLabel && fam !== 'default') {
    return effort ? `${baseLabel} (${effort})` : baseLabel;
  }
  return raw;
}

function getBrainRoots() {
  const home = os.homedir();
  const candidates = [
    {
      surface: 'app',
      dir: path.join(home, '.gemini', 'antigravity', 'brain'),
      annotationsDir: path.join(home, '.gemini', 'antigravity', 'annotations'),
      conversationsDir: path.join(home, '.gemini', 'antigravity', 'conversations'),
    },
    {
      surface: 'cli',
      dir: path.join(home, '.gemini', 'antigravity-cli', 'brain'),
      annotationsDir: path.join(home, '.gemini', 'antigravity-cli', 'annotations'),
      conversationsDir: path.join(home, '.gemini', 'antigravity-cli', 'conversations'),
    },
  ];
  return candidates.filter((c) => {
    try {
      return fs.existsSync(c.dir) && fs.statSync(c.dir).isDirectory();
    } catch {
      return false;
    }
  });
}

function unescapePbtxtString(raw) {
  const bytes = [];
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === '\\' && i + 1 < raw.length) {
      const next = raw[i + 1];
      if (next >= '0' && next <= '7') {
        const oct = raw.slice(i + 1, i + 4).match(/^[0-7]{1,3}/)[0];
        bytes.push(parseInt(oct, 8));
        i += oct.length;
        continue;
      }
      i += 1;
      const map = { n: 10, r: 13, t: 9, '"': 34, "'": 39, '\\': 92 };
      if (map[next] !== undefined) {
        bytes.push(map[next]);
      } else {
        bytes.push(...Buffer.from(next, 'utf8'));
      }
    } else {
      bytes.push(...Buffer.from(raw[i], 'utf8'));
    }
  }
  return Buffer.from(bytes).toString('utf8');
}

const annotationCache = new Map();

function readAnnotation(annotationsDir, id) {
  if (!annotationsDir) return { title: '', lastUserViewMs: 0, annMtimeNs: 0n };
  const annPath = path.join(annotationsDir, `${id}.pbtxt`);
  let stat;
  try {
    stat = fs.statSync(annPath, { bigint: true });
    if (!stat.isFile()) return { title: '', lastUserViewMs: 0, annMtimeNs: 0n };
  } catch {
    return { title: '', lastUserViewMs: 0, annMtimeNs: 0n };
  }

  const cached = annotationCache.get(annPath);
  if (cached && cached.mtimeNs === stat.mtimeNs && cached.size === stat.size) {
    return cached.data;
  }

  let title = '';
  let lastUserViewMs = 0;
  try {
    const text = fs.readFileSync(annPath, 'utf8');
    const tMatch = text.match(/title\s*:\s*"((?:[^"\\]|\\.)*)"/);
    if (tMatch) {
      title = unescapePbtxtString(tMatch[1]).trim();
    }
    const vMatch = text.match(
      /last_user_view_time\s*:\s*\{\s*seconds\s*:\s*(\d+)(?:\s+nanos\s*:\s*(\d+))?\s*\}/
    );
    if (vMatch) {
      lastUserViewMs = Number(vMatch[1]) * 1000 + Math.floor(Number(vMatch[2] || 0) / 1e6);
    }
  } catch {
    // Ignore unreadable annotation
  }

  const data = { title, lastUserViewMs, annMtimeNs: stat.mtimeNs };
  annotationCache.set(annPath, { mtimeNs: stat.mtimeNs, size: stat.size, data });
  return data;
}

// Tracks which conversation the user is currently viewing even when Antigravity writes
// the exact same last_user_view_time timestamp to both [oldId, newId] on tab switch
// and even when another conversation is actively running in the background.
const viewTracker = {
  lastMaxViewMs: 0,
  lastResolvedId: null,
  prevViewMsById: new Map(),
};

function resolveActiveConversationId(convos) {
  const mains = convos.filter((c) => !c.isSubagent);
  const pool = mains.length > 0 ? mains : convos;
  if (pool.length === 0) return null;

  let maxViewMs = 0;
  for (const c of pool) {
    if ((c.lastUserViewMs || 0) > maxViewMs) {
      maxViewMs = c.lastUserViewMs || 0;
    }
  }

  if (maxViewMs === 0) {
    return pool[0].id;
  }

  const tied = pool.filter((c) => (c.lastUserViewMs || 0) === maxViewMs);
  let winner = null;

  if (tied.length === 1) {
    winner = tied[0];
  } else if (
    maxViewMs === viewTracker.lastMaxViewMs &&
    viewTracker.lastResolvedId &&
    tied.some((c) => c.id === viewTracker.lastResolvedId)
  ) {
    winner = tied.find((c) => c.id === viewTracker.lastResolvedId);
  } else {
    // A new batch transition [oldId, newId] happened: exclude the conversation we just left.
    let candidates = tied;
    if (viewTracker.lastResolvedId) {
      const others = tied.filter((c) => c.id !== viewTracker.lastResolvedId);
      if (others.length > 0) candidates = others;
    }

    if (candidates.length === 1) {
      winner = candidates[0];
    } else {
      // Cold-start or multi-hop tie-breaker:
      // 1) Prefer the file written LAST in [oldId, newId] (strictly larger NTFS mtimeNs).
      // 2) Otherwise prefer the one that jumped from an older previous view timestamp.
      candidates = [...candidates].sort((a, b) => {
        if (b.annMtimeNs !== a.annMtimeNs) {
          return b.annMtimeNs > a.annMtimeNs ? 1 : -1;
        }
        const prevA = viewTracker.prevViewMsById.get(a.id) || 0;
        const prevB = viewTracker.prevViewMsById.get(b.id) || 0;
        if (prevA !== prevB) return prevA - prevB;
        return b.mtimeMs - a.mtimeMs;
      });
      winner = candidates[0];
    }
  }

  viewTracker.lastMaxViewMs = maxViewMs;
  if (winner) {
    viewTracker.lastResolvedId = winner.id;
  }
  for (const c of pool) {
    if (c.lastUserViewMs) {
      viewTracker.prevViewMsById.set(c.id, c.lastUserViewMs);
    }
  }
  return winner ? winner.id : pool[0].id;
}

function startAnnotationWatchers() {
  let debounceTimer = null;
  const onAnnChange = () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      try {
        listConversations(false);
      } catch {
        // Ignore transient watch errors
      }
    }, 80);
  };

  for (const root of getBrainRoots()) {
    if (!root.annotationsDir) continue;
    try {
      if (fs.existsSync(root.annotationsDir)) {
        const w = fs.watch(root.annotationsDir, onAnnChange);
        w.unref?.();
      }
    } catch {
      // Watching is best-effort; polling still resolves cleanly.
    }
  }
}

function extractUserPrompt(rawContent) {
  if (typeof rawContent !== 'string') return '';
  const match = rawContent.match(/<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/i);
  const body = match ? match[1] : rawContent;
  return body
    .replace(/<ADDITIONAL_METADATA>[\s\S]*?<\/ADDITIONAL_METADATA>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Small caches keyed by filePath -> { mtimeMs, size, ... }
const metaCache = new Map();
const parseCache = new Map();
const dbTelemetryCache = new Map();

// Fast, selective protobuf wire-format helpers (read-only local telemetry decoding).
// Non-target length-delimited fields (e.g. large serialized prompts) are skipped in O(1).
function pbReadVarint(buf, pos, end) {
  let val = 0;
  let mul = 1;
  let i = pos;
  let count = 0;
  while (i < end && count < 10) {
    const b = buf[i++];
    if (count < 7) {
      val += (b & 0x7f) * mul;
      mul *= 128;
    } else if (count === 7) {
      val += (b & 0x0f) * mul;
    }
    count++;
    if ((b & 0x80) === 0) return [val, i];
  }
  return [val, i];
}

function pbReadSignedVarint(buf, pos, end) {
  let val = 0n;
  let shift = 0n;
  let i = pos;
  let count = 0;
  while (i < end && count < 10) {
    const b = buf[i++];
    val |= BigInt(b & 0x7f) << shift;
    shift += 7n;
    count++;
    if ((b & 0x80) === 0) break;
  }
  if (val >= 1n << 63n) val -= 1n << 64n;
  return [Number(val), i];
}

function pbSkipField(buf, pos, end, wireType) {
  if (wireType === 0) {
    let i = pos;
    let count = 0;
    while (i < end && count < 10) {
      const b = buf[i++];
      count++;
      if ((b & 0x80) === 0) return i;
    }
    return i;
  }
  if (wireType === 1) return Math.min(end, pos + 8);
  if (wireType === 2) {
    const [len, next] = pbReadVarint(buf, pos, end);
    return Math.min(end, next + len);
  }
  if (wireType === 5) return Math.min(end, pos + 4);
  return end;
}

function pbDecodeUtf8(buf, start, end) {
  if (end <= start) return '';
  return Buffer.from(buf.buffer, buf.byteOffset + start, end - start).toString('utf8');
}

function pbDecodeDurationSec(buf, start, end) {
  let seconds = 0;
  let nanos = 0;
  let i = start;
  while (i < end) {
    const [tag, next] = pbReadVarint(buf, i, end);
    i = next;
    const field = tag >>> 3;
    const wt = tag & 7;
    if (wt === 0 && (field === 1 || field === 2)) {
      const [val, n2] = pbReadSignedVarint(buf, i, end);
      i = n2;
      if (field === 1) seconds = val;
      else nanos = val;
    } else {
      i = pbSkipField(buf, i, end, wt);
    }
  }
  return seconds + nanos / 1e9;
}

function pbDecodeStringMapEntry(buf, start, end) {
  let key = '';
  let value = '';
  let i = start;
  while (i < end) {
    const [tag, next] = pbReadVarint(buf, i, end);
    i = next;
    const field = tag >>> 3;
    const wt = tag & 7;
    if (wt === 2 && (field === 1 || field === 2)) {
      const [len, n2] = pbReadVarint(buf, i, end);
      const subEnd = Math.min(end, n2 + len);
      const str = pbDecodeUtf8(buf, n2, subEnd);
      if (field === 1) key = str;
      else value = str;
      i = subEnd;
    } else {
      i = pbSkipField(buf, i, end, wt);
    }
  }
  return { key, value };
}

function decodeGenMetadataRow(buf) {
  const rec = {
    stepIndices: [],
    lastStepIndex: null,
    actualModel: null,
    modelEnum: null,
    displayModelName: null,
    ttftSec: null,
    streamingSec: null,
    thinkingTokens: 0,
    responseTokens: 0,
    outputTokens: 0,
    hasUsage: false,
    maxContextTokens: null,
  };
  if (!buf || buf.length === 0) return rec;

  let i = 0;
  const end = buf.length;
  while (i < end) {
    const [tag, next] = pbReadVarint(buf, i, end);
    i = next;
    const field = tag >>> 3;
    const wt = tag & 7;

    if (field === 2) {
      if (wt === 2) {
        // Packed repeated step indices
        const [len, n2] = pbReadVarint(buf, i, end);
        const subEnd = Math.min(end, n2 + len);
        let j = n2;
        while (j < subEnd) {
          const [idxVal, j2] = pbReadVarint(buf, j, subEnd);
          rec.stepIndices.push(idxVal);
          j = j2;
        }
        i = subEnd;
      } else if (wt === 0) {
        const [idxVal, n2] = pbReadVarint(buf, i, end);
        rec.stepIndices.push(idxVal);
        i = n2;
      } else {
        i = pbSkipField(buf, i, end, wt);
      }
      continue;
    }

    if (field === 1 && wt === 2) {
      // ChatModelMetadata submessage
      const [len, n2] = pbReadVarint(buf, i, end);
      const mEnd = Math.min(end, n2 + len);
      let j = n2;
      while (j < mEnd) {
        const [mTag, mj] = pbReadVarint(buf, j, mEnd);
        j = mj;
        const mField = mTag >>> 3;
        const mWt = mTag & 7;

        if (mWt !== 2) {
          j = pbSkipField(buf, j, mEnd, mWt);
          continue;
        }

        const [mLen, mSubStart] = pbReadVarint(buf, j, mEnd);
        const mSubEnd = Math.min(mEnd, mSubStart + mLen);

        if (mField === 4) {
          // ChatModelUsage: f3=outputTokens, f9=thinkingOutputTokens, f10=responseOutputTokens
          rec.hasUsage = true;
          let k = mSubStart;
          while (k < mSubEnd) {
            const [uTag, uk] = pbReadVarint(buf, k, mSubEnd);
            k = uk;
            const uField = uTag >>> 3;
            const uWt = uTag & 7;
            if (uWt === 0 && (uField === 3 || uField === 9 || uField === 10)) {
              const [uVal, uk2] = pbReadVarint(buf, k, mSubEnd);
              k = uk2;
              if (uField === 3) rec.outputTokens = uVal;
              else if (uField === 9) rec.thinkingTokens = uVal;
              else if (uField === 10) rec.responseTokens = uVal;
            } else {
              k = pbSkipField(buf, k, mSubEnd, uWt);
            }
          }
        } else if (mField === 9) {
          // Model config -> f10 -> f4 = maxContextTokens
          let k = mSubStart;
          while (k < mSubEnd) {
            const [cTag, ck] = pbReadVarint(buf, k, mSubEnd);
            k = ck;
            const cField = cTag >>> 3;
            const cWt = cTag & 7;
            if (cField === 10 && cWt === 2) {
              const [cLen, cStart] = pbReadVarint(buf, k, mSubEnd);
              const cEnd = Math.min(mSubEnd, cStart + cLen);
              let q = cStart;
              while (q < cEnd) {
                const [qTag, qq] = pbReadVarint(buf, q, cEnd);
                q = qq;
                const qField = qTag >>> 3;
                const qWt = qTag & 7;
                if (qField === 4 && qWt === 0) {
                  const [ctxVal, qq2] = pbReadVarint(buf, q, cEnd);
                  if (ctxVal >= 16384 && ctxVal <= 10485760) {
                    rec.maxContextTokens = ctxVal;
                  }
                  q = qq2;
                } else {
                  q = pbSkipField(buf, q, cEnd, qWt);
                }
              }
              k = cEnd;
            } else {
              k = pbSkipField(buf, k, mSubEnd, cWt);
            }
          }
        } else if (mField === 11) {
          const sec = pbDecodeDurationSec(buf, mSubStart, mSubEnd);
          if (Number.isFinite(sec) && sec >= 0 && sec <= 1800) {
            rec.ttftSec = sec;
          }
        } else if (mField === 12) {
          const sec = pbDecodeDurationSec(buf, mSubStart, mSubEnd);
          if (Number.isFinite(sec) && sec > 0 && sec <= 3600) {
            rec.streamingSec = sec;
          }
        } else if (mField === 19) {
          const s = pbDecodeUtf8(buf, mSubStart, mSubEnd).trim();
          if (s) rec.actualModel = s;
        } else if (mField === 20) {
          const { key, value } = pbDecodeStringMapEntry(buf, mSubStart, mSubEnd);
          if (key === 'model_enum' && value) {
            rec.modelEnum = value;
          } else if (key === 'last_step_index' && value) {
            const parsedIdx = Number.parseInt(value, 10);
            if (Number.isFinite(parsedIdx) && parsedIdx >= 0) {
              rec.lastStepIndex = parsedIdx;
            }
          }
        } else if (mField === 21) {
          const s = pbDecodeUtf8(buf, mSubStart, mSubEnd).trim();
          if (s) rec.displayModelName = s;
        }

        j = mSubEnd;
      }
      i = mEnd;
      continue;
    }

    i = pbSkipField(buf, i, end, wt);
  }

  return rec;
}

function decodeStepMetadata(buf) {
  const out = {
    createdAtSec: null,
    firstTokenAtSec: null,
    completedAtSec: null,
    genMetadataIdx: null,
  };
  if (!buf || buf.length === 0) return out;

  let i = 0;
  const end = buf.length;
  while (i < end) {
    const [tag, next] = pbReadVarint(buf, i, end);
    i = next;
    const field = tag >>> 3;
    const wt = tag & 7;
    if (wt === 2 && (field === 1 || field === 6 || field === 7 || field === 20)) {
      const [len, subStart] = pbReadVarint(buf, i, end);
      const subEnd = Math.min(end, subStart + len);
      if (field === 1) out.createdAtSec = pbDecodeDurationSec(buf, subStart, subEnd);
      else if (field === 6) out.firstTokenAtSec = pbDecodeDurationSec(buf, subStart, subEnd);
      else if (field === 7) out.completedAtSec = pbDecodeDurationSec(buf, subStart, subEnd);
      else if (field === 20) {
        let j = subStart;
        while (j < subEnd) {
          const [pTag, pj] = pbReadVarint(buf, j, subEnd);
          j = pj;
          const pField = pTag >>> 3;
          const pWt = pTag & 7;
          if (pField === 3 && pWt === 0) {
            const [gIdx, pj2] = pbReadVarint(buf, j, subEnd);
            out.genMetadataIdx = gIdx;
            j = pj2;
          } else {
            j = pbSkipField(buf, j, subEnd, pWt);
          }
        }
      }
      i = subEnd;
    } else {
      i = pbSkipField(buf, i, end, wt);
    }
  }
  return out;
}

function mergeIntervalsDuration(intervals) {
  if (!intervals || intervals.length === 0) return 0;
  const sorted = intervals
    .filter((iv) => Number.isFinite(iv[0]) && Number.isFinite(iv[1]) && iv[1] > iv[0])
    .sort((a, b) => a[0] - b[0]);
  if (sorted.length === 0) return 0;
  let total = 0;
  let curStart = sorted[0][0];
  let curEnd = sorted[0][1];
  for (let i = 1; i < sorted.length; i++) {
    const [s, e] = sorted[i];
    if (s <= curEnd) {
      if (e > curEnd) curEnd = e;
    } else {
      total += curEnd - curStart;
      curStart = s;
      curEnd = e;
    }
  }
  total += curEnd - curStart;
  return total;
}

function readConversationDbTelemetry(conversationsDir, conversationId) {
  if (!DatabaseSync || !conversationsDir || !conversationId) return null;
  const dbPath = path.join(conversationsDir, `${conversationId}.db`);
  let dbStat;
  try {
    dbStat = fs.statSync(dbPath);
    if (!dbStat.isFile()) return null;
  } catch {
    return null;
  }

  let walMtimeMs = 0;
  let walSize = 0;
  try {
    const walStat = fs.statSync(`${dbPath}-wal`);
    if (walStat.isFile()) {
      walMtimeMs = walStat.mtimeMs;
      walSize = walStat.size;
    }
  } catch {
    // No active WAL file
  }

  const cached = dbTelemetryCache.get(dbPath);
  if (
    cached &&
    cached.dbMtimeMs === dbStat.mtimeMs &&
    cached.dbSize === dbStat.size &&
    cached.walMtimeMs === walMtimeMs &&
    cached.walSize === walSize
  ) {
    return cached.data;
  }

  let db = null;
  try {
    db = new DatabaseSync(dbPath, { readOnly: true, timeout: 1500 });
    const byStepIndex = new Map();
    const byGenIdx = new Map();
    const stepTimingByStepIndex = new Map();
    const toolIntervals = []; // { stepIdx, start, end }
    let latestMaxContextTokens = null;

    const genRows = db.prepare('SELECT idx, data FROM gen_metadata ORDER BY idx').all();
    for (const row of genRows) {
      if (!row.data) continue;
      const rec = decodeGenMetadataRow(row.data);
      byGenIdx.set(row.idx, rec);
      if (rec.maxContextTokens) {
        latestMaxContextTokens = rec.maxContextTokens;
      }
      if (rec.stepIndices.length > 0) {
        for (const sIdx of rec.stepIndices) {
          byStepIndex.set(sIdx, rec);
        }
      } else if (rec.lastStepIndex !== null) {
        byStepIndex.set(rec.lastStepIndex, rec);
      }
    }

    const stepRows = db.prepare('SELECT idx, step_type, metadata FROM steps ORDER BY idx').all();
    for (const row of stepRows) {
      if (!row.metadata) continue;
      const sm = decodeStepMetadata(row.metadata);
      if (row.step_type === 15) {
        // PLANNER_RESPONSE
        stepTimingByStepIndex.set(row.idx, sm);
        if (!byStepIndex.has(row.idx) && sm.genMetadataIdx !== null) {
          const linked = byGenIdx.get(sm.genMetadataIdx);
          if (linked) byStepIndex.set(row.idx, linked);
        }
      } else if (row.step_type === 132) {
        // Tool execution step
        if (
          sm.createdAtSec &&
          sm.completedAtSec &&
          sm.completedAtSec > sm.createdAtSec &&
          sm.createdAtSec > 1e9
        ) {
          const clampedEnd = Math.min(sm.completedAtSec, sm.createdAtSec + 3600);
          toolIntervals.push({
            stepIdx: row.idx,
            start: sm.createdAtSec,
            end: clampedEnd,
          });
        }
      }
    }

    const data = {
      byStepIndex,
      stepTimingByStepIndex,
      toolIntervals,
      latestMaxContextTokens,
    };

    if (dbTelemetryCache.size >= 12) {
      const oldestKey = dbTelemetryCache.keys().next().value;
      if (oldestKey !== undefined) dbTelemetryCache.delete(oldestKey);
    }
    dbTelemetryCache.set(dbPath, {
      dbMtimeMs: dbStat.mtimeMs,
      dbSize: dbStat.size,
      walMtimeMs,
      walSize,
      data,
    });
    return data;
  } catch {
    return null;
  } finally {
    try {
      db?.close();
    } catch {
      // Ignore close error
    }
  }
}

function readQuickMeta(filePath, id, surface, stat, annotationsDir, conversationsDir) {
  const ann = readAnnotation(annotationsDir, id);
  const cached = metaCache.get(filePath);
  if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
    const base = cached.meta;
    const resolvedTitle = ann.title || base.promptTitle || base.title;
    return {
      ...base,
      title: resolvedTitle,
      lastUserViewMs: ann.lastUserViewMs,
      annMtimeNs: ann.annMtimeNs,
      lastActivityMs: Math.max(ann.lastUserViewMs || 0, stat.mtimeMs),
      conversationsDir: conversationsDir || base.conversationsDir || null,
    };
  }

  let promptTitle = '';
  let isSubagent = true;
  let lastModel = '';

  try {
    // Read first 64KB to find initial USER_INPUT cleanly without parsing huge transcripts
    const fd = fs.openSync(filePath, 'r');
    try {
      const headSize = Math.min(stat.size, 65536);
      const buf = Buffer.alloc(headSize);
      fs.readSync(fd, buf, 0, headSize, 0);
      const lines = buf.toString('utf8').split(/\r?\n/);
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const obj = JSON.parse(line);
          if (obj.type === 'USER_INPUT') {
            isSubagent = false;
            if (!promptTitle) {
              const cleaned = extractUserPrompt(obj.content);
              if (cleaned) promptTitle = cleaned.slice(0, 72);
            }
          }
          if (obj.model) lastModel = obj.model;
          if (!isSubagent && promptTitle && lastModel) break;
        } catch {
          // Tail line in 64KB slice may be truncated; ignore
        }
      }

      // Also peek last 64KB to get latest model name even after large tool outputs
      if (stat.size > headSize) {
        const tailSize = Math.min(stat.size, 65536);
        const tbuf = Buffer.alloc(tailSize);
        fs.readSync(fd, tbuf, 0, tailSize, stat.size - tailSize);
        const tlines = tbuf.toString('utf8').split(/\r?\n/).reverse();
        for (const line of tlines) {
          if (!line.trim()) continue;
          try {
            const obj = JSON.parse(line);
            if (obj.model) {
              lastModel = obj.model;
              break;
            }
          } catch {
            // Ignore partial first line of tail slice
          }
        }
      }
    } finally {
      fs.closeSync(fd);
    }
  } catch {
    // Ignore unreadable file
  }

  const fallbackTitle =
    promptTitle || (isSubagent ? `Subagent ${id.slice(0, 8)}` : `Conversation ${id.slice(0, 8)}`);
  const meta = {
    id,
    surface,
    promptTitle,
    title: ann.title || fallbackTitle,
    isSubagent,
    lastModel: lastModel || '',
    lastModelLabel: lastModel ? formatModelDisplayName(lastModel) : '',
    updatedAt: new Date(stat.mtimeMs).toISOString(),
    mtimeMs: stat.mtimeMs,
    lastUserViewMs: ann.lastUserViewMs,
    annMtimeNs: ann.annMtimeNs,
    lastActivityMs: Math.max(ann.lastUserViewMs || 0, stat.mtimeMs),
    fileSize: stat.size,
    filePath,
    conversationsDir: conversationsDir || null,
  };
  metaCache.set(filePath, { mtimeMs: stat.mtimeMs, size: stat.size, meta });
  return meta;
}

function listConversations(includeSubagents = false) {
  const results = [];
  const seen = new Set();

  for (const root of getBrainRoots()) {
    let entries;
    try {
      entries = fs.readdirSync(root.dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const ent of entries) {
      if (!ent.isDirectory()) continue;
      const id = ent.name;
      if (!/^[a-zA-Z0-9_-]+$/.test(id)) continue;
      const transcriptPath = path.join(root.dir, id, '.system_generated', 'logs', 'transcript.jsonl');
      let stat;
      try {
        stat = fs.statSync(transcriptPath);
        if (!stat.isFile() || stat.size === 0) continue;
      } catch {
        continue;
      }
      const key = `${root.surface}:${id}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const meta = readQuickMeta(
        transcriptPath,
        id,
        root.surface,
        stat,
        root.annotationsDir,
        root.conversationsDir
      );
      if (!includeSubagents && meta.isSubagent) continue;
      results.push(meta);
    }
  }

  const activeId = resolveActiveConversationId(results);

  // Put the resolved currently-viewed conversation strictly first, then sort remaining by
  // lastUserViewMs -> annMtimeNs -> transcript mtimeMs.
  results.sort((a, b) => {
    if (activeId) {
      if (a.id === activeId && b.id !== activeId) return -1;
      if (b.id === activeId && a.id !== activeId) return 1;
    }
    const viewDiff = (b.lastUserViewMs || 0) - (a.lastUserViewMs || 0);
    if (viewDiff !== 0) return viewDiff;
    if (b.annMtimeNs !== a.annMtimeNs) {
      return b.annMtimeNs > a.annMtimeNs ? 1 : -1;
    }
    return b.mtimeMs - a.mtimeMs;
  });
  return results;
}

function findTranscriptById(conversationId) {
  if (!conversationId || !/^[a-zA-Z0-9_-]+$/.test(conversationId)) return null;
  for (const root of getBrainRoots()) {
    const transcriptPath = path.join(
      root.dir,
      conversationId,
      '.system_generated',
      'logs',
      'transcript.jsonl'
    );
    try {
      const stat = fs.statSync(transcriptPath);
      if (stat.isFile()) {
        return readQuickMeta(
          transcriptPath,
          conversationId,
          root.surface,
          stat,
          root.annotationsDir,
          root.conversationsDir
        );
      }
    } catch {
      // Try next root
    }
  }
  return null;
}

function parseRawTranscript(meta) {
  const cached = parseCache.get(meta.filePath);
  if (cached && cached.mtimeMs === meta.mtimeMs && cached.size === meta.fileSize) {
    return cached.parsed;
  }

  const content = fs.readFileSync(meta.filePath, 'utf8');
  const lines = content.split(/\r?\n/);

  const turns = [];
  let currentTurn = null;
  let compactionCount = 0;
  let pendingCompaction = false;
  let prevModel = null;
  const allSteps = [];

  for (const line of lines) {
    if (!line.trim()) continue;
    let obj;
    try {
      obj = JSON.parse(line);
    } catch {
      continue;
    }

    const type = obj.type || '';
    if (type === 'CHECKPOINT') {
      compactionCount += 1;
      pendingCompaction = true;
      continue;
    }

    if (type === 'USER_INPUT') {
      const prompt = extractUserPrompt(obj.content);
      currentTurn = {
        turnIndex: turns.length + 1,
        startStepIndex: obj.step_index ?? null,
        prompt: prompt || '(Attachment / Empty prompt)',
        startedAt: obj.created_at || null,
        steps: [],
        compactedBefore: pendingCompaction,
      };
      turns.push(currentTurn);
      continue;
    }

    const hasTokens =
      obj.input_tokens !== undefined ||
      obj.cache_read_tokens !== undefined ||
      obj.output_tokens !== undefined;

    if (!hasTokens) continue;

    if (!currentTurn) {
      currentTurn = {
        turnIndex: turns.length + 1,
        startStepIndex: obj.step_index ?? 0,
        prompt: meta.isSubagent ? 'Subagent Task' : 'Session Start',
        startedAt: obj.created_at || null,
        steps: [],
        compactedBefore: pendingCompaction,
      };
      turns.push(currentTurn);
    }

    const uncachedInput = Math.max(0, Number(obj.input_tokens || 0));
    const cacheRead = Math.max(0, Number(obj.cache_read_tokens || 0));
    const output = Math.max(0, Number(obj.output_tokens || 0));
    const totalInput = uncachedInput + cacheRead;
    const model = obj.model || prevModel || 'unknown';
    const modelSwitched = Boolean(prevModel && obj.model && prevModel !== obj.model);
    const cacheHitRate = totalInput > 0 ? cacheRead / totalInput : 0;

    let cacheEvent = null;
    if (allSteps.length === 0) {
      cacheEvent = 'initial';
    } else if (pendingCompaction) {
      cacheEvent = 'compaction';
    } else if (modelSwitched) {
      cacheEvent = 'model_switch';
    } else if (totalInput >= 4000 && cacheHitRate < 0.2) {
      cacheEvent = 'cache_miss';
    }

    const stepRecord = {
      stepIndex: obj.step_index ?? allSteps.length,
      turnIndex: currentTurn.turnIndex,
      createdAt: obj.created_at || null,
      model,
      modelLabel: formatModelDisplayName(model),
      modelFamily: resolveModelFamily(model),
      uncachedInput,
      cacheRead,
      totalInput,
      output,
      cacheHitRate,
      toolCallCount: Array.isArray(obj.tool_calls) ? obj.tool_calls.length : 0,
      hasThinking: Boolean(obj.thinking),
      afterCompaction: pendingCompaction,
      modelSwitched,
      cacheEvent,
    };

    currentTurn.steps.push(stepRecord);
    allSteps.push(stepRecord);
    pendingCompaction = false;
    if (obj.model) prevModel = obj.model;
  }

  const parsed = { turns, allSteps, compactionCount };
  if (parseCache.size >= 12) {
    const oldestKey = parseCache.keys().next().value;
    if (oldestKey !== undefined) parseCache.delete(oldestKey);
  }
  parseCache.set(meta.filePath, {
    mtimeMs: meta.mtimeMs,
    size: meta.fileSize,
    parsed,
  });
  return parsed;
}

function calcStepCost(step, pricing) {
  const rate = pricing[step.modelFamily] || pricing.default;
  const inputUsd = (step.uncachedInput / 1e6) * rate.input;
  const cacheReadUsd = (step.cacheRead / 1e6) * rate.cacheRead;
  const outputUsd = (step.output / 1e6) * rate.output;
  const totalUsd = inputUsd + cacheReadUsd + outputUsd;
  const savedByCacheUsd = (step.cacheRead / 1e6) * Math.max(0, rate.input - rate.cacheRead);
  return { inputUsd, cacheReadUsd, outputUsd, totalUsd, savedByCacheUsd };
}

function round2(n) {
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}

function emptyAgg() {
  return {
    uncachedInput: 0,
    cacheRead: 0,
    totalInput: 0,
    output: 0,
    thinkingTokens: 0,
    responseTokens: 0,
    hasOutputBreakdown: false,
    totalTokens: 0,
    cacheHitRate: 0,
    inputUsd: 0,
    cacheReadUsd: 0,
    outputUsd: 0,
    totalUsd: 0,
    savedByCacheUsd: 0,
    stepCount: 0,
    toolCallCount: 0,
    ttftSumSec: 0,
    ttftCount: 0,
    avgTtftSec: null,
    latestTtftSec: null,
    streamingSumSec: 0,
    timedOutputTokens: 0,
    timedStepCount: 0,
    avgTokPerSec: null,
    peakTokPerSec: null,
    fallbackPeakTokPerSec: null,
    latestTokPerSec: null,
    modelTimeSec: 0,
    toolTimeSec: 0,
  };
}

function addStepToAgg(agg, step, cost) {
  agg.uncachedInput += step.uncachedInput;
  agg.cacheRead += step.cacheRead;
  agg.totalInput += step.totalInput;
  agg.output += step.output;
  if (step.hasOutputBreakdown) {
    agg.hasOutputBreakdown = true;
    agg.thinkingTokens += step.thinkingTokens || 0;
    agg.responseTokens += step.responseTokens || 0;
  }
  agg.totalTokens += step.totalInput + step.output;
  agg.inputUsd += cost.inputUsd;
  agg.cacheReadUsd += cost.cacheReadUsd;
  agg.outputUsd += cost.outputUsd;
  agg.totalUsd += cost.totalUsd;
  agg.savedByCacheUsd += cost.savedByCacheUsd;
  agg.stepCount += 1;
  agg.toolCallCount += step.toolCallCount;

  if (step.ttftSec !== null && Number.isFinite(step.ttftSec)) {
    agg.ttftSumSec += step.ttftSec;
    agg.ttftCount += 1;
    agg.latestTtftSec = step.ttftSec;
  }
  if (
    step.streamingSec !== null &&
    Number.isFinite(step.streamingSec) &&
    step.streamingSec >= 0.4 &&
    step.output > 0
  ) {
    agg.streamingSumSec += step.streamingSec;
    agg.timedOutputTokens += step.output;
    agg.timedStepCount += 1;
    if (step.tokPerSec !== null && Number.isFinite(step.tokPerSec)) {
      agg.latestTokPerSec = step.tokPerSec;
      // Sustained streaming peak (>= 1.0s & >= 80 tokens) avoids single-chunk burst spikes
      if (step.streamingSec >= 1.0 && step.output >= 80) {
        if (agg.peakTokPerSec === null || step.tokPerSec > agg.peakTokPerSec) {
          agg.peakTokPerSec = step.tokPerSec;
        }
      } else if (step.output >= 20) {
        if (agg.fallbackPeakTokPerSec === null || step.tokPerSec > agg.fallbackPeakTokPerSec) {
          agg.fallbackPeakTokPerSec = step.tokPerSec;
        }
      }
    }
  }
  if (step.modelDurationSec !== null && Number.isFinite(step.modelDurationSec)) {
    agg.modelTimeSec += step.modelDurationSec;
  }
}

function finalizeAgg(agg) {
  agg.cacheHitRate = agg.totalInput > 0 ? agg.cacheRead / agg.totalInput : 0;
  agg.avgTtftSec = agg.ttftCount > 0 ? round2(agg.ttftSumSec / agg.ttftCount) : null;
  agg.latestTtftSec = agg.latestTtftSec !== null ? round2(agg.latestTtftSec) : null;
  agg.avgTokPerSec =
    agg.streamingSumSec >= 0.4 && agg.timedOutputTokens > 0
      ? round2(agg.timedOutputTokens / agg.streamingSumSec)
      : null;
  if (agg.peakTokPerSec === null) {
    agg.peakTokPerSec = agg.fallbackPeakTokPerSec ?? agg.latestTokPerSec;
  }
  agg.peakTokPerSec = agg.peakTokPerSec !== null ? round2(agg.peakTokPerSec) : null;
  agg.latestTokPerSec = agg.latestTokPerSec !== null ? round2(agg.latestTokPerSec) : null;
  agg.modelTimeSec = round2(agg.modelTimeSec) || 0;
  agg.toolTimeSec = round2(agg.toolTimeSec) || 0;
  // Remove internal accumulator sums to keep JSON payload clean
  delete agg.ttftSumSec;
  delete agg.streamingSumSec;
  delete agg.timedOutputTokens;
  delete agg.fallbackPeakTokPerSec;
  return agg;
}

function enrichStepWithDb(step, dbTelemetry, prevActualModel, prevModelEnum, trackEnumRouteSwitch) {
  const gen = dbTelemetry?.byStepIndex?.get(step.stepIndex) || null;
  const sm = dbTelemetry?.stepTimingByStepIndex?.get(step.stepIndex) || null;

  const actualModel = gen?.actualModel || null;
  const modelEnum = gen?.modelEnum || null;
  const displayModelName = gen?.displayModelName || null;
  const uiTierLabel = displayModelName || step.modelLabel;

  let ttftSec = gen?.ttftSec ?? null;
  if (ttftSec === null && sm?.createdAtSec && sm?.firstTokenAtSec && sm.firstTokenAtSec >= sm.createdAtSec) {
    const diff = sm.firstTokenAtSec - sm.createdAtSec;
    if (diff >= 0 && diff <= 1800) ttftSec = diff;
  }

  let streamingSec = gen?.streamingSec ?? null;
  if (
    streamingSec === null &&
    sm?.firstTokenAtSec &&
    sm?.completedAtSec &&
    sm.completedAtSec > sm.firstTokenAtSec
  ) {
    const diff = sm.completedAtSec - sm.firstTokenAtSec;
    if (diff > 0 && diff <= 3600) streamingSec = diff;
  }

  let modelDurationSec = null;
  if (ttftSec !== null || streamingSec !== null) {
    modelDurationSec = (ttftSec || 0) + (streamingSec || 0);
  } else if (sm?.createdAtSec && sm?.completedAtSec && sm.completedAtSec >= sm.createdAtSec) {
    modelDurationSec = Math.min(3600, sm.completedAtSec - sm.createdAtSec);
  }

  const rawTokPerSec =
    streamingSec !== null && streamingSec >= 0.4 && step.output >= 10
      ? step.output / streamingSec
      : null;
  const tokPerSec =
    rawTokPerSec !== null && rawTokPerSec <= 1000 ? round2(rawTokPerSec) : null;

  const breakdownSum = gen ? gen.thinkingTokens + gen.responseTokens : 0;
  const hasOutputBreakdown = Boolean(
    gen &&
      gen.hasUsage &&
      breakdownSum > 0 &&
      Math.abs(breakdownSum - step.output) <= Math.max(10, step.output * 0.05)
  );
  const thinkingTokens = hasOutputBreakdown ? gen.thinkingTokens : null;
  const responseTokens = hasOutputBreakdown ? gen.responseTokens : null;

  const actualModelSwitched = Boolean(
    prevActualModel && actualModel && prevActualModel !== actualModel
  );
  const enumSwitched = Boolean(
    prevModelEnum && modelEnum && prevModelEnum !== modelEnum
  );
  const routeChanged = trackEnumRouteSwitch
    ? actualModelSwitched || enumSwitched
    : actualModelSwitched;
  const silentRouteSwitch = Boolean(routeChanged && !step.modelSwitched);

  return {
    ...step,
    modelLabel: uiTierLabel,
    actualModel,
    modelEnum,
    displayModelName,
    ttftSec: ttftSec !== null ? round2(ttftSec) : null,
    streamingSec: streamingSec !== null ? round2(streamingSec) : null,
    isStreaming: Boolean(streamingSec !== null && streamingSec > 0),
    modelDurationSec: modelDurationSec !== null ? round2(modelDurationSec) : null,
    tokPerSec,
    thinkingTokens,
    responseTokens,
    hasOutputBreakdown,
    actualModelSwitched,
    enumSwitched,
    silentRouteSwitch,
    dbMaxContextTokens: gen?.maxContextTokens || null,
  };
}

function buildSnapshot({ conversationId = null, includeSubagents = false } = {}) {
  const pricing = loadPricing();
  const settings = loadSettings();
  const conversations = listConversations(includeSubagents);
  let targetMeta = null;

  if (conversationId) {
    targetMeta = findTranscriptById(conversationId);
  }
  if (!targetMeta && conversations.length > 0) {
    targetMeta = conversations[0];
  }
  if (!targetMeta && !includeSubagents) {
    const allConvos = listConversations(true);
    if (allConvos.length > 0) targetMeta = allConvos[0];
  }

  const convoList = conversations.slice(0, 40).map((c) => ({
    id: c.id,
    title: c.title,
    surface: c.surface,
    isSubagent: c.isSubagent,
    lastModelLabel: c.lastModelLabel,
    updatedAt: c.updatedAt,
  }));

  if (!targetMeta) {
    return {
      found: false,
      generatedAt: new Date().toISOString(),
      conversations: convoList,
      pricing,
      settings,
      conversation: null,
    };
  }

  // Ensure selected target is present in dropdown list
  if (!convoList.some((c) => c.id === targetMeta.id)) {
    convoList.unshift({
      id: targetMeta.id,
      title: targetMeta.title,
      surface: targetMeta.surface,
      isSubagent: targetMeta.isSubagent,
      lastModelLabel: targetMeta.lastModelLabel,
      updatedAt: targetMeta.updatedAt,
    });
  }

  const { turns, allSteps, compactionCount } = parseRawTranscript(targetMeta);
  const dbTelemetry = readConversationDbTelemetry(targetMeta.conversationsDir, targetMeta.id);

  // Map tool execution intervals from SQLite steps table to owning turns
  const turnToolIntervals = turns.map(() => []);
  const allToolIntervals = [];
  if (dbTelemetry && dbTelemetry.toolIntervals.length > 0 && turns.length > 0) {
    const turnStarts = turns.map((t) =>
      t.startStepIndex !== null && t.startStepIndex !== undefined
        ? t.startStepIndex
        : t.steps.length > 0
          ? t.steps[0].stepIndex
          : null
    );
    let tPtr = 0;
    for (const iv of dbTelemetry.toolIntervals) {
      allToolIntervals.push([iv.start, iv.end]);
      while (tPtr + 1 < turns.length) {
        const nextStart = turnStarts[tPtr + 1];
        if (nextStart !== null && nextStart <= iv.stepIdx) {
          tPtr++;
        } else {
          break;
        }
      }
      turnToolIntervals[tPtr].push([iv.start, iv.end]);
    }
  }

  const totals = emptyAgg();
  const byModelMap = new Map();
  const actualModelCounts = new Map();
  const pricedSteps = [];
  const pricedTurns = [];
  const trackEnumRouteSwitch = settings.trackEnumRouteSwitch !== false;
  let prevActualModel = null;
  let prevModelEnum = null;
  let latestActualModel = null;
  let latestModelEnum = null;

  for (let ti = 0; ti < turns.length; ti++) {
    const t = turns[ti];
    const turnAgg = emptyAgg();
    const turnModels = new Set();
    const turnActualModels = new Set();
    const turnStepsOut = [];

    for (const rawStep of t.steps) {
      const step = enrichStepWithDb(
        rawStep,
        dbTelemetry,
        prevActualModel,
        prevModelEnum,
        trackEnumRouteSwitch
      );
      if (step.actualModel) {
        prevActualModel = step.actualModel;
        latestActualModel = step.actualModel;
      }
      if (step.modelEnum) {
        prevModelEnum = step.modelEnum;
        latestModelEnum = step.modelEnum;
      }
      if (step.actualModel || (trackEnumRouteSwitch && step.modelEnum)) {
        const routeKey =
          trackEnumRouteSwitch && step.modelEnum
            ? `${step.actualModel || step.model}::${step.modelEnum}`
            : step.actualModel || step.model;
        const prevRoute = actualModelCounts.get(routeKey);
        if (prevRoute) {
          prevRoute.count += 1;
        } else {
          actualModelCounts.set(routeKey, {
            id: step.actualModel || step.model,
            modelEnum: step.modelEnum || null,
            uiLabel: step.modelLabel,
            count: 1,
          });
        }
        if (step.actualModel) turnActualModels.add(step.actualModel);
      }

      const cost = calcStepCost(step, pricing);
      addStepToAgg(totals, step, cost);
      addStepToAgg(turnAgg, step, cost);
      turnModels.add(step.modelLabel);

      const enumSuffix = trackEnumRouteSwitch && step.modelEnum ? `::${step.modelEnum}` : '';
      const modelGroupKey = step.actualModel
        ? `${step.actualModel}${enumSuffix}::${step.modelLabel}`
        : `${step.model}${enumSuffix}`;
      let mEntry = byModelMap.get(modelGroupKey);
      if (!mEntry) {
        const rate = pricing[step.modelFamily] || pricing.default;
        mEntry = {
          model: step.model,
          actualModel: step.actualModel,
          modelEnum: step.modelEnum,
          modelLabel: step.modelLabel,
          modelFamily: step.modelFamily,
          rates: { input: rate.input, cacheRead: rate.cacheRead, output: rate.output },
          ...emptyAgg(),
        };
        byModelMap.set(modelGroupKey, mEntry);
      }
      addStepToAgg(mEntry, step, cost);

      const enrichedStep = {
        ...step,
        ...cost,
      };
      pricedSteps.push(enrichedStep);
      turnStepsOut.push({
        stepIndex: enrichedStep.stepIndex,
        modelLabel: enrichedStep.modelLabel,
        actualModel: enrichedStep.actualModel,
        modelEnum: enrichedStep.modelEnum,
        uncachedInput: enrichedStep.uncachedInput,
        cacheRead: enrichedStep.cacheRead,
        output: enrichedStep.output,
        thinkingTokens: enrichedStep.thinkingTokens,
        responseTokens: enrichedStep.responseTokens,
        hasOutputBreakdown: enrichedStep.hasOutputBreakdown,
        cacheHitRate: enrichedStep.cacheHitRate,
        totalUsd: enrichedStep.totalUsd,
        toolCallCount: enrichedStep.toolCallCount,
        cacheEvent: enrichedStep.cacheEvent,
        silentRouteSwitch: enrichedStep.silentRouteSwitch,
        enumSwitched: enrichedStep.enumSwitched,
        tokPerSec: enrichedStep.tokPerSec,
        ttftSec: enrichedStep.ttftSec,
        modelDurationSec: enrichedStep.modelDurationSec,
      });
    }

    turnAgg.toolTimeSec = mergeIntervalsDuration(turnToolIntervals[ti]);
    finalizeAgg(turnAgg);
    pricedTurns.push({
      turnIndex: t.turnIndex,
      prompt: t.prompt.slice(0, 140),
      startedAt: t.startedAt,
      compactedBefore: t.compactedBefore,
      models: Array.from(turnModels),
      actualModels: Array.from(turnActualModels),
      ...turnAgg,
      // Keep step details compact for very large turns
      steps: turnStepsOut.slice(-40),
      truncatedSteps: Math.max(0, turnStepsOut.length - 40),
    });
  }

  totals.toolTimeSec = mergeIntervalsDuration(allToolIntervals);
  finalizeAgg(totals);
  const byModel = Array.from(byModelMap.values())
    .map(finalizeAgg)
    .sort((a, b) => b.totalUsd - a.totalUsd);

  const actualModels = Array.from(actualModelCounts.values()).sort((a, b) => b.count - a.count);

  const lastStep = pricedSteps.length > 0 ? pricedSteps[pricedSteps.length - 1] : null;
  let latestStep = null;
  if (lastStep) {
    const familyCfg = pricing[lastStep.modelFamily] || pricing.default;
    let maxContextTokens =
      lastStep.dbMaxContextTokens ||
      dbTelemetry?.latestMaxContextTokens ||
      familyCfg.contextWindow ||
      512000;
    if (lastStep.totalInput > maxContextTokens) {
      maxContextTokens = lastStep.totalInput <= 512000 ? 512000 : 1048576;
    }
    latestStep = {
      ...lastStep,
      maxContextTokens,
      contextUsedPct: Math.min(1, lastStep.totalInput / maxContextTokens),
    };
  }

  // Pick the most recent turn that actually has model steps
  let latestTurn = null;
  for (let i = pricedTurns.length - 1; i >= 0; i--) {
    if (pricedTurns[i].stepCount > 0) {
      latestTurn = pricedTurns[i];
      break;
    }
  }

  // Keep payload well below 1 MiB MCP limit
  const recentTurns = pricedTurns.slice(-50).reverse();
  const timeline = pricedSteps.slice(-60).map((s) => ({
    stepIndex: s.stepIndex,
    turnIndex: s.turnIndex,
    modelLabel: s.modelLabel,
    actualModel: s.actualModel,
    modelEnum: s.modelEnum,
    uncachedInput: s.uncachedInput,
    cacheRead: s.cacheRead,
    totalInput: s.totalInput,
    output: s.output,
    thinkingTokens: s.thinkingTokens,
    responseTokens: s.responseTokens,
    hasOutputBreakdown: s.hasOutputBreakdown,
    cacheHitRate: s.cacheHitRate,
    totalUsd: s.totalUsd,
    cacheEvent: s.cacheEvent,
    silentRouteSwitch: s.silentRouteSwitch,
    enumSwitched: s.enumSwitched,
    tokPerSec: s.tokPerSec,
    ttftSec: s.ttftSec,
    streamingSec: s.streamingSec,
    isStreaming: s.isStreaming,
    modelDurationSec: s.modelDurationSec,
    createdAt: s.createdAt,
  }));

  return {
    found: true,
    requestedConversationId: conversationId || null,
    generatedAt: new Date().toISOString(),
    conversations: convoList,
    pricing,
    settings,
    conversation: {
      id: targetMeta.id,
      title: targetMeta.title,
      surface: targetMeta.surface,
      isSubagent: targetMeta.isSubagent,
      updatedAt: targetMeta.updatedAt,
      turnCount: pricedTurns.length,
      compactionCount,
      hasDbTelemetry: Boolean(dbTelemetry),
      latestActualModel,
      latestModelEnum,
      actualModels,
      totals,
      latestStep,
      latestTurn: latestTurn
        ? {
            turnIndex: latestTurn.turnIndex,
            prompt: latestTurn.prompt,
            stepCount: latestTurn.stepCount,
            toolCallCount: latestTurn.toolCallCount,
            uncachedInput: latestTurn.uncachedInput,
            cacheRead: latestTurn.cacheRead,
            totalInput: latestTurn.totalInput,
            output: latestTurn.output,
            thinkingTokens: latestTurn.thinkingTokens,
            responseTokens: latestTurn.responseTokens,
            hasOutputBreakdown: latestTurn.hasOutputBreakdown,
            totalTokens: latestTurn.totalTokens,
            cacheHitRate: latestTurn.cacheHitRate,
            inputUsd: latestTurn.inputUsd,
            cacheReadUsd: latestTurn.cacheReadUsd,
            outputUsd: latestTurn.outputUsd,
            totalUsd: latestTurn.totalUsd,
            savedByCacheUsd: latestTurn.savedByCacheUsd,
            avgTokPerSec: latestTurn.avgTokPerSec,
            peakTokPerSec: latestTurn.peakTokPerSec,
            latestTokPerSec: latestTurn.latestTokPerSec,
            avgTtftSec: latestTurn.avgTtftSec,
            latestTtftSec: latestTurn.latestTtftSec,
            timedStepCount: latestTurn.timedStepCount,
            ttftCount: latestTurn.ttftCount,
            modelTimeSec: latestTurn.modelTimeSec,
            toolTimeSec: latestTurn.toolTimeSec,
            models: latestTurn.models,
            actualModels: latestTurn.actualModels,
          }
        : null,
      byModel,
      timeline,
      turns: recentTurns,
      totalTurnsCount: pricedTurns.length,
    },
  };
}

function formatCompactTokens(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return String(Math.round(n));
}

function formatUsd(n) {
  if (n >= 1) return `$${n.toFixed(2)}`;
  if (n >= 0.01) return `$${n.toFixed(3)}`;
  return `$${n.toFixed(4)}`;
}

function readAppHtml() {
  const htmlPath = HTML_OVERRIDE || DEFAULT_HTML_PATH;
  return fs.readFileSync(htmlPath, 'utf8');
}

const server = new McpServer(
  {
    name: 'antigravity-token-cache',
    version: '2.2.0',
  },
  {
    capabilities: {
      resources: {},
      tools: {},
    },
  }
);

server.registerResource(
  'Antigravity Token & Cache UI',
  APP_URI,
  {
    title: 'Antigravity Token & Cache',
    description:
      'Native-styled Antigravity panel showing actual backend model ID, prompt cache hit rate, tok/s speed, TTFT, and estimated API cost.',
    mimeType: APP_MIME_TYPE,
    _meta: {
      ui: {
        prefersBorder: false,
      },
    },
  },
  async () => ({
    contents: [
      {
        uri: APP_URI,
        mimeType: APP_MIME_TYPE,
        text: readAppHtml(),
        _meta: {
          ui: {
            prefersBorder: false,
          },
        },
      },
    ],
  })
);

server.registerTool(
  'open_token_monitor',
  {
    title: 'Antigravity Token & Cache',
    description:
      'Open the Antigravity Token & Cache side panel showing actual backend model ID, conversation token consumption, prompt cache hit rate, generation speed (tok/s), TTFT, and estimated public API cost from local read-only transcripts & SQLite telemetry. Always pass the active conversationId when invoking from a conversation so the side panel locks to that exact conversation.',
    inputSchema: {
      conversationId: z
        .string()
        .optional()
        .describe(
          'Conversation ID to lock the panel to. Always pass the current conversation ID when calling from a conversation; omit only when launched with {} from the UI menu.'
        ),
    },
    _meta: {
      ui: {
        resourceUri: APP_URI,
      },
      'com.google.antigravity/ui': {
        entrypoints: [
          { type: 'aux_pane', title: 'Token & Cache' },
          { type: 'global', title: 'Token & Cache' },
        ],
      },
    },
  },
  async ({ conversationId } = {}) => {
    const snapshot = buildSnapshot({ conversationId: conversationId || null });
    let summaryText = 'No local Antigravity conversation transcripts found yet.';
    if (snapshot.found && snapshot.conversation) {
      const c = snapshot.conversation;
      const t = c.totals;
      const hitPct = (t.cacheHitRate * 100).toFixed(1);
      const lines = [
        `Conversation: ${c.title} (${c.id.slice(0, 8)})${c.latestActualModel ? ` | Actual model: ${c.latestActualModel}` : ''}`,
        `Total: ${formatCompactTokens(t.cacheRead)} cached + ${formatCompactTokens(t.uncachedInput)} uncached input, ${formatCompactTokens(t.output)} output`,
        `Cache hit rate: ${hitPct}% | Est. API cost: ${formatUsd(t.totalUsd)} (saved ${formatUsd(t.savedByCacheUsd)} via cache)`,
      ];
      if (t.avgTokPerSec !== null || t.avgTtftSec !== null) {
        const perfParts = [];
        if (t.avgTokPerSec !== null) perfParts.push(`Avg speed: ${t.avgTokPerSec.toFixed(1)} tok/s`);
        if (t.peakTokPerSec !== null) perfParts.push(`Peak: ${t.peakTokPerSec.toFixed(1)} tok/s`);
        if (t.avgTtftSec !== null) perfParts.push(`Avg TTFT: ${t.avgTtftSec.toFixed(1)}s`);
        lines.push(perfParts.join(' | '));
      }
      summaryText = lines.join('\n');
    }
    return {
      content: [{ type: 'text', text: summaryText }],
      structuredContent: snapshot,
    };
  }
);

server.registerTool(
  'get_usage_snapshot',
  {
    title: 'Get usage snapshot',
    description: 'App-only tool to refresh conversation token, cache hit, and cost data.',
    inputSchema: {
      conversationId: z.string().optional(),
      includeSubagents: z.boolean().optional(),
    },
    _meta: {
      ui: {
        visibility: ['app'],
      },
    },
  },
  async ({ conversationId, includeSubagents } = {}) => {
    const snapshot = buildSnapshot({
      conversationId: conversationId || null,
      includeSubagents: Boolean(includeSubagents),
    });
    return {
      content: [{ type: 'text', text: 'OK' }],
      structuredContent: snapshot,
    };
  }
);

server.registerTool(
  'save_pricing_overrides',
  {
    title: 'Save pricing overrides',
    description: 'App-only tool to save custom per-model reference API rates ($/1M tokens).',
    inputSchema: {
      overrides: z.record(
        z.object({
          input: z.number().min(0),
          cacheRead: z.number().min(0),
          output: z.number().min(0),
        })
      ),
      conversationId: z.string().optional(),
      includeSubagents: z.boolean().optional(),
    },
    _meta: {
      ui: {
        visibility: ['app'],
      },
    },
  },
  async ({ overrides, conversationId, includeSubagents } = {}) => {
    savePricingOverrides(overrides);
    const snapshot = buildSnapshot({
      conversationId: conversationId || null,
      includeSubagents: Boolean(includeSubagents),
    });
    return {
      content: [{ type: 'text', text: 'Pricing updated' }],
      structuredContent: snapshot,
    };
  }
);

server.registerTool(
  'reset_pricing_overrides',
  {
    title: 'Reset pricing overrides',
    description: 'App-only tool to reset model reference API rates to defaults.',
    inputSchema: {
      conversationId: z.string().optional(),
      includeSubagents: z.boolean().optional(),
    },
    _meta: {
      ui: {
        visibility: ['app'],
      },
    },
  },
  async ({ conversationId, includeSubagents } = {}) => {
    resetPricingOverrides();
    const snapshot = buildSnapshot({
      conversationId: conversationId || null,
      includeSubagents: Boolean(includeSubagents),
    });
    return {
      content: [{ type: 'text', text: 'Pricing reset to defaults' }],
      structuredContent: snapshot,
    };
  }
);

server.registerTool(
  'save_settings',
  {
    title: 'Save UI settings',
    description:
      'App-only tool to persist language, font family, font size, density, refresh, and model-route preferences locally.',
    inputSchema: {
      settings: z.object({
        lang: z.enum(['auto', 'zh', 'en']).optional(),
        fontFamily: z.enum(['system', 'inter', 'jakarta', 'ibm-plex', 'jetbrains-mono']).optional(),
        fontSize: z.number().min(11).max(18).optional(),
        density: z.enum(['compact', 'default', 'comfortable']).optional(),
        refreshIntervalMs: z.number().optional(),
        defaultChartMode: z.enum(['auto', 'curve', 'bars']).optional(),
        showEnumInline: z.boolean().optional(),
        trackEnumRouteSwitch: z.boolean().optional(),
      }),
    },
    _meta: {
      ui: {
        visibility: ['app'],
      },
    },
  },
  async ({ settings } = {}) => {
    const saved = saveSettings(settings);
    return {
      content: [{ type: 'text', text: 'Settings saved' }],
      structuredContent: { settings: saved },
    };
  }
);

server.registerTool(
  'reset_settings',
  {
    title: 'Reset UI settings',
    description: 'App-only tool to reset UI settings back to defaults.',
    inputSchema: {},
    _meta: {
      ui: {
        visibility: ['app'],
      },
    },
  },
  async () => {
    const saved = resetSettings();
    return {
      content: [{ type: 'text', text: 'Settings reset to defaults' }],
      structuredContent: { settings: saved },
    };
  }
);

async function main() {
  // Seed initial active conversation state and watch annotations for real-time tab switches
  try {
    listConversations(false);
  } catch {
    // Ignore startup scan error
  }
  startAnnotationWatchers();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('[token-monitor] Fatal error:', err);
  process.exit(1);
});
