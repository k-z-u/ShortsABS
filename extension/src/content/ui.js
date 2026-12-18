// ShortsABS — DOM ヘルパーと Shadow DOM のルート。
// YouTube は Trusted Types を強制しているため innerHTML は使わず、要素を組み立てて作る。
(function (root) {
  const NS = (root.ShortsABS = root.ShortsABS || {});
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function append(el, children) {
    for (const child of children.flat(Infinity)) {
      if (child === null || child === undefined || child === false) continue;
      el.appendChild(typeof child === 'string' || typeof child === 'number' ? document.createTextNode(String(child)) : child);
    }
    return el;
  }

  function assign(el, props) {
    if (!props) return el;
    for (const [key, value] of Object.entries(props)) {
      if (value === null || value === undefined || value === false) continue;
      if (key === 'style' && typeof value === 'object') {
        for (const [prop, v] of Object.entries(value)) el.style.setProperty(prop, v);
      } else if (key === 'text') {
        el.textContent = value;
      } else {
        el.setAttribute(key, value === true ? '' : value);
      }
    }
    return el;
  }

  const h = (tag, props, ...children) => append(assign(document.createElement(tag), props), children);
  const s = (tag, props, ...children) => append(assign(document.createElementNS(SVG_NS, tag), props), children);

  let host = null;
  let shadow = null;
  const styles = new Map();

  function mountRoot() {
    if (host && host.isConnected) return shadow;
    if (!host) {
      host = document.createElement('shortsabs-root');
      host.style.cssText =
        'all:initial;position:fixed;inset:0;display:block;pointer-events:none;z-index:2147483000;contain:layout style;';
      shadow = host.attachShadow({ mode: 'closed' });
      for (const [id, css] of styles) shadow.appendChild(h('style', { 'data-id': id, text: css }));
    }
    (document.body || document.documentElement).appendChild(host);
    return shadow;
  }

  function addStyle(id, css) {
    if (styles.has(id)) return;
    styles.set(id, css);
    if (shadow) shadow.appendChild(h('style', { 'data-id': id, text: css }));
  }

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const pad2 = (n) => String(n).padStart(2, '0');
  function clock(ts) {
    const d = new Date(ts);
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }
  function duration(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const hh = Math.floor(total / 3600);
    const mm = Math.floor((total % 3600) / 60);
    const ss = total % 60;
    return hh > 0 ? `${hh}:${pad2(mm)}:${pad2(ss)}` : `${mm}:${pad2(ss)}`;
  }
  function dayClock(ts, now) {
    const d = new Date(ts);
    const n = new Date(now);
    const sameDay = d.toDateString() === n.toDateString();
    return sameDay ? clock(ts) : `明日 ${clock(ts)}`;
  }

  NS.ui = { h, s, mountRoot, addStyle, sleep, fmt: { clock, duration, dayClock, pad2 } };
  NS.asset = (path) => chrome.runtime.getURL(path);
})(globalThis);
