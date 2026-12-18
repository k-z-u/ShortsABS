// ShortsABS — 効果音。音声ファイルは持たず、Web Audio でその場で合成する。
(function (root) {
  const NS = (root.ShortsABS = root.ShortsABS || {});

  let ctx = null;
  let master = null;
  let noiseBuffer = null;
  const live = new Set();

  function audio() {
    if (!ctx) {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.3;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.ratio.value = 6;
      master.connect(comp).connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(0.3, ctx.currentTime);
    return ctx;
  }

  function start(src, t0, t1) {
    live.add(src);
    src.onended = () => live.delete(src);
    src.start(t0);
    if (t1 !== undefined) src.stop(t1);
    return src;
  }

  function noise() {
    if (!noiseBuffer) {
      const len = ctx.sampleRate * 2;
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    return src;
  }

  function gain(value = 0) {
    const g = ctx.createGain();
    g.gain.value = value;
    return g;
  }

  function filter(type, frequency, Q = 1) {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = frequency;
    f.Q.value = Q;
    return f;
  }

  function osc(type, frequency) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = frequency;
    return o;
  }

  // 呼び出し側は「何秒後に鳴らすか」だけを渡す。
  const at = (sec) => ctx.currentTime + (sec || 0);

  const sfx = {
    unlock() {
      audio();
    },

    rip(delay = 0, dur = 0.5) {
      if (!audio()) return;
      const t = at(delay);
      const src = noise();
      const bp = filter('bandpass', 2600, 0.9);
      bp.frequency.setValueAtTime(3200, t);
      bp.frequency.exponentialRampToValueAtTime(700, t + dur);
      const g = gain();
      for (let x = 0; x < dur; x += 0.018) g.gain.setValueAtTime(0.25 + Math.random() * 0.75, t + x);
      g.gain.setValueAtTime(0.0001, t + dur);
      src.connect(bp).connect(g).connect(master);
      start(src, t, t + dur + 0.05);
    },

    thud(delay = 0, power = 1) {
      if (!audio()) return;
      const t = at(delay);
      const o = osc('sine', 150);
      o.frequency.exponentialRampToValueAtTime(34, t + 0.45);
      const g = gain();
      g.gain.setValueAtTime(1.2 * power, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(g).connect(master);
      start(o, t, t + 0.65);
      const n = noise();
      const lp = filter('lowpass', 500);
      const ng = gain();
      ng.gain.setValueAtTime(0.9 * power, t);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      n.connect(lp).connect(ng).connect(master);
      start(n, t, t + 0.3);
    },

    click(delay = 0) {
      if (!audio()) return;
      const t = at(delay);
      const o = osc('square', 2300);
      const g = gain();
      g.gain.setValueAtTime(0.35, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      o.connect(g).connect(master);
      start(o, t, t + 0.05);
      const o2 = osc('square', 1500);
      const g2 = gain();
      g2.gain.setValueAtTime(0.25, t + 0.07);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      o2.connect(g2).connect(master);
      start(o2, t + 0.07, t + 0.12);
    },

    siren(delay = 0, dur = 2.4) {
      if (!audio()) return;
      const t = at(delay);
      const o = osc('sawtooth', 640);
      for (let x = 0; x < dur; x += 0.5) {
        o.frequency.setValueAtTime(x % 1 === 0 ? 640 : 860, t + x);
      }
      const lp = filter('lowpass', 1900);
      const g = gain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.22, t + 0.05);
      g.gain.setValueAtTime(0.22, t + dur - 0.15);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(lp).connect(g).connect(master);
      start(o, t, t + dur + 0.05);
    },

    creak(delay = 0, dur = 0.7) {
      if (!audio()) return;
      const t = at(delay);
      const o = osc('sawtooth', 62);
      const lfo = osc('sine', 9);
      const lfoGain = gain(18);
      lfo.connect(lfoGain).connect(o.frequency);
      const bp = filter('bandpass', 620, 7);
      const g = gain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.5, t + 0.1);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(bp).connect(g).connect(master);
      start(o, t, t + dur + 0.05);
      start(lfo, t, t + dur + 0.05);
    },

    recordStop(delay = 0) {
      if (!audio()) return;
      const t = at(delay);
      const o = osc('sawtooth', 420);
      o.frequency.exponentialRampToValueAtTime(28, t + 0.7);
      const lp = filter('lowpass', 1400);
      const g = gain();
      g.gain.setValueAtTime(0.28, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
      o.connect(lp).connect(g).connect(master);
      start(o, t, t + 0.8);
    },

    // 半音ずつ濁らせた減和音。可愛さではなく不穏さを狙う。
    organ(delay = 0, dur = 1.8) {
      if (!audio()) return;
      const t = at(delay);
      const notes = [261.63, 311.13, 369.99, 523.25 * 1.012];
      const trem = osc('sine', 6.5);
      const tremGain = gain(0.05);
      const bus = gain(0.0001);
      trem.connect(tremGain).connect(bus.gain);
      bus.gain.setValueAtTime(0.0001, t);
      bus.gain.exponentialRampToValueAtTime(0.12, t + 0.12);
      bus.gain.setValueAtTime(0.12, t + dur - 0.4);
      bus.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      bus.connect(master);
      for (const f of notes) {
        for (const detune of [-14, 9]) {
          const o = osc('triangle', f);
          o.detune.value = detune;
          o.connect(bus);
          start(o, t, t + dur + 0.05);
        }
      }
      start(trem, t, t + dur + 0.05);
    },

    musicBox(delay = 0) {
      if (!audio()) return;
      const t = at(delay);
      const seq = [1318.5, 1046.5, 783.99, 987.77 * 0.985, 659.25];
      seq.forEach((f, i) => {
        const o = osc('sine', f);
        const g = gain();
        const s = t + i * 0.26;
        g.gain.setValueAtTime(0.0001, s);
        g.gain.exponentialRampToValueAtTime(0.22, s + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, s + 0.9);
        o.connect(g).connect(master);
        start(o, s, s + 0.95);
      });
    },

    steps(delay = 0, count = 5, interval = 0.17) {
      if (!audio()) return;
      for (let i = 0; i < count; i++) {
        const t = at(delay + i * interval);
        const o = osc('sine', 95);
        o.frequency.exponentialRampToValueAtTime(48, t + 0.09);
        const g = gain();
        g.gain.setValueAtTime(0.5, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        o.connect(g).connect(master);
        start(o, t, t + 0.14);
      }
    },

    static(delay = 0, dur = 1.2, level = 0.22) {
      if (!audio()) return;
      const t = at(delay);
      const n = noise();
      const hp = filter('highpass', 1200);
      const g = gain();
      g.gain.setValueAtTime(level, t);
      g.gain.setValueAtTime(level, t + dur - 0.05);
      g.gain.linearRampToValueAtTime(0.0001, t + dur);
      n.connect(hp).connect(g).connect(master);
      start(n, t, t + dur + 0.05);
    },

    bleeps(delay = 0, dur = 1.2) {
      if (!audio()) return;
      for (let x = 0; x < dur; x += 0.09 + Math.random() * 0.12) {
        const t = at(delay + x);
        const o = osc('square', 300 + Math.random() * 2200);
        const g = gain();
        g.gain.setValueAtTime(0.08, t);
        g.gain.setValueAtTime(0.0001, t + 0.03 + Math.random() * 0.04);
        o.connect(g).connect(master);
        start(o, t, t + 0.09);
      }
    },

    zap(delay = 0) {
      if (!audio()) return;
      const t = at(delay);
      const o = osc('sine', 2200);
      o.frequency.exponentialRampToValueAtTime(45, t + 0.4);
      const g = gain();
      g.gain.setValueAtTime(0.3, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      o.connect(g).connect(master);
      start(o, t, t + 0.5);
    },

    tone(delay = 0, freq = 1000, dur = 2, level = 0.07) {
      if (!audio()) return;
      const t = at(delay);
      const o = osc('sine', freq);
      const g = gain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(level, t + 0.02);
      g.gain.setValueAtTime(level, t + dur - 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(master);
      start(o, t, t + dur + 0.05);
    },

    rattle(delay = 0, dur = 1) {
      if (!audio()) return;
      const t = at(delay);
      const n = noise();
      const bp = filter('bandpass', 950, 1.4);
      const am = gain(0);
      const lfo = osc('square', 26);
      const lfoGain = gain(0.22);
      lfo.connect(lfoGain).connect(am.gain);
      const g = gain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.8, t + 0.1);
      g.gain.setValueAtTime(0.8, t + dur - 0.1);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      n.connect(bp).connect(am).connect(g).connect(master);
      start(n, t, t + dur + 0.05);
      start(lfo, t, t + dur + 0.05);
    },

    stopAll() {
      if (!ctx) return;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      for (const src of live) {
        try {
          src.stop(ctx.currentTime + 0.3);
        } catch (_) {
          /* 既に停止済み */
        }
      }
      live.clear();
    },
  };

  NS.sfx = sfx;
})(globalThis);
