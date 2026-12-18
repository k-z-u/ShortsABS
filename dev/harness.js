// 開発用：YouTube Shorts の動き（URL が /shorts/<id> に切り替わる SPA）を再現する。
(function () {
  const NS = globalThis.ShortsABS;
  const KEY = NS.config.STORAGE_KEY;
  const CLIPS = ['a', 'b', 'c', 'd', 'e'];
  const video = document.getElementById('video');
  const caption = document.getElementById('caption');

  const idOf = (n) => `dev-${String(n).padStart(4, '0')}`;
  const nOf = (id) => Number((/dev-(\d+)/.exec(id) || [])[1] || 1);

  // H.264 を再生できない Chromium（自動撮影用など）では WebM を使う。
  const EXT = video.canPlayType('video/mp4; codecs="avc1.42E01E"') ? 'mp4' : 'webm';

  function show(n) {
    video.src = `/dev/media/${CLIPS[(n - 1) % CLIPS.length]}.${EXT}`;
    video.play().catch(() => {});
    caption.textContent = `テスト動画 #${n}`;
  }

  // YouTube と同じく、切り替えのたびに動画が上下に流れて入ってくる。
  const reel = document.querySelector('ytd-reel-video-renderer');
  function go(n, replace) {
    n = Math.max(1, n);
    const dir = n >= current() ? 1 : -1;
    const url = `/shorts/${idOf(n)}`;
    // イベントが飛ばない書き換え方で URL を変え、取りこぼしがないかを確かめられるようにする。
    history.replaceState({ n }, '', url);
    show(n);
    if (!replace) {
      reel.animate([{ transform: `translateY(${dir * 100}%)` }, { transform: 'none' }], {
        duration: 380,
        easing: 'cubic-bezier(.2,.8,.2,1)',
      });
    }
  }

  const current = () => nOf(location.pathname);

  function boot() {
    const path = location.pathname;
    if (path === '/' || path === '') {
      document.body.classList.add('is-home');
      return;
    }
    const m = /^\/shorts\/(dev-\d+)/.exec(path);
    if (m) show(nOf(m[1]));
    else go(1, true);
  }

  window.addEventListener('popstate', () => show(current()));
  document.getElementById('down').addEventListener('click', () => go(current() + 1));
  document.getElementById('up').addEventListener('click', () => go(current() - 1));
  window.addEventListener('keydown', (e) => {
    if (document.body.classList.contains('is-home')) return;
    if (e.key === 'ArrowDown') go(current() + 1);
    if (e.key === 'ArrowUp') go(current() - 1);
  });
  let wheelLock = 0;
  window.addEventListener(
    'wheel',
    (e) => {
      if (document.body.classList.contains('is-home') || e.target.closest('#dev')) return;
      const now = Date.now();
      if (now - wheelLock < 450 || Math.abs(e.deltaY) < 8) return;
      wheelLock = now;
      go(current() + (e.deltaY > 0 ? 1 : -1));
    },
    { passive: true }
  );

  // ---- 状態の仕込み（モックのストレージだけを書き換える）
  function seed(count5, count24) {
    const now = Date.now();
    const start = now - 72 * 60 * 1000;
    const seen = [];
    for (let i = 0; i < count5; i++) seen.push({ id: `seed-${String(i).padStart(4, '0')}`, t: start + ((now - start) * (i + 1)) / (count5 + 1) });
    const state = NS.quota.empty();
    state.w5 = count5 ? { start, count: count5 } : { start: null, count: 0 };
    state.w24 = count24 ? { start: start - 6 * 3600 * 1000, count: count24 } : { start: null, count: 0 };
    state.seen = seen;
    chrome.storage.local.set({ [KEY]: state });
  }

  document.querySelectorAll('[data-seed]').forEach((b) =>
    b.addEventListener('click', () => {
      const n = Number(b.dataset.seed);
      seed(n, n);
    })
  );
  document.querySelectorAll('[data-seed24]').forEach((b) =>
    b.addEventListener('click', () => seed(20, Number(b.dataset.seed24)))
  );
  document.querySelectorAll('[data-fx]').forEach((b) =>
    b.addEventListener('click', async () => {
      const raw = (await chrome.storage.local.get(KEY))[KEY];
      const snap = NS.quota.snapshot(raw, Date.now());
      video.pause();
      await NS.effects.play(b.dataset.fx, () => snap);
      location.reload();
    })
  );
  document.getElementById('theme').addEventListener('click', () => {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  });

  boot();
  globalThis.__harness = { go, seed, current };
})();
