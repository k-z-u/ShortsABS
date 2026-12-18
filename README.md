# ShortsABS

YouTube Shorts の見すぎを「本数」で止める Chrome 拡張機能（Manifest V3）。

- **5時間で50本 / 24時間で150本**。どちらの枠も、その枠で最初の1本を見た瞬間から始まる
- Shorts の右側にステータスパネルを常時表示。残りが減るほど動画のまわりが赤く染まる
- 上限後に新しい Shorts を開くと、ランダムな演出（ピエロ乱入・工場閉鎖・放送終了）が入り、YouTube トップへ戻される
- 解除・延長・リセット・上限変更の手段は**一切ない**

## インストール

[GitHub CLI (`gh`)](https://cli.github.com) を入れて `gh auth login` を済ませておく。

### コマンド1行で入れる

Mac / Linux:

```bash
gh api repos/k-z-u/ShortsABS/contents/install.sh -H "Accept: application/vnd.github.raw" | bash
```

Windows (PowerShell):

```powershell
gh api repos/k-z-u/ShortsABS/contents/install.ps1 -H "Accept: application/vnd.github.raw" | Out-String | Invoke-Expression
```

ホームの `ShortsABS` フォルダに取ってきて、`extension` フォルダの場所をクリップボードにコピーし、`chrome://extensions` を開く。あとは Chrome で:

1. 右上の「デベロッパー モード」をオン
2. 「パッケージ化されていない拡張機能を読み込む」→ `~/ShortsABS/extension` を選ぶ（Mac のフォルダ選択画面では ⌘⇧G で貼り付けられる）
3. youtube.com/shorts を開くと右側にパネルが出る

**更新**: 同じコマンドをもう一度実行して、`chrome://extensions` の ShortsABS の ↻ を押す。

### 自分で取ってくる場合

```bash
gh repo clone k-z-u/ShortsABS
```

または zip で:

```bash
gh release download -R k-z-u/ShortsABS -p "ShortsABS-*.zip"
```

clone なら `ShortsABS/extension/`、zip なら展開してできた `ShortsABS/` フォルダを上の手順で読み込む。

## 仕様

| 項目 | 内容 |
| --- | --- |
| 1本の定義 | `/shorts/<id>` に切り替わった瞬間に1本（スクロールごとにカウント。裏に隠れたタブは表示されるまで待つ） |
| 重複 | 同じ動画は 5H 枠の中では1回だけ数える（見返しはノーカウント） |
| 時間枠 | 5H（50本）・24H（150本）。枠は最初の1本で開始し、期限が来たら次の1本で新しく始まる |
| 複数タブ | service worker が全タブの記録を1件ずつ順番に処理。同時に届いても上限ちょうどで止まる |
| 上限到達 | 上限に達しても、すでに数えた動画は見られる。**新しい1本**を開いた瞬間に再生を止め、演出を開始 |
| 演出 | 3種類からランダム。前回と同じものは出ない。演出中は動画の音を止め、キー・ホイール・クリックを遮断（スキップ不可） |
| 終了後 | 「封鎖」カード（再開時刻とカウントダウン）を表示して YouTube トップへ |
| 保存先 | `chrome.storage.local`（この端末のみ） |

### 状態（海況）

| 海況 | 使用率 | 画面 |
| --- | --- | --- |
| 凪 CALM | 0–49% | 通常 |
| うねり SWELL | 50–79% | 背景が赤みを帯び始める |
| 荒波 ROUGH | 80–99% | 赤みが強まり、動画の縁が脈打つ |
| 封鎖 SEALED | 100% | 次の新しい1本で演出 |

使用率は 5H 枠と 24H 枠のきつい方。ツールバーのアイコンには残り本数（封鎖中は `LOCK`）が出る。

## 構成

```
extension/
  manifest.json
  src/shared/config.js    上限・時間枠などの定数（ここ以外で変える手段はない）
  src/shared/quota.js     本数制限の純粋ロジック（時間枠・重複・封鎖・演出の選択）
  src/shared/engine.js    状態更新を1件ずつ直列に処理する窓口
  src/background.js       service worker。保存とバッジ更新
  src/content/ui.js       Shadow DOM のルートと DOM ヘルパー（YouTube の Trusted Types に合わせ innerHTML 不使用）
  src/content/panel.js    右側のステータスパネルと背景の赤み
  src/content/effects.js  3つの演出と封鎖カード
  src/content/sfx.js      Web Audio による効果音の合成
  src/content/main.js     Shorts の切り替え監視・カウント・再生停止・入力遮断
  src/popup/              ツールバーのポップアップ（表示のみ）
  assets/                 演出用 SVG
dev/                      開発用ハーネス（YouTube Shorts の画面を再現したモック）
tools/                    アセット生成・ロジックのテスト
install.sh / install.ps1  gh で取ってきて Chrome に読み込む準備をするスクリプト
```

## 開発

```bash
python3 dev/serve.py 8787
```

`http://127.0.0.1:8787/shorts/` で YouTube Shorts と同じ配置のモック画面が開き、拡張機能のコンテンツスクリプトがそのまま動く。左下の DEV HARNESS で本数の仕込みや各演出のプレビューができる（モックのページ内だけの状態で、インストール済みの拡張機能には影響しない）。

```bash
bun tools/test-quota.mjs
```

本数制限ロジックのテスト（50本で封鎖・51本目で演出・前回と違う演出・5H/24H の切り替え・並列60件でも50本ちょうど 等）。

```bash
python3 tools/build_assets.py
```

ピエロの SVG と拡張機能アイコンを再生成する。

## 既知の制約

- YouTube の DOM が変わるとパネルの位置合わせがずれる可能性がある。要素の探索は `src/content/panel.js` の `NS.layout.measure()` に集約しており、見つからない場合は画面右端に寄せて表示する
- 対象は `https://www.youtube.com/*`。モバイル版（m.youtube.com）は対象外
- 演出の効果音は、ページで一度も操作していない状態だとブラウザの自動再生制限で鳴らないことがある（演出そのものは動く）
