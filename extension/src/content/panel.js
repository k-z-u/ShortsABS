// ShortsABS — Shorts の右側に出すステータスパネルと、残りに応じて赤くなる背景。
(function (root) {
  const NS = (root.ShortsABS = root.ShortsABS || {});
  const { h, s, addStyle, mountRoot, fmt } = NS.ui;

  addStyle(
    'panel',
    `
:host { all: initial; }
*, *::before, *::after { box-sizing: border-box; }
.sabs {
  --sans: "SF Pro Display", -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif;
  --mono: "SF Mono", ui-monospace, "JetBrains Mono", "Menlo", "Consolas", monospace;
  --ink: #E9EEF2;
  --muted: #8B98A5;
  --dim: #55616C;
  --line: rgba(255,255,255,.07);
  --acc: #5BC8F5;
  --acc-rgb: 91,200,245;
  font-family: var(--sans);
  -webkit-font-smoothing: antialiased;
}
.sabs[data-level="swell"]  { --acc: #F5B841; --acc-rgb: 245,184,65; }
.sabs[data-level="rough"]  { --acc: #FF6A3D; --acc-rgb: 255,106,61; }
.sabs[data-level="sealed"] { --acc: #FF2D55; --acc-rgb: 255,45,85; }

/* ---------- 背景の赤み ---------- */
.tint { position: fixed; inset: 0; pointer-events: none; opacity: 0; transition: opacity .9s ease; }
.tint.on { opacity: 1; }
.hole, .glow { position: fixed; border-radius: 14px; transition: left .3s, top .3s, width .3s, height .3s, box-shadow 1.4s ease; }
.glow { opacity: 0; }
.sabs[data-level="rough"] .glow, .sabs[data-level="sealed"] .glow { animation: beat 2.4s ease-in-out infinite; }
.sabs[data-level="sealed"] .glow { animation-duration: 1.3s; }
@keyframes beat { 0%, 100% { opacity: .25; } 50% { opacity: 1; } }

/* ---------- パネル ---------- */
.panel {
  position: fixed; top: 50%; right: 24px; width: 320px;
  color: var(--ink);
  background: linear-gradient(180deg, rgba(17,21,27,.93) 0%, rgba(8,10,14,.95) 100%);
  border-radius: 20px;
  box-shadow: 0 40px 90px -30px rgba(0,0,0,.75), 0 0 0 1px rgba(255,255,255,.07), inset 0 1px 0 rgba(255,255,255,.06);
  backdrop-filter: blur(20px) saturate(150%);
  -webkit-backdrop-filter: blur(20px) saturate(150%);
  padding: 18px 18px 14px;
  opacity: 0;
  transform: translate(14px, -50%);
  transition: opacity .5s ease, transform .6s cubic-bezier(.2,.8,.2,1), left .35s ease, width .3s ease;
  overflow: hidden;
  pointer-events: none;
  user-select: none;
}
.panel.show { opacity: 1; transform: translate(0, -50%); }
.panel::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none;
  background: linear-gradient(180deg, rgba(var(--acc-rgb), .6), rgba(var(--acc-rgb), 0) 38%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude;
  transition: background .8s;
}
.panel::after {
  content: ""; position: absolute; left: -20%; right: -20%; top: -120px; height: 220px; pointer-events: none;
  background: radial-gradient(closest-side, rgba(var(--acc-rgb), .16), transparent);
  transition: background .8s;
}

.head { display: flex; align-items: center; justify-content: space-between; position: relative; z-index: 1; }
.brand { display: flex; align-items: center; gap: 8px; font-size: 13px; letter-spacing: .02em; color: var(--ink); }
.brand svg { width: 22px; height: 22px; display: block; }
.brand b { font-weight: 800; letter-spacing: .04em; }
.brand span { font-weight: 500; opacity: .8; }
.chip {
  display: inline-flex; align-items: center; gap: 7px; height: 24px; padding: 0 10px 0 9px; border-radius: 999px;
  background: rgba(var(--acc-rgb), .1); box-shadow: inset 0 0 0 1px rgba(var(--acc-rgb), .28);
  font: 600 10.5px/1 var(--mono); letter-spacing: .14em; color: var(--acc); transition: color .8s, background .8s, box-shadow .8s;
}
.chip i { width: 6px; height: 6px; border-radius: 50%; background: var(--acc); box-shadow: 0 0 10px var(--acc); animation: live 2s ease-in-out infinite; }
.chip em { font: 600 11px/1 var(--sans); letter-spacing: .04em; font-style: normal; color: var(--ink); opacity: .82; }
@keyframes live { 50% { opacity: .35; } }

.wave { display: block; width: 100%; height: 22px; margin: 10px 0 2px; overflow: visible; position: relative; z-index: 1; }
.wave path { fill: none; stroke: var(--acc); stroke-width: 1.4; stroke-linecap: round; transition: stroke .8s; }
.wave .w2 { stroke-opacity: .28; }
.wave g { animation: drift 3.6s linear infinite; }
.wave g.slow { animation-duration: 6s; }
@keyframes drift { to { transform: translateX(-80px); } }

.hero { position: relative; z-index: 1; padding: 8px 0 12px; }
.eyebrow { font: 600 10px/1 var(--mono); letter-spacing: .18em; color: var(--muted); text-transform: uppercase; display: flex; justify-content: space-between; }
.eyebrow b { color: var(--ink); font-weight: 600; }
.num { display: flex; align-items: baseline; gap: 6px; margin-top: 10px; height: 78px; overflow: hidden; }
.big {
  font-size: 80px; line-height: 78px; font-weight: 800; letter-spacing: -.045em; font-variant-numeric: tabular-nums;
  color: var(--ink); display: inline-block;
}
.big.tick { animation: tick .55s cubic-bezier(.2,.9,.25,1); }
@keyframes tick { 0% { transform: translateY(70%); opacity: 0; filter: blur(6px); } 100% { transform: none; opacity: 1; filter: none; } }
.of { font: 600 20px/1 var(--sans); color: var(--dim); letter-spacing: -.01em; }
.of small { font-size: 13px; color: var(--muted); margin-left: 4px; font-weight: 600; }
.sub { margin-top: 8px; font-size: 12.5px; line-height: 1.5; color: var(--muted); min-height: 19px; }
.sub b { color: var(--ink); font-weight: 600; }
.sabs[data-level="sealed"] .sub b, .sabs[data-level="rough"] .sub b { color: var(--acc); }

.cells { display: grid; grid-template-columns: repeat(25, 1fr); gap: 3px; position: relative; z-index: 1; }
.cell { height: var(--cell-h, 14px); border-radius: 2px; background: rgba(255,255,255,.06); transition: background .5s, box-shadow .5s; }
.cell.left { background: linear-gradient(180deg, rgba(var(--acc-rgb), .95), rgba(var(--acc-rgb), .6)); box-shadow: 0 0 8px rgba(var(--acc-rgb), .25); }
.cell.next { animation: nextcell 1.6s ease-in-out infinite; }
.cell.burn { animation: burn .9s ease-out; }
@keyframes nextcell { 50% { opacity: .35; } }
@keyframes burn { 0% { background: #fff; box-shadow: 0 0 18px #fff; } 100% { background: rgba(255,255,255,.06); box-shadow: none; } }

.wins { margin-top: 16px; display: grid; gap: 12px; position: relative; z-index: 1; }
.win-top { display: flex; align-items: baseline; gap: 10px; font-variant-numeric: tabular-nums; }
.win-k { font: 700 10.5px/1 var(--mono); letter-spacing: .12em; color: var(--ink); width: 30px; }
.win-used { font: 600 13px/1 var(--sans); color: var(--ink); }
.win-used span { color: var(--dim); font-weight: 500; }
.win-cd { margin-left: auto; font: 500 11.5px/1 var(--mono); color: var(--muted); }
.win-cd b { color: var(--ink); font-weight: 600; }
.bar { position: relative; height: 4px; margin-top: 8px; border-radius: 4px; background: rgba(255,255,255,.07); overflow: hidden; }
.bar i { position: absolute; inset: 0 auto 0 0; border-radius: 4px; background: var(--acc); transition: width .8s cubic-bezier(.2,.8,.2,1), background .8s; }
.win.idle .win-used, .win.idle .win-cd { color: var(--dim); }

.pace { margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--line); display: grid; grid-template-columns: 1fr 1fr; gap: 10px; position: relative; z-index: 1; }
.kv-k { font: 600 9.5px/1 var(--mono); letter-spacing: .16em; color: var(--dim); }
.kv-v { margin-top: 6px; font: 650 15px/1.15 var(--sans); color: var(--ink); font-variant-numeric: tabular-nums; }
.kv-v small { font-size: 11px; color: var(--muted); font-weight: 500; margin-left: 3px; }
.kv-v.warn { color: var(--acc); }

.now { margin-top: 14px; padding: 10px 12px; border-radius: 12px; background: rgba(255,255,255,.035); display: flex; align-items: center; gap: 10px; font-size: 12px; color: var(--muted); position: relative; z-index: 1; min-height: 38px; }
.now b { color: var(--ink); font-weight: 600; }
.ring { width: 18px; height: 18px; flex: none; }
.ring circle { fill: none; stroke-width: 2.2; }
.ring .bg { stroke: rgba(255,255,255,.1); }
.ring .fg { stroke: var(--acc); stroke-linecap: round; stroke-dasharray: 44; stroke-dashoffset: 44; transform: rotate(-90deg); transform-origin: 50% 50%; }
.now[data-kind="counting"] .fg { animation: fillring var(--dwell, 1000ms) linear forwards; }
.now[data-kind="counted"] .fg, .now[data-kind="repeat"] .fg, .now[data-kind="sealed"] .fg { stroke-dashoffset: 0; }
.now[data-kind="repeat"] .fg { stroke: var(--dim); }
@keyframes fillring { to { stroke-dashoffset: 0; } }
.now[data-kind="counted"] { animation: flash .9s ease-out; }
@keyframes flash { 0% { background: rgba(var(--acc-rgb), .22); } 100% { background: rgba(255,255,255,.035); } }

/* ---------- 狭い画面用の縦長表示 ---------- */
.compact { display: none; }
.panel[data-mode="compact"] { width: 74px; padding: 14px 10px 12px; border-radius: 18px; }
.panel[data-mode="compact"] .full { display: none; }
.panel[data-mode="compact"] .compact { display: flex; flex-direction: column; align-items: center; gap: 10px; position: relative; z-index: 1; }
.c-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--acc); box-shadow: 0 0 10px var(--acc); animation: live 2s ease-in-out infinite; }
.c-num { font: 800 30px/1 var(--sans); letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
.c-of { font: 600 10px/1 var(--mono); color: var(--dim); letter-spacing: .08em; margin-top: -6px; }
.c-cells { display: grid; grid-template-columns: repeat(2, 1fr); gap: 2px; width: 26px; }
.c-cells .cell { height: 4px; border-radius: 1px; }
.c-cd { font: 600 9.5px/1.3 var(--mono); color: var(--muted); text-align: center; letter-spacing: .02em; }
`
  );

  const ACCENT_WAVE = { calm: 1.2, swell: 4, rough: 8, sealed: 10 };

  function wavePath(amp, chop, width = 480, period = 80) {
    let d = `M0 11`;
    for (let x = 0; x <= width; x += 4) {
      const y = 11 + Math.sin((x / period) * Math.PI * 2) * amp + Math.sin((x / (period / 3.1)) * Math.PI * 2) * amp * chop;
      d += ` L${x} ${y.toFixed(2)}`;
    }
    return d;
  }

  function brandMark() {
    return s(
      'svg',
      { viewBox: '0 0 24 24', 'aria-hidden': 'true' },
      s('rect', { x: '0.5', y: '0.5', width: '23', height: '23', rx: '6.5', fill: '#0B0F14', stroke: 'rgba(255,255,255,.14)' }),
      s('path', {
        d: 'M4 14.5c2.2 0 2.6-5 5.2-5 2.4 0 2.2 4.2 4.6 4.2 1.9 0 2.4-2.6 3.9-2.6 1 0 1.7.6 2.3 1.4',
        fill: 'none',
        stroke: '#E9EEF2',
        'stroke-width': '1.8',
        'stroke-linecap': 'round',
      }),
      s('rect', { x: '6', y: '17.2', width: '12', height: '2', rx: '1', fill: 'var(--acc)' })
    );
  }

  function makeCells(container, n) {
    container.textContent = '';
    const list = [];
    for (let i = 0; i < n; i++) {
      const c = h('i', { class: 'cell' });
      list.push(c);
      container.appendChild(c);
    }
    return list;
  }

  function create() {
    const shadow = mountRoot();

    const hole = h('div', { class: 'hole' });
    const glow = h('div', { class: 'glow' });
    const tint = h('div', { class: 'tint' }, hole, glow);

    const wave1 = s('path', { class: 'w1' });
    const wave2 = s('path', { class: 'w2' });
    const waveSvg = s(
      'svg',
      { class: 'wave', viewBox: '0 0 400 22', preserveAspectRatio: 'none' },
      s('g', { class: 'slow' }, wave2),
      s('g', null, wave1)
    );

    const chipEn = h('span');
    const chipJa = h('em');
    const eyebrowL = h('span');
    const eyebrowR = h('b');
    const big = h('span', { class: 'big' });
    const of = h('span', { class: 'of' });
    const sub = h('div', { class: 'sub' });
    const cellsEl = h('div', { class: 'cells' });

    const winEls = NS.config.WINDOWS.map((w) => {
      const used = h('span', { class: 'win-used' });
      const cd = h('span', { class: 'win-cd' });
      const fill = h('i');
      const el = h(
        'div',
        { class: 'win' },
        h('div', { class: 'win-top' }, h('span', { class: 'win-k', text: w.label }), used, cd),
        h('div', { class: 'bar' }, fill)
      );
      return { key: w.key, el, used, cd, fill };
    });

    const paceV = h('div', { class: 'kv-v' });
    const etaV = h('div', { class: 'kv-v' });

    const ring = s(
      'svg',
      { class: 'ring', viewBox: '0 0 18 18' },
      s('circle', { class: 'bg', cx: '9', cy: '9', r: '7' }),
      s('circle', { class: 'fg', cx: '9', cy: '9', r: '7' })
    );
    const nowText = h('span');
    const nowEl = h('div', { class: 'now', 'data-kind': 'idle' }, ring, nowText);

    const full = h(
      'div',
      { class: 'full' },
      h(
        'div',
        { class: 'head' },
        h('div', { class: 'brand' }, brandMark(), h('div', null, h('span', { text: 'Shorts' }), h('b', { text: 'ABS' }))),
        h('div', { class: 'chip' }, h('i'), chipEn, chipJa)
      ),
      waveSvg,
      h('div', { class: 'hero' }, h('div', { class: 'eyebrow' }, eyebrowL, eyebrowR), h('div', { class: 'num' }, big, of), sub),
      cellsEl,
      h('div', { class: 'wins' }, winEls.map((w) => w.el)),
      h(
        'div',
        { class: 'pace' },
        h('div', null, h('div', { class: 'kv-k', text: 'PACE' }), paceV),
        h('div', null, h('div', { class: 'kv-k', text: 'FORECAST' }), etaV)
      ),
      nowEl
    );

    const cNum = h('div', { class: 'c-num' });
    const cOf = h('div', { class: 'c-of' });
    const cCellsEl = h('div', { class: 'c-cells' });
    const cCd = h('div', { class: 'c-cd' });
    const compact = h('div', { class: 'compact' }, h('i', { class: 'c-dot' }), cNum, cOf, cCellsEl, cCd);

    const panel = h('section', { class: 'panel', 'data-mode': 'full' }, full, compact);
    const wrap = h('div', { class: 'sabs', 'data-level': 'calm' }, tint, panel);
    shadow.appendChild(wrap);

    let cells = [];
    let cCells = [];
    let cellsFor = null;
    let lastBig = null;
    let lastLevel = null;
    let visible = false;

    function render(snap) {
      const b = snap.binding;
      const level = snap.level.id;
      wrap.setAttribute('data-level', level);
      chipEn.textContent = snap.level.en;
      chipJa.textContent = snap.level.ja;

      if (level !== lastLevel) {
        const amp = ACCENT_WAVE[level];
        const chop = level === 'rough' || level === 'sealed' ? 0.35 : 0.08;
        wave1.setAttribute('d', wavePath(amp, chop));
        wave2.setAttribute('d', wavePath(amp * 0.6, chop, 480, 80));
        lastLevel = level;
      }

      eyebrowL.textContent = `残り — ${b.label} WINDOW`;
      eyebrowR.textContent = snap.sealed ? 'LOCKED' : b.active ? `${Math.round(b.ratio * 100)}%` : 'READY';

      const value = String(b.remaining);
      if (value !== lastBig) {
        big.textContent = value;
        big.classList.remove('tick');
        void big.offsetWidth;
        if (lastBig !== null) big.classList.add('tick');
        lastBig = value;
      }
      of.textContent = '';
      of.append(`/${b.limit}`, h('small', { text: '本' }));

      sub.textContent = '';
      if (snap.sealed) {
        sub.append(
          '上限到達 — 次の新しい1本で封鎖',
          h('br'),
          '再開 ',
          h('b', { text: fmt.dayClock(snap.unlockAt, snap.now) }),
          `（あと ${fmt.duration(snap.unlockAt - snap.now)}）`
        );
      } else if (!b.active) {
        sub.append('最初の1本からカウント開始');
      } else if (b.remaining <= 5) {
        sub.append(h('b', { text: `残り${b.remaining}本` }), ' — 使い切ると封鎖');
      } else {
        sub.append(`この${b.name}の残り `, h('b', { text: `${b.remaining}本` }));
      }

      // 主表示の枠に合わせてセルを作り直す（50本なら2段、150本なら6段）。
      if (cellsFor !== b.key) {
        cells = makeCells(cellsEl, b.limit);
        cCells = makeCells(cCellsEl, b.limit);
        cellsEl.style.setProperty('--cell-h', b.limit > 60 ? '6px' : '14px');
        cCellsEl.style.gridTemplateColumns = b.limit > 60 ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)';
        cellsFor = b.key;
      }
      const usedCount = b.used;
      cells.forEach((c, i) => {
        const wasLeft = c.classList.contains('left');
        const isLeft = i >= usedCount;
        c.classList.toggle('left', isLeft);
        c.classList.toggle('next', isLeft && i === usedCount && !snap.sealed);
        if (wasLeft && !isLeft && visible) {
          c.classList.remove('burn');
          void c.offsetWidth;
          c.classList.add('burn');
        }
      });
      cCells.forEach((c, i) => c.classList.toggle('left', i >= usedCount));

      for (const w of winEls) {
        const data = snap.windows.find((x) => x.key === w.key);
        w.el.classList.toggle('idle', !data.active);
        w.used.textContent = '';
        w.used.append(String(data.used), h('span', { text: ` / ${data.limit}` }));
        w.cd.textContent = '';
        if (data.active) w.cd.append('リセット ', h('b', { text: fmt.duration(data.timeLeft) }));
        else w.cd.append('未開始');
        w.fill.style.width = `${data.ratio * 100}%`;
      }

      paceV.textContent = '';
      paceV.classList.remove('warn');
      etaV.textContent = '';
      etaV.classList.remove('warn');
      if (snap.sealed) {
        paceV.append('—');
        etaV.append(fmt.dayClock(snap.unlockAt, snap.now), h('small', { text: '再開' }));
      } else if (snap.pace) {
        paceV.append(snap.pace.perHour.toFixed(snap.pace.perHour < 10 ? 1 : 0), h('small', { text: '本/時' }));
        if (snap.pace.sealAt) {
          etaV.append(fmt.dayClock(snap.pace.sealAt, snap.now), h('small', { text: '封鎖見込み' }));
          if (snap.pace.sealAt - snap.now < 30 * 60 * 1000) etaV.classList.add('warn');
        } else {
          etaV.append('枠内で収まる', h('small', { text: 'ペース' }));
        }
        if (snap.pace.perHour >= b.limit / 2) paceV.classList.add('warn');
      } else {
        paceV.append('—');
        etaV.append('—');
      }

      cNum.textContent = value;
      cOf.textContent = `/${b.limit}`;
      cCd.textContent = snap.sealed
        ? `LOCK\n${fmt.duration(snap.unlockAt - snap.now)}`
        : b.active
          ? fmt.duration(b.timeLeft)
          : b.label;
      cCd.style.whiteSpace = 'pre';

      // 背景の赤み。0.5 から上がり始め、封鎖で最大。
      const a = snap.tint > 0 ? 0.05 + snap.tint * 0.33 : 0;
      tint.classList.toggle('on', a > 0);
      hole.style.boxShadow = `0 0 0 200vmax rgba(200, 14, 48, ${a.toFixed(3)})`;
      glow.style.boxShadow = `0 0 0 1px rgba(255, 45, 85, ${(0.25 + snap.tint * 0.5).toFixed(2)}), 0 0 ${Math.round(30 + snap.tint * 70)}px ${Math.round(4 + snap.tint * 14)}px rgba(255, 45, 85, ${(snap.tint * 0.55).toFixed(2)})`;
    }

    function setNow(kind, data = {}) {
      nowEl.setAttribute('data-kind', kind);
      nowEl.style.setProperty('--dwell', `${NS.config.COUNT_AFTER_MS}ms`);
      // アニメーションを毎回最初から再生させる。
      const fg = ring.querySelector('.fg');
      fg.style.animation = 'none';
      void fg.getBoundingClientRect();
      fg.style.animation = '';
      nowEl.style.animation = 'none';
      void nowEl.offsetWidth;
      nowEl.style.animation = '';
      nowText.textContent = '';
      if (kind === 'counting') nowText.append('この1本を', h('b', { text: 'カウント中' }), '…');
      else if (kind === 'counted') nowText.append(h('b', { text: `${data.n}本目` }), 'をカウントしました');
      else if (kind === 'repeat') nowText.append('視聴済みの1本 — ', h('b', { text: 'ノーカウント' }));
      else if (kind === 'sealed') nowText.append(h('b', { text: '封鎖' }), ' — 再生を停止しています');
      else nowText.append('Shorts を開くとカウントします');
    }

    // YouTube の Shorts レイアウトから「動画の右側の空き」を測って配置する。
    // スクロール中は動画が上下に流れるので、動画の位置が2回続けて同じ（止まっている）ときだけ採用する。
    let lastRaw = null;
    let settled = null;
    let lastGeo = null;
    const near = (a, b) =>
      Math.abs(a.left - b.left) < 1 && Math.abs(a.top - b.top) < 1 && Math.abs(a.width - b.width) < 1 && Math.abs(a.height - b.height) < 1;

    function layout() {
      let geo = NS.layout.measure();
      if (geo.video) {
        const raw = { left: geo.video.left, top: geo.video.top, width: geo.video.width, height: geo.video.height };
        if (!settled || (lastRaw && near(raw, lastRaw))) settled = raw;
        lastRaw = raw;
        lastGeo = geo;
      } else if (lastGeo) {
        // 切り替えの一瞬で動画が見つからないときは、直前の配置のままにする。
        geo = lastGeo;
      }
      if (settled) {
        for (const el of [hole, glow]) {
          el.style.left = `${settled.left}px`;
          el.style.top = `${settled.top}px`;
          el.style.width = `${settled.width}px`;
          el.style.height = `${settled.height}px`;
        }
      } else {
        for (const el of [hole, glow]) el.style.width = el.style.height = '0px';
      }
      const space = geo.right - geo.left;
      const mode = space >= 284 ? 'full' : 'compact';
      panel.setAttribute('data-mode', mode);
      const width = mode === 'full' ? Math.min(340, space - 8) : 74;
      panel.style.width = `${width}px`;
      const left = mode === 'full' ? geo.left + Math.max(0, (space - width) / 2 - 20) : geo.left + Math.max(0, (space - width) / 2);
      panel.style.left = `${Math.round(Math.max(8, Math.min(left, window.innerWidth - width - 8)))}px`;
      panel.style.right = 'auto';
      panel.style.top = `${Math.round(geo.centerY)}px`;
    }

    function show(on) {
      visible = on;
      panel.classList.toggle('show', on);
      tint.style.display = on ? '' : 'none';
    }

    setNow('idle');
    return { render, setNow, layout, show };
  }

  // Shorts 画面の要素位置。YouTube の DOM 変更に備え、見つからない場合は画面右端に寄せる。
  NS.layout = {
    measure() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const reels = [...document.querySelectorAll('ytd-shorts ytd-reel-video-renderer')];
      const midY = vh / 2;
      let reel = null;
      let best = Infinity;
      for (const r of reels) {
        const rect = r.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) continue;
        const d = Math.abs(rect.top + rect.height / 2 - midY);
        if (d < best) {
          best = d;
          reel = r;
        }
      }
      const player = reel && (reel.querySelector('#shorts-player') || reel.querySelector('video') || reel);
      const video = player ? player.getBoundingClientRect() : null;
      const actions = reel && reel.querySelector('reel-action-bar-view-model, ytd-reel-player-overlay-renderer #actions');
      const actionsRect = actions ? actions.getBoundingClientRect() : null;
      const nav = document.querySelector('ytd-shorts .navigation-container');
      const navRect = nav ? nav.getBoundingClientRect() : null;
      const panels = [...document.querySelectorAll('ytd-shorts ytd-engagement-panel-section-list-renderer')]
        .map((p) => p.getBoundingClientRect())
        .filter((r) => r.width > 40 && r.height > 40 && video && r.left >= video.right - 1);

      // 縦位置は動画ではなく Shorts 領域の中央に固定する（スクロールで上下に動かさない）。
      const area = document.querySelector('ytd-shorts');
      const areaRect = area ? area.getBoundingClientRect() : null;
      const centerY = areaRect && areaRect.height > 200 ? areaRect.top + areaRect.height / 2 : vh / 2;

      if (!video || video.width < 10) {
        return { video: null, left: vw - 360, right: vw - 16, centerY };
      }
      const leftEdge = Math.max(video.right + 72, actionsRect && actionsRect.width ? actionsRect.right : 0) + 24;
      let rightEdge = vw - 16;
      if (navRect && navRect.width > 0 && navRect.left > leftEdge) rightEdge = navRect.left - 8;
      if (panels.length) rightEdge = Math.min(rightEdge, Math.min(...panels.map((r) => r.left)) - 16);
      return { video, left: leftEdge, right: rightEdge, centerY };
    },
  };

  NS.panel = { create };
})(globalThis);
