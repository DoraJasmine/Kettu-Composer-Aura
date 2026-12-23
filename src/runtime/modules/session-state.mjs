/**
 * Session Lifecycle & Activity State Machine Module
 * Tracks non-sensitive session telemetry (Idle / Working / Waiting / Done / Error)
 * and daily turn streaks without ever reading message content.
 */

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function createSessionStateModule() {
  async function loadState(host) {
    const today = getTodayKey();
    const raw = (await host.call('storage.get', 'aura.sessionStats')) || {};
    if (raw.day !== today) {
      return {
        day: today,
        turnsToday: 0,
        toolsToday: 0,
        phase: 'idle',
        lastUpdatedAt: Date.now()
      };
    }
    return raw;
  }

  return {
    id: 'session-state',
    priority: 30,
    async getContext(host) {
      const stats = await loadState(host);
      let activeWorking = 0;
      let awaiting = 0;
      try {
        const res = await host.call('sessions.list', { limit: 20 });
        const list = res && Array.isArray(res.sessions) ? res.sessions : [];
        for (const s of list) {
          if (s.state === 'running') activeWorking += 1;
          else if (s.state === 'awaiting_permission') awaiting += 1;
        }
      } catch (_err) {
        // Degrade smoothly if sessions.summary not granted or unavailable
      }

      const livePhase = awaiting > 0 ? 'waiting' : activeWorking > 0 ? 'working' : stats.phase || 'idle';
      return {
        ok: true,
        phase: livePhase,
        activeWorking,
        awaiting,
        turnsToday: stats.turnsToday || 0,
        toolsToday: stats.toolsToday || 0
      };
    },
    formatStatus(ctx, style) {
      if (!ctx || !ctx.ok) return null;
      const map = style === 'poetic'
        ? { idle: '静候落笔', working: '推演行云', waiting: '待君定夺', error: '微澜待复' }
        : { idle: '空闲', working: `工作中(${ctx.activeWorking || 1})`, waiting: '待确认', error: '需关注' };
      return map[ctx.phase] || map.idle;
    },
    formatView(ctx, locale) {
      if (!ctx || !ctx.ok) return null;
      const isEn = locale === 'en';
      const labels = isEn
        ? { idle: 'Idle · Calm', working: 'Working · Active', waiting: 'Awaiting Input', error: 'Needs Attention' }
        : { idle: '空闲调息', working: '运行推演中', waiting: '等待用户确认', error: '异常需关注' };
      const tone = ctx.phase === 'working' ? 'info' : ctx.phase === 'waiting' ? 'warning' : ctx.phase === 'error' ? 'danger' : 'neutral';

      return {
        badges: [{ text: labels[ctx.phase] || labels.idle, tone }],
        fields: [
          {
            label: isEn ? 'Session Activity' : '会话运行态',
            value: isEn
              ? `${labels[ctx.phase]} · Active sessions: ${ctx.activeWorking} · Today: ${ctx.turnsToday} turns / ${ctx.toolsToday} tool runs`
              : `${labels[ctx.phase]} · 并行运行 ${ctx.activeWorking} 个会话 · 今日已完成 ${ctx.turnsToday} 轮对话 / ${ctx.toolsToday} 次工具执行`
          }
        ]
      };
    },
    async onEvent(eventName, payload, host) {
      const stats = await loadState(host);
      if (eventName === 'session.toolFinished') {
        stats.toolsToday = (stats.toolsToday || 0) + 1;
        stats.phase = 'working';
      } else if (eventName === 'session.turnEnded') {
        stats.turnsToday = (stats.turnsToday || 0) + 1;
        stats.phase = payload && payload.outcome === 'error' ? 'error' : 'idle';
      } else if (eventName === 'session.needsUser') {
        stats.phase = payload && payload.reason === 'error' ? 'error' : 'waiting';
      }
      stats.lastUpdatedAt = Date.now();
      await host.call('storage.set', 'aura.sessionStats', stats);
    }
  };
}
