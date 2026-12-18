// ShortsABS — 固定設定。
// 上限・時間枠はコード定数のみ。設定画面やメッセージから変更する経路は持たない。
(function (root) {
  const NS = (root.ShortsABS = root.ShortsABS || {});
  const HOUR = 60 * 60 * 1000;

  const freezeAll = (list) => Object.freeze(list.map((item) => Object.freeze(item)));

  NS.config = Object.freeze({
    STORAGE_KEY: 'sabs.state.v1',

    // 時間枠は「その枠で最初の1本を見た瞬間」から始まる固定枠。
    // 先頭の枠（5H）が同一動画の重複カウント判定にも使われる。
    WINDOWS: freezeAll([
      { key: 'w5', label: '5H', name: '5時間枠', span: 5 * HOUR, limit: 50 },
      { key: 'w24', label: '24H', name: '24時間枠', span: 24 * HOUR, limit: 150 },
    ]),

    // Shorts が切り替わってからカウントするまでの待ち時間。0 = 開いた瞬間に1本。
    COUNT_AFTER_MS: 0,

    // 使用率がこの値を超えたら背景が赤くなり始める。
    TINT_FROM: 0.5,

    EFFECTS: freezeAll([
      { id: 'clown', name: 'ピエロ乱入' },
      { id: 'factory', name: '工場閉鎖' },
      { id: 'broadcast', name: '放送終了' },
    ]),

    HOME_URL: 'https://www.youtube.com/',
  });
})(globalThis);
