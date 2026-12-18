// ShortsABS — YouTube 上での制御。Shorts の切り替えを監視し、カウント・パネル表示・封鎖を行う。
(function (root) {
  const NS = (root.ShortsABS = root.ShortsABS || {});
  if (NS.booted) return;
  NS.booted = true;

  const { config, quota } = NS;
  const KEY = config.STORAGE_KEY;

  NS.nav = NS.nav || { home: () => location.assign(config.HOME_URL) };

  // ------------------------------------------------------------ 状態
  let raw = null;
  let snap = quota.snapshot(quota.empty(), Date.now());
  let ready = false;
  let panel = null;
  let currentId = null;
  let dwell = null;
  let sealing = false;

  const shortIdOf = (href) => {
    const m = /^\/shorts\/([A-Za-z0-9_-]{6,})/.exec(new URL(href, location.href).pathname);
    return m ? m[1] : null;
  };
  const onShortsPage = () => /^\/shorts(\/|$)/.test(location.pathname);

  // ------------------------------------------------------------ 動画の停止
  // hold 中は再生しようとした動画をすべて止めてミュートする。
  const media = {
    held: false,
    prevMuted: new WeakMap(),
    stop(v) {
      if (!this.prevMuted.has(v)) this.prevMuted.set(v, v.muted);
      v.muted = true;
      if (!v.paused) v.pause();
    },
    hold() {
      this.held = true;
      document.querySelectorAll('video').forEach((v) => this.stop(v));
    },
    release() {
      if (!this.held) return;
      this.held = false;
      document.querySelectorAll('video').forEach((v) => {
        if (this.prevMuted.has(v)) v.muted = this.prevMuted.get(v);
        this.prevMuted.delete(v);
      });
      const active = activeVideo();
      if (active && active.paused) active.play().catch(() => {});
    },
  };

  function activeVideo() {
    const midY = window.innerHeight / 2;
    let best = null;
    let bestD = Infinity;
    for (const v of document.querySelectorAll('ytd-shorts video, video')) {
      const r = v.getBoundingClientRect();
      if (r.width < 40 || r.height < 40) continue;
      const d = Math.abs(r.top + r.height / 2 - midY);
      if (d < bestD) {
        bestD = d;
        best = v;
      }
    }
    return best;
  }

  for (const type of ['play', 'playing', 'volumechange']) {
    document.addEventListener(
      type,
      (e) => {
        if (media.held && e.target instanceof HTMLMediaElement) media.stop(e.target);
      },
      true
    );
  }

  // ------------------------------------------------------------ 入力の遮断（演出中はスキップ不可）
  let blocking = false;
  const swallow = (e) => {
    if (!blocking) return;
    if (e.cancelable) e.preventDefault();
    e.stopImmediatePropagation();
  };
  for (const type of ['keydown', 'keyup', 'keypress', 'wheel', 'mousewheel', 'touchstart', 'touchmove', 'pointerdown', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu']) {
    window.addEventListener(type, swallow, { capture: true, passive: false });
  }

  // ------------------------------------------------------------ service worker とのやりとり
  async function send(msg) {
    try {
      return await chrome.runtime.sendMessage(msg);
    } catch (err) {
      console.warn('[ShortsABS] background unreachable', err);
      return null;
    }
  }

  function setState(next) {
    raw = next;
    snap = quota.snapshot(raw, Date.now());
    if (panel) panel.render(snap);
  }

  // ------------------------------------------------------------ 封鎖
  async function seal(effectId) {
    if (sealing) return;
    sealing = true;
    blocking = true;
    media.hold();
    cancelDwell();
    if (panel) panel.setNow('sealed');
    const effect = effectId || quota.pickEffect(raw || quota.empty());
    try {
      await NS.effects.play(effect, () => snap);
    } finally {
      NS.nav.home();
    }
  }

  async function report(id) {
    const res = await send({ type: 'view', id });
    if (!res || res.error) {
      // service worker に届かない場合も、封鎖中なら見せない。
      if (snap.sealed && !snap.seen.includes(id)) seal(null);
      return;
    }
    if (res.snap) {
      snap = res.snap;
      if (panel) panel.render(snap);
    }
    if (id !== currentId) return;
    if (res.result === 'blocked') {
      seal(res.effect);
    } else if (res.result === 'counted') {
      media.release();
      if (panel) panel.setNow('counted', { n: res.snap.windows[0].used });
    } else {
      media.release();
      if (panel) panel.setNow('repeat');
    }
  }

  // ------------------------------------------------------------ 視聴カウント（表示され続けた時間で判定）
  function cancelDwell() {
    if (dwell && dwell.timer) clearTimeout(dwell.timer);
    dwell = null;
  }

  function armDwell() {
    if (!dwell || dwell.timer || document.visibilityState !== 'visible') return;
    dwell.startedAt = performance.now();
    dwell.timer = setTimeout(() => {
      const id = dwell.id;
      dwell = null;
      if (id === currentId) report(id);
    }, dwell.left);
  }

  document.addEventListener('visibilitychange', () => {
    if (!dwell) return;
    if (document.visibilityState === 'visible') {
      armDwell();
    } else if (dwell.timer) {
      clearTimeout(dwell.timer);
      dwell.timer = null;
      dwell.left = Math.max(0, dwell.left - (performance.now() - dwell.startedAt));
    }
  });

  // ------------------------------------------------------------ ページ遷移
  function ensurePanel() {
    if (!panel) {
      panel = NS.panel.create();
      panel.render(snap);
    }
    return panel;
  }

  function onRoute() {
    if (sealing) return;
    const id = onShortsPage() ? shortIdOf(location.href) : null;

    if (!onShortsPage()) {
      cancelDwell();
      currentId = null;
      media.release();
      if (panel) panel.show(false);
      return;
    }

    const p = ensurePanel();
    p.show(true);
    p.layout();
    if (!id || id === currentId) return;
    currentId = id;
    cancelDwell();

    const seen = snap.seen.includes(id);
    if (snap.sealed && !seen) {
      // 上限到達後の新しい1本。待たずに止めて封鎖する。
      media.hold();
      p.setNow('sealed');
      report(id);
      return;
    }
    media.release();
    if (seen) {
      p.setNow('repeat');
      return;
    }
    if (config.COUNT_AFTER_MS > 0) p.setNow('counting');
    dwell = { id, left: config.COUNT_AFTER_MS, timer: null, startedAt: 0 };
    armDwell();
  }

  let lastHref = '';
  function checkRoute() {
    if (!ready) return;
    if (location.href !== lastHref) {
      lastHref = location.href;
      onRoute();
    }
  }

  // 状態が分かるまでは Shorts の再生を保留する（封鎖中に一瞬でも音が出ないように）。
  if (onShortsPage()) media.hold();

  chrome.storage.local.get(KEY).then((res) => {
    setState(res[KEY]);
    ready = true;
    checkRoute();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[KEY]) {
      setState(changes[KEY].newValue);
      // 別タブで封鎖された場合、このタブの未カウントの1本も止める。
      if (ready && currentId && snap.sealed && !snap.seen.includes(currentId) && !sealing) {
        cancelDwell();
        media.hold();
        report(currentId);
      }
    }
  });

  // Shorts のスワイプは history の書き換えで URL が変わる。取りこぼさないよう複数の経路で拾う。
  document.addEventListener('yt-navigate-finish', checkRoute);
  window.addEventListener('popstate', checkRoute);
  if (window.navigation) window.navigation.addEventListener('currententrychange', checkRoute);
  setInterval(checkRoute, 100);

  // カウントダウンと配置の更新
  setInterval(() => {
    if (!panel || !onShortsPage() || sealing) return;
    snap = quota.snapshot(raw, Date.now());
    panel.render(snap);
  }, 1000);
  setInterval(() => {
    if (panel && onShortsPage()) panel.layout();
  }, 200);
  window.addEventListener('resize', () => panel && onShortsPage() && panel.layout());
})(globalThis);
