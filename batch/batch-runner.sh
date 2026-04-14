#!/usr/bin/env bash
# Music-Ops batch runner -- parallel evaluation of opportunities in data/pipeline.md
# Usage: ./batch/batch-runner.sh [N]  (N = max parallel workers, default 5)

set -euo pipefail
N="${1:-5}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PIPELINE="$ROOT/data/pipeline.md"
OUT="$ROOT/data/batch-$(date +%Y%m%d-%H%M%S).tsv"

if ! command -v claude >/dev/null 2>&1; then
  echo "ERROR: Claude Code CLI ('claude') not found on PATH."
  echo "Install with: npm install -g @anthropic-ai/claude-code"
  exit 1
fi

mapfile -t URLS < <(grep -E '^https?://' "$PIPELINE" | awk '{print $1}')
echo "archetype\tterritory\tglobal\tlegitimacy\tdecision\twhy\turl" > "$OUT"

export OUT ROOT
run_one() {
  local url="$1"
  claude -p "Read $ROOT/batch/batch-prompt.md. Process this URL: $url" 2>/dev/null | tail -n 1 >> "$OUT"
}
export -f run_one

printf '%s\n' "${URLS[@]}" | xargs -n 1 -P "$N" -I {} bash -c 'run_one "$@"' _ {}

echo "Batch complete -- $(wc -l < "$OUT") rows in $OUT"
