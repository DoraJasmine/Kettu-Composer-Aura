/**
 * Modular Microkernel & Fault-Isolated Module Registry for Kettu QuickJS Runtime
 * Extensibility: call runtime.register(moduleDef) to plug in new atmosphere,
 * state, or interactive modules without touching core plumbing.
 */

export function createAuraRuntime(host) {
  const modules = [];
  const moduleById = new Map();

  function register(mod) {
    if (!mod || typeof mod.id !== 'string' || !mod.id.trim()) {
      throw new Error('AuraModule must declare a non-empty string id');
    }
    if (moduleById.has(mod.id)) {
      throw new Error(`Duplicate AuraModule id: ${mod.id}`);
    }
    const entry = {
      priority: 50,
      ...mod
    };
    modules.push(entry);
    modules.sort((a, b) => a.priority - b.priority);
    moduleById.set(entry.id, entry);
    return runtime;
  }

  async function safeInvoke(modId, phase, fn, fallbackValue) {
    try {
      return await fn();
    } catch (err) {
      const msg = err && err.message ? String(err.message) : String(err);
      if (typeof console !== 'undefined' && console.warn) {
        console.warn(`[si-shi-aura:${modId}:${phase}] ${msg}`);
      }
      return fallbackValue;
    }
  }

  async function collectContexts(options = {}) {
    const results = new Map();
    for (const mod of modules) {
      if (typeof mod.getContext !== 'function') continue;
      const ctx = await safeInvoke(
        mod.id,
        'getContext',
        () => mod.getContext(host, options),
        { ok: false, degraded: true, error: 'module-unavailable' }
      );
      results.set(mod.id, ctx);
    }
    return results;
  }

  async function refreshStatusLine(options = {}) {
    const enabled = await safeInvoke('core', 'setting:statusLine', () => host.call('settings.get', 'statusLine'), true);
    if (enabled === false) {
      await safeInvoke('core', 'status:clear', () => host.call('status.set', null), null);
      return null;
    }
    const overrideStyle = await safeInvoke('core', 'storage:statusStyle', () => host.call('storage.get', 'aura.statusStyle'), null);
    const defaultStyle = await safeInvoke('core', 'setting:statusStyle', () => host.call('settings.get', 'statusStyle'), 'minimal');
    const style = overrideStyle || defaultStyle || 'minimal';

    const contexts = await collectContexts(options);
    const segments = [];
    for (const mod of modules) {
      if (typeof mod.formatStatus !== 'function') continue;
      const seg = await safeInvoke(
        mod.id,
        'formatStatus',
        () => mod.formatStatus(contexts.get(mod.id), style, contexts),
        null
      );
      if (seg && typeof seg === 'string' && seg.trim()) {
        segments.push(seg.trim());
      }
    }

    const line = segments.join(' · ').slice(0, 118);
    if (line) {
      await safeInvoke('core', 'status:set', () => host.call('status.set', line), null);
    }
    return line;
  }

  async function renderDetailView(req) {
    const isEn = typeof req.locale === 'string' && req.locale.toLowerCase().startsWith('en');
    const contexts = await collectContexts({ forceRefresh: req.params && req.params.refresh === '1' });

    const badges = [];
    const fields = [];
    const bodyParts = [];
    const actions = [];
    const scope = [];

    for (const mod of modules) {
      if (typeof mod.formatView !== 'function') continue;
      const part = await safeInvoke(
        mod.id,
        'formatView',
        () => mod.formatView(contexts.get(mod.id), isEn ? 'en' : 'zh-CN', contexts),
        null
      );
      if (!part) continue;
      if (Array.isArray(part.scope)) scope.push(...part.scope);
      if (Array.isArray(part.badges)) badges.push(...part.badges);
      if (Array.isArray(part.fields)) fields.push(...part.fields);
      if (part.body) bodyParts.push(part.body);
      if (Array.isArray(part.actions)) actions.push(...part.actions);
    }

    // Ensure at most one primary action and deduplicated action ids
    let primaryUsed = false;
    const seenActions = new Set();
    const cleanActions = [];
    for (const act of actions) {
      if (!act || !act.id || seenActions.has(act.id)) continue;
      seenActions.add(act.id);
      const copy = { ...act };
      if (copy.primary) {
        if (primaryUsed) copy.primary = false;
        else primaryUsed = true;
      }
      cleanActions.push(copy);
      if (cleanActions.length >= 12) break;
    }

    const solarCtx = contexts.get('solar-term');
    const weatherCtx = contexts.get('weather');
    const title = isEn
      ? `${solarCtx && solarCtx.term ? solarCtx.term.en : 'Si-Shi Aura'}${weatherCtx && weatherCtx.ok ? ` · ${weatherCtx.tempText}` : ''}`
      : `${solarCtx && solarCtx.term ? `${solarCtx.term.zh} · ${solarCtx.term.colorName}` : '四时微境'}${weatherCtx && weatherCtx.ok ? ` · ${weatherCtx.tempText}` : ''}`;

    const subtitle = isEn
      ? 'Subtle dialog refinement, live sky awareness & tactile session states'
      : '轻度美化对话框 · 实时天象节气与状态互动中枢';

    return {
      title,
      subtitle,
      icon: 'sparkles',
      scope: scope.slice(0, 4),
      badges: badges.slice(0, 4),
      fields: fields.slice(0, 50),
      body: bodyParts.join('\n\n---\n\n').slice(0, 19500),
      actions: cleanActions
    };
  }

  async function dispatchEvent(eventName, payload) {
    for (const mod of modules) {
      if (typeof mod.onEvent !== 'function') continue;
      await safeInvoke(mod.id, `event:${eventName}`, () => mod.onEvent(eventName, payload, host), null);
    }
    await refreshStatusLine({ preferCache: true });
  }

  async function dispatchAction(actionId, req) {
    for (const mod of modules) {
      if (typeof mod.onAction !== 'function') continue;
      const res = await safeInvoke(mod.id, `action:${actionId}`, () => mod.onAction(actionId, req, host), undefined);
      if (res !== undefined) {
        await refreshStatusLine({ preferCache: !res._forceRefreshStatus });
        const { _forceRefreshStatus, ...cleanRes } = res;
        return cleanRes;
      }
    }
    return { error: `Unknown action: ${actionId}` };
  }

  const runtime = {
    register,
    getModules: () => modules.slice(),
    collectContexts,
    refreshStatusLine,
    renderDetailView,
    dispatchEvent,
    dispatchAction
  };
  return runtime;
}
