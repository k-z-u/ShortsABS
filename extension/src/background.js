// ShortsABS — service worker。カウントの書き込みはすべてここを通る。
importScripts('shared/config.js', 'shared/quota.js', 'shared/engine.js');

const NS = globalThis.ShortsABS;
const KEY = NS.config.STORAGE_KEY;
const ROLL_ALARM = 'sabs-roll';

const engine = NS.createEngine({
  load: async () => (await chrome.storage.local.get(KEY))[KEY],
  save: (state) => chrome.storage.local.set({ [KEY]: state }),
});

const BADGE_COLORS = {
  calm: '#22303B',
  swell: '#B7791F',
  rough: '#D9480F',
  sealed: '#E11D48',
};

async function refresh() {
  const { snap, nextBoundary } = await engine.handle({ type: 'state' });
  const text = snap.sealed ? 'LOCK' : String(snap.binding.remaining);
  await chrome.action.setBadgeText({ text });
  await chrome.action.setBadgeBackgroundColor({ color: BADGE_COLORS[snap.level.id] });
  if (chrome.action.setBadgeTextColor) await chrome.action.setBadgeTextColor({ color: '#FFFFFF' });
  await chrome.action.setTitle({
    title: snap.sealed
      ? `ShortsABS — 封鎖中（${new Date(snap.unlockAt).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })} に再開）`
      : `ShortsABS — 残り ${snap.binding.remaining} 本（${snap.binding.label}）`,
  });
  // 次に枠が切れる瞬間にバッジを更新する。
  if (nextBoundary) chrome.alarms.create(ROLL_ALARM, { when: nextBoundary + 500 });
  else chrome.alarms.clear(ROLL_ALARM);
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  engine.handle(msg).then(sendResponse, (err) => sendResponse({ error: String(err) }));
  return true;
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes[KEY]) refresh();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ROLL_ALARM) refresh();
});

chrome.runtime.onInstalled.addListener(refresh);
chrome.runtime.onStartup.addListener(refresh);
