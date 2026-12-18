// 本数制限ロジックのテスト。  bun tools/test-quota.mjs  /  deno run tools/test-quota.mjs
import '../extension/src/shared/config.js';
import '../extension/src/shared/quota.js';
import '../extension/src/shared/engine.js';

const NS = globalThis.ShortsABS;
const { quota, config } = NS;
const HOUR = 3600 * 1000;
let failures = 0;
const check = (name, cond) => {
  if (!cond) failures++;
  console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}`);
};

function engineAt(clock) {
  let stored;
  return NS.createEngine({
    load: async () => stored,
    save: async (s) => {
      stored = JSON.parse(JSON.stringify(s));
    },
    now: () => clock.t,
    rand: () => 0.5,
  });
}

const T0 = Date.UTC(2026, 9, 21, 1, 0, 0);

{
  const clock = { t: T0 };
  const e = engineAt(clock);
  const first = await e.handle({ type: 'view', id: 'aaaaaa01' });
  check('1本目で両方の枠が始まる', first.result === 'counted' && first.snap.windows.every((w) => w.start === T0 && w.used === 1));
  const again = await e.handle({ type: 'view', id: 'aaaaaa01' });
  check('同じ動画は5H枠内で再カウントしない', again.result === 'repeat' && again.snap.windows[0].used === 1);

  for (let i = 2; i <= 50; i++) {
    clock.t += 60 * 1000;
    await e.handle({ type: 'view', id: `aaaaaa${String(i).padStart(2, '0')}` });
  }
  const st = await e.handle({ type: 'state' });
  check('50本で封鎖状態になる', st.snap.sealed && st.snap.windows[0].used === 50 && st.snap.level.id === 'sealed');
  check('解除時刻は5H枠の終わり', st.snap.unlockAt === T0 + 5 * HOUR);

  const seen = await e.handle({ type: 'view', id: 'aaaaaa10' });
  check('封鎖中でも数えた動画は見られる', seen.result === 'repeat');

  const blocked = await e.handle({ type: 'view', id: 'zzzzzz99' });
  check('51本目は blocked で演出が返る', blocked.result === 'blocked' && config.EFFECTS.some((x) => x.id === blocked.effect));
  check('blocked はカウントを増やさない', blocked.snap.windows[0].used === 50);

  const effects = [blocked.effect];
  for (let i = 0; i < 12; i++) {
    const r = await e.handle({ type: 'view', id: `yyyyyy${i}` });
    effects.push(r.effect);
  }
  check('演出は前回と同じものが続かない', effects.every((x, i) => i === 0 || x !== effects[i - 1]));

  clock.t = T0 + 5 * HOUR;
  const after = await e.handle({ type: 'view', id: 'bbbbbb01' });
  check('5時間後に5H枠が新しく始まる', after.result === 'counted' && after.snap.windows[0].used === 1 && after.snap.windows[0].start === clock.t);
  check('24H枠は続いている', after.snap.windows[1].used === 51 && after.snap.windows[1].start === T0);
}

{
  const clock = { t: T0 };
  const e = engineAt(clock);
  // 5H枠を3回使い切ると24H枠（150本）が先に尽きる
  let n = 0;
  for (let w = 0; w < 3; w++) {
    clock.t = T0 + w * 5 * HOUR;
    for (let i = 0; i < 50; i++) await e.handle({ type: 'view', id: `cccccc${n++}` });
  }
  clock.t = T0 + 15 * HOUR + 1000;
  const r = await e.handle({ type: 'view', id: 'dddddd01' });
  check('24H枠150本で封鎖される', r.result === 'blocked' && r.snap.windows[1].used === 150);
  check('24H封鎖の解除は24H枠の終わり', r.snap.unlockAt === T0 + 24 * HOUR);
  check('主表示は24H枠になる', r.snap.binding.key === 'w24');
}

{
  // 同時に届いても取りこぼさない
  const clock = { t: T0 };
  const e = engineAt(clock);
  await Promise.all(Array.from({ length: 60 }, (_, i) => e.handle({ type: 'view', id: `para${String(i).padStart(4, '0')}` })));
  const st = await e.handle({ type: 'state' });
  check('並列60件でもちょうど50本で止まる', st.snap.windows[0].used === 50 && st.snap.sealed);
}

{
  const s = quota.snapshot(quota.empty(), T0);
  check('初期状態は CALM で赤みなし', s.level.id === 'calm' && s.tint === 0 && !s.sealed && s.binding.remaining === 50);
  const broken = quota.snapshot({ w5: { start: 'x', count: -3 }, seen: 'nope' }, T0);
  check('壊れた保存データでも落ちない', broken.binding.remaining === 50);
}

{
  const s = quota.empty();
  s.w5 = { start: T0, count: 40 };
  s.w24 = { start: T0, count: 40 };
  const snap = quota.snapshot(s, T0 + HOUR);
  check('40/50 で ROUGH・赤み 0.6', snap.level.id === 'rough' && Math.abs(snap.tint - 0.6) < 1e-9);
}

console.log(failures ? `\n${failures} failure(s)` : '\nall passed');
if (failures) process.exit(1);
