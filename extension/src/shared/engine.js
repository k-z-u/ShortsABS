// ShortsABS — 状態更新の唯一の窓口。
// 複数タブから同時に届いても1件ずつ順番に処理し、カウントの取りこぼしや二重加算を防ぐ。
(function (root) {
  const NS = (root.ShortsABS = root.ShortsABS || {});
  const { quota } = NS;

  NS.createEngine = function createEngine({ load, save, now = () => Date.now(), rand = Math.random }) {
    let queue = Promise.resolve();
    const serial = (task) => {
      const run = queue.then(task, task);
      queue = run.catch(() => {});
      return run;
    };

    async function handleView(id) {
      const t = now();
      const { state, result } = quota.view(await load(), id, t);
      if (result === 'blocked') {
        const sealed = quota.seal(state, t, rand);
        await save(sealed.state);
        return { result, effect: sealed.effect, snap: quota.snapshot(sealed.state, t) };
      }
      await save(state);
      return { result, snap: quota.snapshot(state, t) };
    }

    async function handleState() {
      const t = now();
      const { state, changed } = quota.roll(await load(), t);
      if (changed) await save(state);
      return { snap: quota.snapshot(state, t), nextBoundary: quota.nextBoundary(state) };
    }

    return {
      handle(msg) {
        return serial(() => {
          if (msg && msg.type === 'view' && typeof msg.id === 'string' && msg.id) return handleView(msg.id);
          if (msg && msg.type === 'state') return handleState();
          return { error: 'unknown message' };
        });
      },
    };
  };
})(globalThis);
