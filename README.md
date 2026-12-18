<p align="center"><img src="docs/images/header.jpg" alt="ShortsABS — 止まれない指に、ブレーキを" width="100%"></p>

# ShortsABS

**YouTube のショート動画を「見すぎ」たら、強制的に止めてくれる Chrome の拡張機能**です。

- 見られるのは **5時間で50本・24時間で150本** まで
- ショートを見ていると、画面の右に **残りの本数** が出る。減るほどまわりが赤くなる
- 上限をこえて次のショートを開くと、演出が入って **ショートが封鎖** される（解除・延長はできない）

> [!NOTE]
> パソコンの **Google Chrome** で使えます。スマホやタブレットでは使えません。

---

## 入れ方（5分くらい）

GitHub やプログラミングのことを知らなくても大丈夫。上から順番にやっていけば入ります。

<p align="center"><a href="https://github.com/k-z-u/ShortsABS/releases/latest/download/ShortsABS.zip"><img src="docs/images/download.png" alt="ShortsABS をダウンロード" width="420"></a></p>

<p align="center">↑ まずこのボタンを押す（押すとすぐ ShortsABS.zip のダウンロードが始まります）</p>

### STEP 1　ダウンロードして、展開する

![ShortsABS.zip をダウンロードして展開し、できたフォルダを書類フォルダに移す](docs/images/step1.png)

1. 上の赤いボタンを押すと、「ダウンロード」フォルダに `ShortsABS.zip` が入ります
2. `ShortsABS.zip` を展開します
   - **Mac**：ダブルクリック
   - **Windows**：右クリック →「すべて展開」→「展開」
3. できた **`ShortsABS` フォルダ** を、「書類」（Windows は「ドキュメント」）に移します

> [!IMPORTANT]
> このフォルダが ShortsABS の本体です。**入れたあとで消したり動かしたりすると、ShortsABS も動かなくなります。** 「書類」に置いたら、そのままにしておいてください。

### STEP 2　Chrome で `chrome://extensions` を開く

![アドレスバーに chrome://extensions と入れて Enter](docs/images/step2.png)

Chrome のいちばん上の、URL を入れるところ（アドレスバー）に、下の文字をコピーして貼り付けて **Enter** を押します。

```
chrome://extensions
```

「拡張機能」というページが開けば OK です。

### STEP 3　「デベロッパー モード」をオンにする

![右上のデベロッパーモードのスイッチをオンにする](docs/images/step3.png)

ページの **右上** にある「デベロッパー モード」のスイッチを押して、**青色（オン）** にします。

> 「デベロッパー」と書いてあるけど、むずかしい設定ではありません。お店（Chrome ウェブストア）を通さない拡張機能を入れるためのスイッチです。

### STEP 4　「パッケージ化されていない拡張機能を読み込む」を押す

![パッケージ化されていない拡張機能を読み込むボタンを押す](docs/images/step4.png)

スイッチをオンにすると、ボタンが3つ出てきます。その **いちばん左** のボタンを押します。

### STEP 5　`ShortsABS` フォルダを選ぶ

![ShortsABS フォルダを1回クリックして選択を押す](docs/images/step5.png)

フォルダを選ぶ画面が出ます。

1. 左の一覧から「書類」（Windows は「ドキュメント」）を開く
2. **`ShortsABS` フォルダを1回クリック**（ダブルクリックで中に入らなくて OK）
3. 右下の **「選択」**（Windows は「フォルダーの選択」）を押す

### STEP 6　ShortsABS が出たら成功！

![拡張機能のページに ShortsABS が出ている](docs/images/step6.png)

「拡張機能」のページに **ShortsABS** の四角が出て、右下のスイッチが青ならちゃんと入っています。

### STEP 7　ピンで固定しておく（おすすめ）

![パズルのマークを押して ShortsABS のピンを押す](docs/images/step7.png)

Chrome の右上の **パズルのマーク** を押して、ShortsABS の横の **ピン** を押します。右上に ShortsABS のアイコンが出て、押すといつでも残りの本数が見られます。

### STEP 8　YouTube のショートを開く

![YouTube のショートを開くと右にパネルが出る](docs/images/step8.png)

[YouTube のショート](https://www.youtube.com/shorts) を開くと、動画の右に **残りの本数** が出ます。これで準備はおしまい！

> 「デベロッパー モード」はオンのままで大丈夫です。

---

## うまくいかないとき

<details>
<summary><b>「マニフェスト ファイルが見つからないか、読み取れません」と出る</b></summary>

選んだフォルダがずれています。STEP 5 で選ぶのは、**開くと中に `manifest.json` が入っているフォルダ** です。

Windows で `ShortsABS` の中にもう1つ `ShortsABS` がある場合は、**中のほう** を選んでください。
</details>

<details>
<summary><b>「デベロッパー モード」のスイッチがない・押せない</b></summary>

学校や会社が管理しているパソコン、Chromebook では、設定で止められていることがあります。その場合は自分のパソコンで試してください。
</details>

<details>
<summary><b>入れたはずなのに、急に動かなくなった・消えた</b></summary>

`ShortsABS` フォルダを消したり、別の場所に動かしたりしていませんか？ もう一度 STEP 1 からやり直してください。
</details>

<details>
<summary><b>ショートを開いても、右にパネルが出ない</b></summary>

- `chrome://extensions` で ShortsABS のスイッチが青になっているか見る
- YouTube のタブを一度閉じて、開き直す
- パネルが出るのは `www.youtube.com` のショートだけです（スマホ版の `m.youtube.com` は対象外）
</details>

<details>
<summary><b>Safari や Firefox で使いたい</b></summary>

今は Google Chrome だけです。
</details>

## 新しいバージョンにする

1. 上の赤いボタンから、もう一度 `ShortsABS.zip` をダウンロードして展開する
2. 「書類」にある古い `ShortsABS` フォルダを、新しいフォルダに入れかえる（場所と名前は同じにする）
3. `chrome://extensions` を開いて、ShortsABS の **↻（くるっとした矢印）** を押す

## やめたいとき

`chrome://extensions` を開いて、ShortsABS の「削除」を押します。そのあと `ShortsABS` フォルダも消してかまいません。

---

## コマンドで入れる（GitHub CLI を使える人向け）

[GitHub CLI (`gh`)](https://cli.github.com) を入れて `gh auth login` を済ませておく。

Mac / Linux:

```bash
gh api repos/k-z-u/ShortsABS/contents/install.sh -H "Accept: application/vnd.github.raw" | bash
```

Windows (PowerShell):

```powershell
gh api repos/k-z-u/ShortsABS/contents/install.ps1 -H "Accept: application/vnd.github.raw" | Out-String | Invoke-Expression
```

ホームの `ShortsABS` フォルダに取ってきて、`extension` フォルダの場所をクリップボードにコピーし、`chrome://extensions` を開く。あとは上の STEP 3〜5 で `~/ShortsABS/extension` を読み込む（Mac のフォルダ選択画面では ⌘⇧G で貼り付けられる）。同じコマンドをもう一度実行すると最新版になるので、`chrome://extensions` の ↻ を押す。

自分で取ってくる場合は `gh repo clone k-z-u/ShortsABS`（読み込むのは `extension/`）か、`gh release download -R k-z-u/ShortsABS -p ShortsABS.zip && unzip ShortsABS.zip -d ShortsABS`（読み込むのは `ShortsABS/`）。

## くわしい仕様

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
docs/                     README の図（docs/howto/render.py で docs/images/ に書き出す）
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
