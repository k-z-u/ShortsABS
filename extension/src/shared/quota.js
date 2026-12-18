// ShortsABS — 本数制限の純粋ロジック。chrome.* に依存しない。
// 状態は「枠ごとの開始時刻と本数」と「現在の5H枠で数えた動画ID」だけ。
(function (root) {
  const NS = (root.ShortsABS = root.ShortsABS || {});
  const { WINDOWS, EFFECTS, TINT_FROM } = NS.config;
  const PRIMARY = WINDOWS[0].key;
  const MINUTE = 60 * 1000;
  const PACE_SPAN = 15 * MINUTE;

  const LEVELS = Object.freeze({
    calm: { id: 'calm', en: 'CALM', ja: '凪' },
    swell: { id: 'swell', en: 'SWELL', ja: 'うねり' },
    rough: { id: 'rough', en: 'ROUGH', ja: '荒波' },
    sealed: { id: 'sealed', en: 'SEALED', ja: '封鎖' },
  });

  function emptyWindow() {
    return { start: null, count: 0 };
  }

  function empty() {
    const s = { v: 1, seen: [], lastEffect: null, seals: 0 };
    for (const w of WINDOWS) s[w.key] = emptyWindow();
    return s;
  }

  const isNum = (n) => typeof n === 'number' && Number.isFinite(n);

  function normalize(raw) {
    const s = empty();
    if (!raw || typeof raw !== 'object') return s;
    for (const w of WINDOWS) {
      const src = raw[w.key];
      if (src && isNum(src.count) && (src.start === null || isNum(src.start))) {
        s[w.key] = { start: src.start, count: Math.max(0, Math.floor(src.count)) };
      }
    }
    if (Array.isArray(raw.seen)) {
      s.seen = raw.seen.filter((e) => e && typeof e.id === 'string' && isNum(e.t)).map((e) => ({ id: e.id, t: e.t }));
    }
    if (EFFECTS.some((e) => e.id === raw.lastEffect)) s.lastEffect = raw.lastEffect;
    if (isNum(raw.seals)) s.seals = raw.seals;
    return s;
  }

  // 期限切れの枠を空に戻す。changed は保存が必要かどうか。
  function roll(state, now) {
    const s = normalize(state);
    let changed = false;
    for (const w of WINDOWS) {
      const cur = s[w.key];
      if (cur.start !== null && now >= cur.start + w.span) {
        s[w.key] = emptyWindow();
        if (w.key === PRIMARY) s.seen = [];
        changed = true;
      }
    }
    return { state: s, changed };
  }

  function fullWindows(s) {
    return WINDOWS.filter((w) => s[w.key].start !== null && s[w.key].count >= w.limit);
  }

  // 1本の視聴を記録する。
  //   counted : 新しく1本数えた
  //   repeat  : この5H枠で既に数えた動画（再カウントしない）
  //   blocked : 上限到達済み。この動画は見せない
  function view(state, id, now) {
    const { state: s } = roll(state, now);
    if (s.seen.some((e) => e.id === id)) return { state: s, result: 'repeat' };
    if (fullWindows(s).length > 0) return { state: s, result: 'blocked' };
    for (const w of WINDOWS) {
      const cur = s[w.key];
      if (cur.start === null) cur.start = now;
      cur.count += 1;
    }
    s.seen.push({ id, t: now });
    return { state: s, result: 'counted' };
  }

  // 前回と同じ演出は出さない。
  function pickEffect(state, rand = Math.random) {
    const pool = EFFECTS.filter((e) => e.id !== state.lastEffect);
    return pool[Math.floor(rand() * pool.length) % pool.length].id;
  }

  function seal(state, now, rand) {
    const s = roll(state, now).state;
    const effect = pickEffect(s, rand);
    s.lastEffect = effect;
    s.seals += 1;
    return { state: s, effect };
  }

  function nextBoundary(state) {
    const ends = WINDOWS.filter((w) => state[w.key].start !== null).map((w) => state[w.key].start + w.span);
    return ends.length ? Math.min(...ends) : null;
  }

  function snapshot(state, now) {
    const { state: s } = roll(state, now);
    const windows = WINDOWS.map((w) => {
      const cur = s[w.key];
      const active = cur.start !== null;
      const end = active ? cur.start + w.span : null;
      return {
        key: w.key,
        label: w.label,
        name: w.name,
        limit: w.limit,
        used: cur.count,
        remaining: Math.max(0, w.limit - cur.count),
        ratio: Math.min(1, cur.count / w.limit),
        active,
        start: cur.start,
        end,
        timeLeft: active ? Math.max(0, end - now) : null,
        elapsed: active ? Math.min(1, (now - cur.start) / w.span) : 0,
        full: active && cur.count >= w.limit,
      };
    });

    // 一番きつい枠を主表示にする（残り本数が少ない方、同数なら短い枠）。
    const binding = windows.reduce((a, b) => (b.remaining < a.remaining ? b : a));
    const blockers = windows.filter((w) => w.full);
    const sealed = blockers.length > 0;
    const unlockAt = sealed ? Math.max(...blockers.map((w) => w.end)) : null;
    const pressure = Math.max(...windows.map((w) => w.ratio));
    const tint = sealed ? 1 : Math.max(0, Math.min(1, (pressure - TINT_FROM) / (1 - TINT_FROM)));

    let level = LEVELS.calm;
    if (sealed) level = LEVELS.sealed;
    else if (pressure >= 0.8) level = LEVELS.rough;
    else if (pressure >= 0.5) level = LEVELS.swell;

    // 直近15分のペースから、このまま続けた場合の封鎖時刻を見積もる。
    const recent = s.seen.filter((e) => now - e.t <= PACE_SPAN);
    const primary = windows[0];
    let pace = null;
    if (primary.active && s.seen.length >= 2) {
      const since = Math.max(primary.start, now - PACE_SPAN);
      const minutes = Math.max(1, (now - since) / MINUTE);
      const perHour = (recent.length / minutes) * 60;
      let sealAt = null;
      if (!sealed && perHour > 0) {
        const eta = now + (binding.remaining / perHour) * 60 * MINUTE;
        if (binding.end === null || eta < binding.end) sealAt = eta;
      }
      pace = { perHour, sealAt };
    }

    return {
      now,
      windows,
      binding,
      sealed,
      unlockAt,
      pressure,
      tint,
      level,
      pace,
      seen: s.seen.map((e) => e.id),
      lastCountedAt: s.seen.length ? s.seen[s.seen.length - 1].t : null,
      seals: s.seals,
    };
  }

  NS.quota = Object.freeze({ empty, normalize, roll, view, seal, pickEffect, snapshot, nextBoundary, LEVELS });
})(globalThis);
