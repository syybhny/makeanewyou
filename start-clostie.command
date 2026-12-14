#!/bin/zsh
set -e
cd -- "$(dirname -- "$0")"
if ! command -v node >/dev/null 2>&1 || ! node -e 'const [v,m]=process.versions.node.split(".").map(Number);process.exit((v===22&&m>=12)||v===24||v>=26?0:1)' 2>/dev/null; then
  export PATH="$PWD/.tools/node/bin:$PATH"
fi
if ! command -v node >/dev/null 2>&1 || ! node -e 'const [v,m]=process.versions.node.split(".").map(Number);process.exit((v===22&&m>=12)||v===24||v>=26?0:1)' 2>/dev/null; then
  print '請先安裝 Node.js 22.12+ 或受支援的更新 LTS 版本，再執行此檔案。'
  exit 1
fi
if [[ ! -d node_modules ]]; then
  npm ci
fi
npm run dev -- --open
