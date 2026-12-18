// ShortsABS — 上限到達時の演出。どれも CSS/WAAPI のアニメーションと合成音だけで動く。
// 演出中は全入力を main.js 側で遮断しており、最後に共通の封鎖カードを出して YouTube トップへ戻す。
(function (root) {
  const NS = (root.ShortsABS = root.ShortsABS || {});
  const { h, s, addStyle, mountRoot, sleep, fmt } = NS.ui;
  const sfx = NS.sfx;

  addStyle(
    'effects',
    `
.fx {
  --sans: "SF Pro Display", -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif;
  --mono: "SF Mono", ui-monospace, "JetBrains Mono", "Menlo", "Consolas", monospace;
  position: fixed; inset: 0; pointer-events: auto; overflow: hidden; z-index: 10; cursor: default;
  font-family: var(--sans); color: #EDE8DF; -webkit-font-smoothing: antialiased; user-select: none;
}
.fx * { box-sizing: border-box; }
.fx .layer { position: absolute; inset: 0; }
.dim { background: #040406; opacity: 0; }
.void { position: absolute; background: #000; border-radius: 12px; }
.piece { position: absolute; will-change: transform; }
.piece canvas { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 12px; }
.piece svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; opacity: 0; }
.piece polyline { fill: none; stroke: #F3EFE6; stroke-width: 3; stroke-linejoin: round; }

/* ---------- ピエロ乱入 ---------- */
.spot { position: absolute; border-radius: 50%; opacity: 0; mix-blend-mode: screen;
  background: radial-gradient(closest-side, rgba(255,240,214,.22), rgba(255,240,214,.06) 62%, transparent); }
.clown { position: absolute; will-change: transform; filter: drop-shadow(0 30px 40px rgba(0,0,0,.65)); }
.clown img { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.shard { position: absolute; width: 14px; height: 18px; background: #E9E4DA; will-change: transform, opacity; }
.peek { position: absolute; will-change: transform; filter: drop-shadow(-20px 20px 40px rgba(0,0,0,.6)); }
.peek img { width: 100%; height: 100%; display: block; }
.caption { position: absolute; text-align: right; }
.caption .say { font: 700 46px/1.1 var(--sans); letter-spacing: .04em; color: #F3EFE6; text-shadow: 0 0 40px rgba(200,16,46,.4); min-height: 51px; }
.caption .sub { margin-top: 14px; font: 600 11px/1 var(--mono); letter-spacing: .32em; color: #E11D48; opacity: 0; }

/* ---------- 工場閉鎖 ---------- */
.redwash { opacity: 0;
  background: radial-gradient(ellipse at 50% -10%, rgba(255,30,20,.38), transparent 62%), rgba(120,0,0,.18); }
.beacon { position: absolute; width: 240vmax; height: 240vmax; margin: -120vmax 0 0 -120vmax; opacity: 0; mix-blend-mode: screen;
  background: conic-gradient(from 0deg, transparent 0deg 296deg, rgba(255,40,30,.0) 296deg, rgba(255,40,30,.42) 334deg, rgba(255,110,70,.62) 350deg, transparent 360deg);
  animation: spin .85s linear infinite; }
.beacon.b2 { animation-direction: reverse; animation-duration: 1.05s; }
@keyframes spin { to { transform: rotate(360deg); } }
.band { position: absolute; left: 0; right: 0; height: 54px; display: flex; align-items: center; justify-content: center;
  background: repeating-linear-gradient(-45deg, #F5C400 0 24px, #111 24px 48px); box-shadow: 0 0 0 2px #000, 0 10px 30px rgba(0,0,0,.5); }
.band span { background: #0A0A0C; color: #F5C400; font: 800 13px/1 var(--mono); letter-spacing: .34em; padding: 11px 18px; white-space: nowrap; }
.press { position: absolute; will-change: transform; }
.press .body { position: absolute; inset: 0 0 22px 0;
  background: linear-gradient(90deg, #22272c, #69717a 16%, #3a4047 38%, #8a929b 60%, #2e3338 84%, #1a1d21);
  box-shadow: inset 0 -10px 16px rgba(0,0,0,.6); }
.press .ribs { position: absolute; inset: 0 0 22px 0;
  background: repeating-linear-gradient(90deg, transparent 0 38px, rgba(0,0,0,.35) 38px 41px, rgba(255,255,255,.08) 41px 43px); }
.press .edge { position: absolute; left: 0; right: 0; bottom: 0; height: 22px; border-top: 3px solid #111;
  background: repeating-linear-gradient(-45deg, #F5C400 0 14px, #111 14px 28px); }
.press .tag { position: absolute; left: 50%; bottom: 42px; transform: translateX(-50%); white-space: nowrap;
  font: 800 11px/1 var(--mono); letter-spacing: .32em; color: #F5C400; background: rgba(0,0,0,.6); padding: 8px 12px; }
.dust { position: absolute; border-radius: 50%; background: radial-gradient(closest-side, rgba(214,204,188,.55), transparent); will-change: transform, opacity; }
.shutter { position: absolute; inset: 0; transform: translateY(-102%); will-change: transform;
  background: repeating-linear-gradient(180deg, #4b525b 0px, #707882 5px, #3b4148 11px, #22262b 13px, #4b525b 14px);
  box-shadow: inset 0 0 180px rgba(0,0,0,.8); }
.shutter .rail { position: absolute; left: 0; right: 0; bottom: 0; height: 52px; border-top: 3px solid #0b0c0e;
  background: linear-gradient(#2c3137, #15181b); }
.shutter .rail::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 10px;
  background: repeating-linear-gradient(-45deg, #F5C400 0 12px, #111 12px 24px); }
.chain { position: absolute; left: -15vw; width: 130vw; height: 44px; top: calc(50% - 22px); filter: drop-shadow(0 8px 10px rgba(0,0,0,.6)); }
.lock { position: absolute; width: 124px; height: 156px; left: calc(50% - 62px); top: calc(50% - 46px); filter: drop-shadow(0 18px 24px rgba(0,0,0,.7)); }
.stencil { position: absolute; left: 0; right: 0; top: 12vh; text-align: center; transform: rotate(-2deg); opacity: 0; }
.stencil .jp { font: 900 clamp(64px, 11vw, 176px)/1 var(--sans); letter-spacing: .1em; color: rgba(238,234,226,.93);
  text-shadow: 0 0 1px #fff, 0 0 26px rgba(255,255,255,.14), 4px 4px 0 rgba(0,0,0,.35); }
.stencil .en { margin-top: 16px; font: 800 15px/1 var(--mono); letter-spacing: .55em; color: #F5C400; }
.notice { position: absolute; right: 7vw; bottom: 13vh; width: 300px; background: #F1EEE6; color: #15171A; padding: 24px 22px 20px;
  transform: rotate(2.5deg); box-shadow: 0 24px 50px rgba(0,0,0,.55); font-size: 13px; line-height: 1.75; opacity: 0; }
.notice h4 { margin: 0 0 8px; font: 800 15px/1 var(--sans); letter-spacing: .14em; }
.notice .when { margin-top: 10px; font: 800 28px/1 var(--mono); letter-spacing: -.02em; }
.notice .from { margin-top: 10px; font-size: 11px; color: #5c6168; }
.notice .tape { position: absolute; top: -11px; width: 74px; height: 22px; background: rgba(226,212,168,.78); }
.notice .stamp { position: absolute; right: 18px; bottom: 18px; width: 66px; height: 66px; border: 3px solid #C8102E; border-radius: 50%;
  color: #C8102E; font: 900 28px/60px var(--sans); text-align: center; opacity: 0; }

/* ---------- 放送終了 ---------- */
.tv { position: absolute; inset: 0; background: #000; transform-origin: 50% 50%; }
.tv canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.tv .noise { image-rendering: pixelated; opacity: .12; mix-blend-mode: screen; }
.scan { position: absolute; inset: 0; background: repeating-linear-gradient(180deg, rgba(0,0,0,.38) 0 1px, transparent 1px 3px); }
.crt { position: absolute; left: 0; right: 0; top: 50%; height: 2px; margin-top: -1px; background: #fff; opacity: 0;
  box-shadow: 0 0 24px 8px rgba(200,230,255,.85); transform-origin: 50% 50%; }
.bars { position: absolute; inset: 0; display: flex; flex-direction: column; opacity: 0; }
.bars .row { display: flex; }
.bars .row i { flex: 1; }
.b-card { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); background: rgba(0,0,0,.93); padding: 30px 46px 26px;
  text-align: center; box-shadow: 0 0 0 1px rgba(255,255,255,.14); min-width: min(460px, 90vw); opacity: 0; }
.b-card .t { font: 800 58px/1 var(--sans); letter-spacing: .16em; color: #fff; }
.b-card .s { margin-top: 16px; font-size: 15px; color: #d7dde3; letter-spacing: .04em; }
.b-card .m { margin-top: 18px; font: 600 11px/1 var(--mono); letter-spacing: .32em; color: #8b98a5; }
.b-tag { position: absolute; top: 24px; font: 800 14px/1 var(--mono); letter-spacing: .28em; color: #fff; background: rgba(0,0,0,.65); padding: 10px 12px; opacity: 0; }

/* ---------- 共通の封鎖カード ---------- */
.end { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; opacity: 0;
  background: radial-gradient(ellipse at 50% 125%, rgba(200,14,48,.32), transparent 62%), #050608; }
.end .k { font: 600 11px/1 var(--mono); letter-spacing: .42em; color: #8B98A5; }
.end .title { margin-top: 24px; font: 900 clamp(76px, 12vw, 164px)/.9 var(--sans); letter-spacing: .08em; color: #F2F4F6; }
.end .en { margin-top: 20px; font: 700 13px/1 var(--mono); letter-spacing: .5em; color: #FF2D55; }
.end .grid { margin-top: 44px; display: flex; border-top: 1px solid rgba(255,255,255,.1); border-bottom: 1px solid rgba(255,255,255,.1); }
.end .c { padding: 18px 28px; min-width: 150px; }
.end .c + .c { border-left: 1px solid rgba(255,255,255,.1); }
.end .kk { font: 600 10px/1 var(--mono); letter-spacing: .2em; color: #55616C; }
.end .vv { margin-top: 10px; font: 700 24px/1 var(--sans); color: #E9EEF2; font-variant-numeric: tabular-nums; }
.end .vv small { font-size: 13px; color: #55616C; font-weight: 600; margin-left: 3px; }
.end .go { margin-top: 44px; display: flex; flex-direction: column; align-items: center; gap: 14px; font-size: 12px; color: #8B98A5; letter-spacing: .06em; }
.end .go i { width: 240px; height: 2px; background: rgba(255,255,255,.1); position: relative; overflow: hidden; }
.end .go b { position: absolute; inset: 0; background: #FF2D55; transform-origin: left center; transform: scaleX(0); }
`
  );

  const EASE = {
    out: 'cubic-bezier(.16,.84,.24,1)',
    in: 'cubic-bezier(.55,0,.9,.4)',
    inOut: 'cubic-bezier(.65,0,.35,1)',
  };
  const rnd = (a, b) => a + Math.random() * (b - a);

  function anim(el, frames, opts) {
    return el.animate(frames, { fill: 'forwards', ...opts });
  }

  function place(el, r) {
    el.style.left = `${r.left}px`;
    el.style.top = `${r.top}px`;
    el.style.width = `${r.width}px`;
    el.style.height = `${r.height}px`;
    return el;
  }

  function shake(el, power = 1, duration = 420) {
    const frames = [];
    for (let i = 0; i < 8; i++) {
      const k = power * (1 - i / 8);
      // 少し拡大して揺らし、画面の端から下のページが覗かないようにする。
      frames.push({ transform: `translate(${rnd(-14, 14) * k}px, ${rnd(-10, 10) * k}px) scale(1.04)` });
    }
    frames.push({ transform: 'scale(1.04)' }, { transform: 'none' });
    return el.animate(frames, { duration });
  }

  function activeVideo() {
    const midY = window.innerHeight / 2;
    let best = null;
    let bestD = Infinity;
    for (const v of document.querySelectorAll('video')) {
      const r = v.getBoundingClientRect();
      if (r.width < 40 || r.height < 40 || r.bottom < 0 || r.top > window.innerHeight) continue;
      const d = Math.abs(r.top + r.height / 2 - midY);
      if (d < bestD) {
        bestD = d;
        best = v;
      }
    }
    return best;
  }

  function videoRect() {
    const geo = NS.layout.measure();
    if (geo.video && geo.video.width > 40) {
      const r = geo.video;
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    }
    const v = activeVideo();
    if (v) {
      const r = v.getBoundingClientRect();
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    }
    const height = window.innerHeight * 0.86;
    const width = (height * 9) / 16;
    return { left: (window.innerWidth - width) / 2, top: (window.innerHeight - height) / 2, width, height };
  }

  // 一時停止した動画の今のコマを描き写す。描けない場合は暗いグラデーションで代用する。
  function grabFrame(rect) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const c = document.createElement('canvas');
    c.width = Math.max(2, Math.round(rect.width * dpr));
    c.height = Math.max(2, Math.round(rect.height * dpr));
    const g = c.getContext('2d');
    g.fillStyle = '#000';
    g.fillRect(0, 0, c.width, c.height);
    const v = activeVideo();
    let ok = false;
    if (v && v.videoWidth) {
      try {
        const vr = v.getBoundingClientRect();
        const scale = Math.min(vr.width / v.videoWidth, vr.height / v.videoHeight);
        const dw = v.videoWidth * scale;
        const dh = v.videoHeight * scale;
        const dx = vr.left + (vr.width - dw) / 2 - rect.left;
        const dy = vr.top + (vr.height - dh) / 2 - rect.top;
        g.drawImage(v, dx * dpr, dy * dpr, dw * dpr, dh * dpr);
        ok = true;
      } catch (_) {
        ok = false;
      }
    }
    if (!ok) {
      const grad = g.createLinearGradient(0, 0, c.width, c.height);
      grad.addColorStop(0, '#1b2430');
      grad.addColorStop(1, '#07090c');
      g.fillStyle = grad;
      g.fillRect(0, 0, c.width, c.height);
    }
    return c;
  }

  function copyCanvas(src) {
    const c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    c.getContext('2d').drawImage(src, 0, 0);
    return c;
  }

  function preload(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = img.onerror = () => resolve(img);
      img.src = src;
    });
  }

  // ---------------------------------------------------------------- ピエロ乱入
  async function clown({ stage, rect, frame, snap }) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const [runImg, grabImg, peekImg] = await Promise.all([
      preload(NS.asset('assets/clown-run.svg')),
      preload(NS.asset('assets/clown-grab.svg')),
      preload(NS.asset('assets/clown-peek.svg')),
    ]);

    // 縦の裂け目（ギザギザ）。左右の破片は同じ線で切るのでぴったり合う。
    const tear = [];
    const n = 16;
    for (let i = 0; i <= n; i++) {
      tear.push([50 + (i % 2 ? 1 : -1) * rnd(2, 6) + rnd(-1.5, 1.5), (i / n) * 100]);
    }
    tear[0][1] = -1;
    tear[n][1] = 101;
    const tearCss = tear.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`);
    const tearPx = tear.map(([x, y]) => `${((x / 100) * rect.width).toFixed(1)},${((y / 100) * rect.height).toFixed(1)}`).join(' ');

    function piece(clip) {
      const canvas = copyCanvas(frame);
      canvas.style.clipPath = clip;
      const edge = s('svg', { viewBox: `0 0 ${rect.width} ${rect.height}` }, s('polyline', { points: tearPx }));
      const el = place(h('div', { class: 'piece' }, canvas, edge), rect);
      return { el, edge };
    }

    const dim = h('div', { class: 'layer dim' });
    const spot = h('div', { class: 'spot' });
    const spotSize = rect.height * 1.5;
    place(spot, {
      left: rect.left + rect.width / 2 - spotSize / 2,
      top: rect.top + rect.height / 2 - spotSize / 2,
      width: spotSize,
      height: spotSize,
    });
    const voidEl = place(h('div', { class: 'void' }), rect);
    const L = piece(`polygon(-2% -2%, ${tearCss.join(', ')}, -2% 102%)`);
    const R = piece(`polygon(${tearCss.join(', ')}, 102% 102%, 102% -2%)`);
    const shards = h('div', { class: 'layer' });

    // つかむ手（viewBox 上 26,232）を動画の右端・上寄りに合わせる。
    const H = Math.min(vh * 0.84, 720);
    const k = H / 560;
    const W = 260 * k;
    const anchorX = rect.left + rect.width - 8;
    const anchorY = rect.top + rect.height * 0.36;
    const cl = { left: anchorX - 26 * k, top: anchorY - 232 * k };
    runImg.alt = grabImg.alt = '';
    grabImg.style.opacity = '0';
    const clownEl = place(h('div', { class: 'clown' }, runImg, grabImg), { ...cl, width: W, height: H });
    clownEl.style.transform = `translateX(${vw - cl.left + 60}px)`;

    const pH = Math.min(vh * 0.52, 400);
    const pW = (pH * 260) / 320;
    peekImg.alt = '';
    const peek = place(h('div', { class: 'peek' }, peekImg), { left: vw - pW * 0.8, top: vh * 0.2, width: pW, height: pH });
    peek.style.transform = `translateX(${pW}px)`;
    const say = h('div', { class: 'say' });
    const sayText = 'またあとで';
    const resume = snap.unlockAt ? fmt.dayClock(snap.unlockAt, Date.now()) : '';
    const caption = h('div', { class: 'caption' }, say, h('div', { class: 'sub', text: `SEE YOU AFTER THE RESET  ${resume}` }));
    caption.style.right = `${pW * 0.8 + 28}px`;
    caption.style.top = `${vh * 0.2 + pH * 0.36}px`;

    stage.append(dim, spot, voidEl, L.el, R.el, shards, clownEl, peek, caption);

    sfx.recordStop(0);
    sfx.organ(0.25, 2.4);
    anim(dim, [{ opacity: 0 }, { opacity: 0.86 }], { duration: 600, easing: 'ease-out' });
    anim(spot, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.2, offset: 0.3 }, { opacity: 1, offset: 0.45 }, { opacity: 0.5, offset: 0.55 }, { opacity: 1 }], {
      duration: 900,
      delay: 250,
    });
    await sleep(550);

    // 走って入ってくる
    sfx.steps(0, 6, 0.16);
    const bob = runImg.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-12px)' }, { transform: 'translateY(0)' }], {
      duration: 300,
      iterations: Infinity,
    });
    await anim(clownEl, [{ transform: `translateX(${vw - cl.left + 60}px)` }, { transform: 'translateX(0)' }], {
      duration: 980,
      easing: EASE.out,
    }).finished;
    bob.cancel();
    runImg.style.opacity = '0';
    grabImg.style.opacity = '1';

    // つかんで引っぱる
    sfx.creak(0.05, 0.75);
    const jitter = (amp) => {
      const f = [];
      for (let i = 0; i < 9; i++) f.push({ transform: `translate(${rnd(-amp, amp)}px, ${rnd(-amp, amp) * 0.6}px) rotate(${rnd(-0.6, 0.6)}deg)` });
      f.push({ transform: 'none' });
      return f;
    };
    R.el.animate(jitter(4), { duration: 700 });
    L.el.animate(jitter(1.5), { duration: 700 });
    clownEl.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(10px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(14px)' }, { transform: 'translateX(0)' }],
      { duration: 700, easing: 'ease-in-out' }
    );
    await sleep(720);

    // 破る
    sfx.rip(0, 0.55);
    shake(stage, 0.6, 360);
    R.edge.style.opacity = '1';
    L.edge.style.opacity = '1';
    const rOpen = 'translate(34px, -8px) rotate(4deg)';
    const lOpen = 'translate(-8px, 6px) rotate(-3deg)';
    anim(R.el, [{ transform: 'none' }, { transform: rOpen }], { duration: 220, easing: EASE.out });
    anim(L.el, [{ transform: 'none' }, { transform: lOpen }], { duration: 220, easing: EASE.out });
    anim(clownEl, [{ transform: 'translateX(0)' }, { transform: 'translateX(34px)' }], { duration: 220, easing: EASE.out });
    for (let i = 0; i < 22; i++) {
      const [tx, ty] = tear[1 + Math.floor(Math.random() * (n - 1))];
      const shard = h('i', { class: 'shard' });
      shard.style.left = `${rect.left + (tx / 100) * rect.width}px`;
      shard.style.top = `${rect.top + (ty / 100) * rect.height}px`;
      shard.style.clipPath = `polygon(${rnd(0, 40)}% 0%, 100% ${rnd(10, 60)}%, ${rnd(30, 90)}% 100%, 0% ${rnd(30, 80)}%)`;
      shard.style.background = Math.random() < 0.6 ? '#E9E4DA' : '#9C978E';
      shard.style.transform = `scale(${rnd(0.4, 1.2)})`;
      shards.appendChild(shard);
      anim(
        shard,
        [
          { transform: `translate(0,0) rotate(0deg) scale(${rnd(0.4, 1.2)})`, opacity: 1 },
          { transform: `translate(${rnd(-240, 240)}px, ${rnd(-180, 300)}px) rotate(${rnd(-540, 540)}deg) scale(.3)`, opacity: 0 },
        ],
        { duration: rnd(800, 1400), easing: EASE.out }
      );
    }
    await sleep(320);

    // 右半分を持ち去り、左半分は落ちる
    const away = vw - cl.left + W + 120;
    sfx.steps(0.05, 5, 0.14);
    anim(clownEl, [{ transform: 'translateX(34px)' }, { transform: `translateX(${away}px)` }], { duration: 860, easing: EASE.in });
    anim(R.el, [{ transform: rOpen }, { transform: `translate(${away + 34}px, -40px) rotate(16deg)` }], { duration: 860, easing: EASE.in });
    anim(L.el, [{ transform: lOpen }, { transform: `translate(-70px, ${vh + 60}px) rotate(-34deg)` }], {
      duration: 1150,
      easing: 'cubic-bezier(.5,0,.85,.45)',
    });
    anim(spot, [{ opacity: 1 }, { opacity: 0.35 }], { duration: 900 });
    await sleep(1150);

    // 端から顔を出して手を振る
    sfx.musicBox(0.1);
    anim(peek, [{ transform: `translateX(${pW}px)` }, { transform: 'translateX(0)' }], { duration: 620, easing: EASE.out });
    await sleep(450);
    for (const ch of sayText) {
      say.textContent += ch;
      sfx.click(0);
      await sleep(95);
    }
    anim(caption.querySelector('.sub'), [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 400 });
    await sleep(1400);

    anim(peek, [{ transform: 'translateX(0)' }, { transform: `translateX(${pW}px)` }], { duration: 420, easing: EASE.in });
    anim(caption, [{ opacity: 1 }, { opacity: 0 }], { duration: 380 });
    await sleep(520);
  }

  // ---------------------------------------------------------------- 工場閉鎖
  function chainSvg(id) {
    return s(
      'svg',
      { class: 'chain', viewBox: '0 0 1000 44', preserveAspectRatio: 'none' },
      s(
        'defs',
        null,
        s(
          'linearGradient',
          { id: `${id}-g`, x1: '0', y1: '0', x2: '0', y2: '1' },
          s('stop', { offset: '0', 'stop-color': '#c9d0d7' }),
          s('stop', { offset: '.5', 'stop-color': '#7d868f' }),
          s('stop', { offset: '1', 'stop-color': '#3b4148' })
        ),
        s(
          'pattern',
          { id, width: '52', height: '44', patternUnits: 'userSpaceOnUse' },
          s('rect', { x: '3', y: '9', width: '34', height: '26', rx: '13', fill: 'none', stroke: `url(#${id}-g)`, 'stroke-width': '7' }),
          s('rect', { x: '30', y: '18', width: '24', height: '8', rx: '4', fill: '#5d656e', stroke: '#2a2f35', 'stroke-width': '1.5' })
        )
      ),
      s('rect', { width: '1000', height: '44', fill: `url(#${id})` })
    );
  }

  function padlockSvg() {
    return s(
      'svg',
      { class: 'lock', viewBox: '0 0 124 156' },
      s(
        'defs',
        null,
        s(
          'linearGradient',
          { id: 'lockbody', x1: '0', y1: '0', x2: '1', y2: '1' },
          s('stop', { offset: '0', 'stop-color': '#3a4048' }),
          s('stop', { offset: '.5', 'stop-color': '#1b1f24' }),
          s('stop', { offset: '1', 'stop-color': '#0c0e10' })
        )
      ),
      s('path', { d: 'M30 70 V44 a32 32 0 0 1 64 0 V70', fill: 'none', stroke: '#b8c0c8', 'stroke-width': '14', 'stroke-linecap': 'round' }),
      s('rect', { x: '8', y: '64', width: '108', height: '88', rx: '14', fill: 'url(#lockbody)', stroke: '#565e67', 'stroke-width': '2' }),
      s('rect', { x: '8', y: '64', width: '108', height: '12', rx: '6', fill: '#F5C400' }),
      s('circle', { cx: '62', cy: '104', r: '9', fill: '#050607' }),
      s('rect', { x: '58', y: '108', width: '8', height: '22', rx: '3', fill: '#050607' })
    );
  }

  async function factory({ stage, rect, frame, snap }) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const b = snap.binding;

    const dim = h('div', { class: 'layer dim' });
    const redwash = h('div', { class: 'layer redwash' });
    const beacon1 = h('div', { class: 'beacon' });
    beacon1.style.left = '0px';
    beacon1.style.top = '0px';
    const beacon2 = h('div', { class: 'beacon b2' });
    beacon2.style.left = `${vw}px`;
    beacon2.style.top = '0px';
    const bandTop = h('div', { class: 'band' }, h('span', { text: 'LINE STOP — 生産停止 — LINE STOP' }));
    bandTop.style.top = '6vh';
    const bandBot = h('div', { class: 'band' }, h('span', { text: `QUOTA ${b.used} / ${b.limit} — 枠を使い切りました` }));
    bandBot.style.bottom = '6vh';
    bandBot.style.transform = 'rotate(1.2deg)';
    bandTop.style.transform = 'rotate(-1.2deg)';
    const voidEl = place(h('div', { class: 'void' }), rect);
    const canvas = copyCanvas(frame);
    const sheet = place(h('div', { class: 'piece' }, canvas), rect);
    sheet.style.transformOrigin = '50% 100%';

    const pressW = rect.width + 90;
    const pressH = rect.top + rect.height + 30;
    const press = place(
      h(
        'div',
        { class: 'press' },
        h('div', { class: 'body' }),
        h('div', { class: 'ribs' }),
        h('div', { class: 'edge' }),
        h('div', { class: 'tag', text: 'HYDRAULIC PRESS · 50T' })
      ),
      { left: rect.left - 45, top: 0, width: pressW, height: pressH }
    );
    const offTop = `translateY(${-(pressH + 40)}px)`;
    const hover = `translateY(${-(rect.height + 40)}px)`;
    // 押し切った位置：プレスの下端が動画の下から 6% の高さに来る。
    const slam = `translateY(${-(rect.height * 0.06 + 30)}px)`;
    press.style.transform = offTop;
    const dustLayer = h('div', { class: 'layer' });

    const shutter = h('div', { class: 'shutter' }, h('div', { class: 'rail' }));
    const chain1 = chainSvg('chainA');
    const chain2 = chainSvg('chainB');
    chain1.style.transform = 'rotate(-7deg) translateX(-120vw)';
    chain2.style.transform = 'rotate(6deg) translateX(120vw)';
    const lock = padlockSvg();
    lock.style.opacity = '0';
    const stencil = h(
      'div',
      { class: 'stencil' },
      h('div', { class: 'jp', text: '工場閉鎖' }),
      h('div', { class: 'en', text: 'PLANT CLOSED' })
    );
    const unlock = snap.unlockAt ? fmt.dayClock(snap.unlockAt, Date.now()) : '--:--';
    const notice = h(
      'div',
      { class: 'notice' },
      h('i', { class: 'tape', style: { left: '22px', transform: 'rotate(-6deg)' } }),
      h('i', { class: 'tape', style: { right: '22px', transform: 'rotate(5deg)' } }),
      h('h4', { text: 'お知らせ' }),
      h('div', { text: `${b.name}の生産枠（${b.limit}本）を使い切ったため全ライン停止` }),
      h('div', { class: 'when', text: `再稼働 ${unlock}` }),
      h('div', { class: 'from', text: 'ShortsABS 生産管理部' }),
      h('div', { class: 'stamp', text: '停止' })
    );

    stage.append(dim, voidEl, sheet, dustLayer, press, beacon1, beacon2, redwash, bandTop, bandBot, shutter, chain1, chain2, lock, stencil, notice);

    // 警報
    sfx.siren(0, 2.7);
    anim(dim, [{ opacity: 0 }, { opacity: 0.62 }], { duration: 500 });
    anim(beacon1, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    anim(beacon2, [{ opacity: 0 }, { opacity: 0.8 }], { duration: 300 });
    redwash.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0.2 }], { duration: 500, iterations: 6, easing: 'ease-in-out' });
    anim(bandTop, [{ transform: 'translateX(-110%) rotate(-1.2deg)' }, { transform: 'translateX(0) rotate(-1.2deg)' }], { duration: 420, delay: 150, easing: EASE.out });
    anim(bandBot, [{ transform: 'translateX(110%) rotate(1.2deg)' }, { transform: 'translateX(0) rotate(1.2deg)' }], { duration: 420, delay: 260, easing: EASE.out });
    await sleep(650);

    // プレスが降りてきて、動画を押しつぶす
    sfx.creak(0, 0.8);
    await anim(press, [{ transform: offTop }, { transform: hover }], { duration: 700, easing: EASE.out }).finished;
    await sleep(160);
    sfx.thud(0.12, 1.3);
    anim(press, [{ transform: hover }, { transform: slam }], { duration: 150, easing: 'cubic-bezier(.7,0,1,.5)' });
    await sleep(140);
    anim(sheet, [{ transform: 'none', filter: 'none' }, { transform: 'scale(1.14, .06)', filter: 'brightness(.6)' }], { duration: 110, easing: 'ease-in' });
    shake(stage, 1.3, 520);
    for (let i = 0; i < 16; i++) {
      const d = h('i', { class: 'dust' });
      const size = rnd(40, 120);
      d.style.width = d.style.height = `${size}px`;
      d.style.left = `${rect.left + rect.width / 2 - size / 2 + rnd(-rect.width / 2, rect.width / 2)}px`;
      d.style.top = `${rect.top + rect.height - size / 2}px`;
      dustLayer.appendChild(d);
      anim(
        d,
        [
          { transform: 'translate(0,0) scale(.4)', opacity: 0.9 },
          { transform: `translate(${rnd(-260, 260)}px, ${rnd(-120, 10)}px) scale(${rnd(1.2, 2.4)})`, opacity: 0 },
        ],
        { duration: rnd(900, 1500), easing: EASE.out }
      );
    }
    await sleep(700);
    anim(press, [{ transform: slam }, { transform: `translateY(${-(rect.height * 0.55)}px)` }], { duration: 500, easing: EASE.inOut });
    await sleep(500);

    // シャッターが降りる
    sfx.rattle(0, 0.95);
    await anim(
      shutter,
      [
        { transform: 'translateY(-102%)' },
        { transform: 'translateY(0)', offset: 0.86 },
        { transform: 'translateY(-1.8%)', offset: 0.93 },
        { transform: 'translateY(0)' },
      ],
      { duration: 1050, easing: 'cubic-bezier(.45,.05,.8,.9)' }
    ).finished;
    sfx.thud(0, 1.5);
    shake(stage, 1.1, 460);
    await sleep(380);

    // 鎖と南京錠
    sfx.rattle(0, 0.4);
    anim(chain1, [{ transform: 'rotate(-7deg) translateX(-120vw)' }, { transform: 'rotate(-7deg) translateX(0)' }], { duration: 420, easing: EASE.out });
    anim(chain2, [{ transform: 'rotate(6deg) translateX(120vw)' }, { transform: 'rotate(6deg) translateX(0)' }], { duration: 420, delay: 90, easing: EASE.out });
    await sleep(520);
    anim(
      lock,
      [
        { transform: 'translateY(-70vh) rotate(-8deg)', opacity: 1 },
        { transform: 'translateY(0) rotate(3deg)', opacity: 1, offset: 0.7 },
        { transform: 'translateY(-14px) rotate(-2deg)', opacity: 1, offset: 0.85 },
        { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
      ],
      { duration: 520, easing: 'ease-in' }
    );
    await sleep(360);
    sfx.click(0);
    sfx.thud(0, 0.4);
    await sleep(320);

    // スプレーの文字と貼り紙
    sfx.thud(0, 0.7);
    anim(stencil, [{ opacity: 0, transform: 'rotate(-2deg) scale(1.35)' }, { opacity: 1, transform: 'rotate(-2deg) scale(1)' }], { duration: 200, easing: 'ease-in' });
    shake(stage, 0.5, 300);
    await sleep(420);
    sfx.rip(0, 0.18);
    anim(notice, [{ opacity: 0, transform: 'translateY(30px) rotate(6deg)' }, { opacity: 1, transform: 'translateY(0) rotate(2.5deg)' }], { duration: 380, easing: EASE.out });
    await sleep(520);
    sfx.thud(0, 0.55);
    anim(notice.querySelector('.stamp'), [{ opacity: 0, transform: 'scale(1.8) rotate(-30deg)' }, { opacity: 0.92, transform: 'scale(1) rotate(-12deg)' }], {
      duration: 180,
      easing: 'ease-in',
    });
    await sleep(1500);
  }

  // ---------------------------------------------------------------- 放送終了
  function tinted(src, color) {
    const c = copyCanvas(src);
    const g = c.getContext('2d');
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    return c;
  }

  function colorBars() {
    const row = (colors, height) =>
      h(
        'div',
        { class: 'row', style: { height } },
        colors.map((c) => h('i', { style: { background: c } }))
      );
    return h(
      'div',
      { class: 'bars' },
      row(['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'], '67%'),
      row(['#0000c0', '#131313', '#c000c0', '#131313', '#00c0c0', '#131313', '#c0c0c0'], '8%'),
      row(['#00214c', '#ffffff', '#32006a', '#131313', '#090909', '#131313', '#1d1d1d', '#131313'], '25%')
    );
  }

  async function broadcast({ stage, rect, frame, snap }) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    stage.appendChild(h('div', { class: 'layer', style: { background: '#000' } }));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.round(vw * dpr);
    const H = Math.round(vh * dpr);

    const main = h('canvas');
    main.width = W;
    main.height = H;
    const g = main.getContext('2d');
    const noise = h('canvas', { class: 'noise' });
    noise.width = 192;
    noise.height = 108;
    const ng = noise.getContext('2d');
    const noiseImg = ng.createImageData(192, 108);
    const tv = h('div', { class: 'tv' }, main, noise, h('div', { class: 'scan' }));
    const crt = h('div', { class: 'crt' });
    const bars = colorBars();
    const unlock = snap.unlockAt ? fmt.dayClock(snap.unlockAt, Date.now()) : '--:--';
    const card = h(
      'div',
      { class: 'b-card' },
      h('div', { class: 't', text: '放送終了' }),
      h('div', { class: 's', text: 'この枠の配信は終了' }),
      h('div', { class: 'm', text: `TRANSMISSION ENDED · NEXT ON AIR ${unlock}` })
    );
    const tagL = h('div', { class: 'b-tag', text: 'SABS-TV', style: { left: '28px' } });
    const clockEl = h('div', { class: 'b-tag', style: { right: '28px' } });
    stage.append(tv, crt, bars, card, tagL, clockEl);

    const red = tinted(frame, '#ff0000');
    const cyan = tinted(frame, '#00ffff');
    const rx = rect.left * dpr;
    const ry = rect.top * dpr;
    const rw = rect.width * dpr;
    const rh = rect.height * dpr;
    g.drawImage(frame, rx, ry, rw, rh);

    function drawNoise(level) {
      const d = noiseImg.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = Math.random() * 255;
        d[i] = d[i + 1] = d[i + 2] = v;
        d[i + 3] = 255;
      }
      ng.putImageData(noiseImg, 0, 0);
      noise.style.opacity = String(level);
    }

    // 1) グリッチ
    sfx.static(0, 1.75, 0.16);
    sfx.bleeps(0.1, 1.5);
    const glitchMs = 1700;
    const t0 = performance.now();
    await new Promise((resolve) => {
      function loop(now) {
        const t = Math.min(1, (now - t0) / glitchMs);
        g.globalCompositeOperation = 'source-over';
        g.fillStyle = '#000';
        g.fillRect(0, 0, W, H);
        const off = (2 + t * 16) * dpr * (Math.random() > 0.75 ? 2.2 : 1);
        const roll = Math.random() < 0.05 + t * 0.15 ? rnd(-0.25, 0.25) * H : 0;
        g.globalCompositeOperation = 'lighter';
        g.drawImage(cyan, rx - off, ry + roll, rw, rh);
        g.drawImage(red, rx + off, ry + roll, rw, rh);
        g.globalCompositeOperation = 'source-over';
        const slices = Math.floor(2 + t * 12);
        for (let i = 0; i < slices; i++) {
          const y = Math.random() * H;
          const sh = (4 + Math.random() * 44) * dpr;
          const dx = (Math.random() - 0.5) * (40 + t * 260) * dpr;
          g.drawImage(main, 0, y, W, sh, dx, y, W, sh);
        }
        if (Math.random() < 0.35) {
          g.fillStyle = `rgba(255,255,255,${0.04 + Math.random() * 0.16})`;
          g.fillRect(0, Math.random() * H, W, (1 + Math.random() * 3) * dpr);
        }
        drawNoise(0.08 + t * 0.55);
        if (t < 1) requestAnimationFrame(loop);
        else resolve();
      }
      requestAnimationFrame(loop);
    });

    // 2) ブラウン管が消える
    sfx.zap(0);
    anim(
      tv,
      [
        { transform: 'scale(1, 1)', filter: 'brightness(1)' },
        { transform: 'scale(1, .004)', filter: 'brightness(5)', offset: 0.55 },
        { transform: 'scale(.002, .004)', filter: 'brightness(6)', offset: 0.85 },
        { transform: 'scale(0, 0)', filter: 'brightness(6)' },
      ],
      { duration: 560, easing: 'ease-in' }
    );
    anim(
      crt,
      [
        { opacity: 0, transform: 'scale(1, 1)' },
        { opacity: 1, transform: 'scale(1, 1)', offset: 0.5 },
        { opacity: 1, transform: 'scale(.004, 2)', offset: 0.85 },
        { opacity: 0, transform: 'scale(0, 0)' },
      ],
      { duration: 700, easing: 'ease-in' }
    );
    await sleep(1000);

    // 3) カラーバーと試験信号
    const tick = () => {
      const d = new Date();
      clockEl.textContent = `${fmt.pad2(d.getHours())}:${fmt.pad2(d.getMinutes())}:${fmt.pad2(d.getSeconds())}`;
    };
    tick();
    const clockTimer = setInterval(tick, 250);
    sfx.tone(0, 1000, 2.7, 0.06);
    anim(bars, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.35, offset: 0.35 }, { opacity: 1 }], { duration: 320 });
    anim(tagL, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 200 });
    anim(clockEl, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 200 });
    await sleep(380);
    anim(card, [{ opacity: 0, transform: 'translate(-50%, -46%)' }, { opacity: 1, transform: 'translate(-50%, -50%)' }], { duration: 420, easing: EASE.out });
    await sleep(2400);
    clearInterval(clockTimer);
    for (const el of [bars, card, tagL, clockEl]) el.style.opacity = '0';
    for (const el of [bars, card, tagL, clockEl]) el.getAnimations().forEach((a) => a.cancel());
    await sleep(200);
  }

  // ---------------------------------------------------------------- 共通の封鎖カード
  async function endCard(stage, getSnap) {
    const snap = getSnap();
    const w5 = snap.windows[0];
    const w24 = snap.windows[1];
    const unlockVal = h('div', { class: 'vv' });
    const card = h(
      'div',
      { class: 'end' },
      h('div', { class: 'k', text: 'SHORTSABS — SESSION SEALED' }),
      h('div', { class: 'title', text: '封鎖' }),
      h('div', { class: 'en', text: snap.unlockAt ? `SEALED UNTIL ${fmt.dayClock(snap.unlockAt, snap.now).replace('明日', 'TOMORROW')}` : 'SEALED' }),
      h(
        'div',
        { class: 'grid' },
        h('div', { class: 'c' }, h('div', { class: 'kk', text: '5H WINDOW' }), h('div', { class: 'vv' }, String(w5.used), h('small', { text: `/ ${w5.limit}` }))),
        h('div', { class: 'c' }, h('div', { class: 'kk', text: '24H WINDOW' }), h('div', { class: 'vv' }, String(w24.used), h('small', { text: `/ ${w24.limit}` }))),
        h('div', { class: 'c' }, h('div', { class: 'kk', text: '再開まで' }), unlockVal)
      ),
      h('div', { class: 'go' }, h('span', { text: 'YouTube トップへ戻ります' }), h('i', null, h('b')))
    );
    const update = () => {
      const now = Date.now();
      unlockVal.textContent = snap.unlockAt ? fmt.duration(snap.unlockAt - now) : '—';
    };
    update();
    const timer = setInterval(update, 250);
    stage.appendChild(card);
    anim(card, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' });
    anim(card.querySelector('.title'), [{ letterSpacing: '.4em', opacity: 0, filter: 'blur(10px)' }, { letterSpacing: '.08em', opacity: 1, filter: 'blur(0)' }], {
      duration: 900,
      easing: EASE.out,
    });
    anim(card.querySelector('.go b'), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 3000, delay: 300, easing: 'linear' });
    sfx.thud(0.05, 0.5);
    await sleep(3400);
    clearInterval(timer);
  }

  const EFFECTS = { clown, factory, broadcast };

  async function play(effectId, getSnap) {
    sfx.unlock();
    const shadow = mountRoot();
    const rect = videoRect();
    const frame = grabFrame(rect);
    const stage = h('div', { class: `fx fx-${effectId}` });
    shadow.appendChild(stage);
    const run = EFFECTS[effectId] || EFFECTS.factory;
    try {
      await run({ stage, rect, frame, snap: getSnap() });
    } catch (err) {
      console.warn('[ShortsABS] effect failed', err);
    }
    await endCard(stage, getSnap);
    sfx.stopAll();
    return stage;
  }

  NS.effects = { play, list: Object.keys(EFFECTS) };
})(globalThis);
