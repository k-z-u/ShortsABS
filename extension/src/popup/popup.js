// ShortsABS — ツールバーのポップアップ。表示専用で、状態を変える操作は持たない。
(function () {
  const NS = globalThis.ShortsABS;
  const { quota, config } = NS;
  const { h, fmt } = NS.ui;
  const KEY = config.STORAGE_KEY;
  const $ = (id) => document.getElementById(id);

  let raw = null;
  let cellsFor = null;

  function render() {
    const snap = quota.snapshot(raw, Date.now());
    const b = snap.binding;
    document.body.dataset.level = snap.level.id;
    $('levelEn').textContent = snap.level.en;
    $('levelJa').textContent = snap.level.ja;
    $('eyebrow').textContent = `残り — ${b.label} WINDOW`;
    $('ratio').textContent = snap.sealed ? 'LOCKED' : b.active ? `${Math.round(b.ratio * 100)}%` : 'READY';
    $('big').textContent = String(b.remaining);
    $('of').replaceChildren(`/${b.limit}`, h('small', { text: '本' }));

    const sub = $('sub');
    if (snap.sealed) {
      sub.replaceChildren('封鎖中 — 再開 ', h('b', { text: fmt.dayClock(snap.unlockAt, snap.now) }), `（あと ${fmt.duration(snap.unlockAt - snap.now)}）`);
    } else if (!b.active) {
      sub.replaceChildren('未開始 — 最初の1本からカウント開始');
    } else {
      sub.replaceChildren(`この${b.name}の残り `, h('b', { text: `${b.remaining}本` }));
    }

    if (cellsFor !== b.key) {
      const cells = $('cells');
      cells.replaceChildren(...Array.from({ length: b.limit }, () => h('i', { class: 'cell' })));
      cells.style.setProperty('--cell-h', b.limit > 60 ? '5px' : '12px');
      cellsFor = b.key;
    }
    [...$('cells').children].forEach((c, i) => c.classList.toggle('left', i >= b.used));

    $('wins').replaceChildren(
      ...snap.windows.map((w) =>
        h(
          'div',
          { class: 'win' },
          h(
            'div',
            { class: 'win-top' },
            h('span', { class: 'win-k', text: w.label }),
            h('span', { class: 'win-used' }, String(w.used), h('span', { text: ` / ${w.limit}` })),
            h('span', { class: 'win-cd' }, w.active ? ['リセット ', h('b', { text: fmt.duration(w.timeLeft) })] : '未開始')
          ),
          h('div', { class: 'bar' }, h('i', { style: { width: `${w.ratio * 100}%` } })),
          h('div', { class: 'win-meta', text: w.active ? `${fmt.clock(w.start)} 開始 → ${fmt.dayClock(w.end, snap.now)} リセット` : '最初の1本で開始' })
        )
      )
    );

    if (snap.sealed) {
      $('pace').replaceChildren('—');
      $('eta').replaceChildren(fmt.dayClock(snap.unlockAt, snap.now), h('small', { text: '再開' }));
    } else if (snap.pace) {
      $('pace').replaceChildren(snap.pace.perHour.toFixed(snap.pace.perHour < 10 ? 1 : 0), h('small', { text: '本/時' }));
      $('eta').replaceChildren(
        ...(snap.pace.sealAt ? [fmt.dayClock(snap.pace.sealAt, snap.now), h('small', { text: '封鎖見込み' })] : ['枠内で収まる', h('small', { text: 'ペース' })])
      );
    } else {
      $('pace').replaceChildren('—');
      $('eta').replaceChildren('—');
    }
    $('seals').textContent = `封鎖 ${snap.seals} 回`;
  }

  chrome.storage.local.get(KEY).then((res) => {
    raw = res[KEY];
    render();
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[KEY]) {
      raw = changes[KEY].newValue;
      render();
    }
  });
  setInterval(render, 1000);
  render();
})();
