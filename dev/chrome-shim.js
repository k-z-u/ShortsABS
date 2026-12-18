// 開発用：拡張機能の chrome.* を普通のページ上で再現する。
// 状態はこのページの localStorage にだけ保存され、インストール済みの拡張機能には一切触れない。
(function () {
  const LS_KEY = 'sabs-dev-storage';
  const listeners = [];
  let data = {};
  try {
    data = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
  } catch (_) {
    data = {};
  }

  const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
  const persist = () => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(data));
    } catch (_) {
      /* プライベートウィンドウ等 */
    }
  };

  const local = {
    async get(keys) {
      const list = keys === undefined || keys === null ? Object.keys(data) : [].concat(keys);
      const out = {};
      for (const k of list) if (k in data) out[k] = clone(data[k]);
      return out;
    },
    async set(items) {
      const changes = {};
      for (const [k, v] of Object.entries(items)) {
        changes[k] = { oldValue: clone(data[k]), newValue: clone(v) };
        data[k] = clone(v);
      }
      persist();
      setTimeout(() => listeners.forEach((fn) => fn(clone(changes), 'local')), 0);
    },
    async clear() {
      const changes = {};
      for (const k of Object.keys(data)) changes[k] = { oldValue: clone(data[k]), newValue: undefined };
      data = {};
      persist();
      setTimeout(() => listeners.forEach((fn) => fn(changes, 'local')), 0);
    },
  };

  let engine = null;
  const getEngine = () => {
    if (!engine) {
      const NS = globalThis.ShortsABS;
      const KEY = NS.config.STORAGE_KEY;
      engine = NS.createEngine({
        load: async () => (await local.get(KEY))[KEY],
        save: (state) => local.set({ [KEY]: state }),
      });
    }
    return engine;
  };

  globalThis.chrome = {
    storage: { local, onChanged: { addListener: (fn) => listeners.push(fn) } },
    runtime: {
      getURL: (path) => `/extension/${path}`,
      sendMessage: async (msg) => {
        await new Promise((r) => setTimeout(r, 8));
        return getEngine().handle(clone(msg));
      },
    },
  };

  // YouTube トップへの遷移の代わりに、ハーネスの疑似トップページへ移る。
  globalThis.ShortsABS = {
    nav: {
      home() {
        location.assign('/');
      },
    },
  };
})();
