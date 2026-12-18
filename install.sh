#!/usr/bin/env bash
# ShortsABS を GitHub CLI (gh) で取ってきて、Chrome に読み込む準備をする。
#   gh api repos/k-z-u/ShortsABS/contents/install.sh -H "Accept: application/vnd.github.raw" | bash
# 2回目以降に実行すると最新版に更新する。
set -euo pipefail

REPO="k-z-u/ShortsABS"
DIR="${SHORTSABS_DIR:-$HOME/ShortsABS}"

if ! command -v gh >/dev/null 2>&1; then
  echo "gh (GitHub CLI) が見つかりません。https://cli.github.com から入れてください。" >&2
  exit 1
fi

if [ -d "$DIR/.git" ]; then
  echo "更新中: $DIR"
  git -C "$DIR" pull --ff-only
  UPDATED=1
else
  echo "ダウンロード中: $REPO → $DIR"
  gh repo clone "$REPO" "$DIR" -- --depth 1
  UPDATED=0
fi

EXT="$DIR/extension"
VERSION="$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' "$EXT/manifest.json" | head -1)"

if command -v pbcopy >/dev/null 2>&1; then
  printf '%s' "$EXT" | pbcopy
  COPIED=" (クリップボードにコピー済み)"
else
  COPIED=""
fi

if [ -z "${SHORTSABS_NO_OPEN:-}" ]; then
  if [ "$(uname)" = "Darwin" ]; then
    open -a "Google Chrome" "chrome://extensions" 2>/dev/null || true
  elif command -v google-chrome >/dev/null 2>&1; then
    google-chrome "chrome://extensions" >/dev/null 2>&1 &
  fi
fi

echo
echo "ShortsABS v$VERSION"
if [ "$UPDATED" = 1 ]; then
  echo "更新しました。chrome://extensions の ShortsABS の ↻ を押すと反映されます。"
else
  echo "あとは Chrome で:"
  echo "  1. chrome://extensions を開く"
  echo "  2. 右上の「デベロッパー モード」をオン"
  echo "  3. 「パッケージ化されていない拡張機能を読み込む」で次のフォルダを選ぶ$COPIED"
  echo "     $EXT"
  echo "     (Mac のフォルダ選択画面では ⌘⇧G で貼り付けられます)"
fi
