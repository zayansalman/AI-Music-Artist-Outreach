#!/usr/bin/env bash
# Music-Ops batch runner: score many opportunities with headless Claude workers.
#
# Input:  batch/batch-input.tsv   id<TAB>url<TAB>source<TAB>notes   (header line optional)
# State:  batch/batch-state.tsv   id<TAB>status<TAB>attempts<TAB>detail   (resumes where it stopped)
# Output: batch/tracker-additions/<id>.tsv   (then merged by merge-tracker.mjs)
#
# Workers are read-only: they may read files and fetch pages, nothing else.
# Works with bash 3.2 (macOS default).
#
# Usage: ./batch/batch-runner.sh [--parallel N] [--dry-run] [--retry-failed] [--max-retries N] [--start-from N]

set -euo pipefail

PARALLEL=1; DRY=0; RETRY_ONLY=0; MAX_RETRIES=2; START_FROM=0
usage() { echo "Usage: $0 [--parallel N] [--dry-run] [--retry-failed] [--max-retries N] [--start-from N]"; }
is_int() { case "$1" in ''|*[!0-9]*) return 1;; *) return 0;; esac; }

while [ $# -gt 0 ]; do
  case "$1" in
    --parallel)    is_int "${2:-}" || { usage; exit 2; }; PARALLEL="$2"; shift 2;;
    --max-retries) is_int "${2:-}" || { usage; exit 2; }; MAX_RETRIES="$2"; shift 2;;
    --start-from)  is_int "${2:-}" || { usage; exit 2; }; START_FROM="$2"; shift 2;;
    --dry-run)     DRY=1; shift;;
    --retry-failed) RETRY_ONLY=1; shift;;
    -h|--help)     usage; exit 0;;
    *) echo "Unknown argument: $1"; usage; exit 2;;
  esac
done
[ "$PARALLEL" -ge 1 ] || { usage; exit 2; }

ROOT="${MUSIC_OPS_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"
CODE="$(cd "$(dirname "$0")/.." && pwd)"
INPUT="$ROOT/batch/batch-input.tsv"
STATE="$ROOT/batch/batch-state.tsv"
ADD="$ROOT/batch/tracker-additions"
LOGS="$ROOT/batch/logs"
LOCK="$ROOT/batch/.runner.lock"
mkdir -p "$ADD" "$LOGS"

[ -f "$INPUT" ] || { echo "No $INPUT. Create it: id<TAB>url<TAB>source<TAB>notes"; exit 1; }
touch "$STATE"

if [ "$DRY" -eq 0 ] && ! command -v claude >/dev/null 2>&1; then
  echo "ERROR: Claude Code CLI ('claude') not found on PATH."; exit 1
fi

# One runner at a time.
if ! mkdir "$LOCK" 2>/dev/null; then echo "Another batch run holds $LOCK. Remove it if that run is gone."; exit 1; fi
trap 'rmdir "$LOCK" 2>/dev/null || true' EXIT

state_of()    { awk -F'\t' -v id="$1" '$1==id {s=$2} END {print s}' "$STATE"; }
attempts_of() { awk -F'\t' -v id="$1" '$1==id {a=$3} END {print a+0}' "$STATE"; }
set_state()   { # id status attempts detail (serialized: parallel workers share the file)
  local tmp; tmp="$(mktemp "$STATE.XXXXXX")"
  while ! mkdir "$STATE.lock" 2>/dev/null; do sleep 0.05; done
  { awk -F'\t' -v id="$1" '$1!=id' "$STATE"; printf '%s\t%s\t%s\t%s\n' "$1" "$2" "$3" "$4"; } > "$tmp" && mv "$tmp" "$STATE"
  rmdir "$STATE.lock"
}

process_one() {
  local id="$1" url="$2" tries="$3" out line
  case "$url" in http://*|https://*) ;; *) set_state "$id" failed "$tries" "not an http(s) url"; return;; esac
  local prompt="Read $CODE/batch/batch-prompt.md and follow it exactly. Process this URL: $url"
  set_state "$id" running "$tries" ""
  out="$(cd "$ROOT" && claude -p "$prompt" --allowedTools "Read" "WebFetch" "WebSearch" 2>"$LOGS/$id.err" || true)"
  line="$(printf '%s\n' "$out" | awk -F'\t' 'NF>=7' | tail -n 1)"
  if [ -z "$line" ]; then set_state "$id" failed "$tries" "no valid line returned"; return; fi
  # target archetype territory score legit why url  ->  tracker-additions (target archetype territory score status report notes)
  printf '%s\n' "$line" | awk -F'\t' -v OFS='\t' '
    $4 !~ /^[0-9](\.[0-9])?$/ { exit 3 }
    { st = ($4+0 < 3.5) ? "Skipped" : "Evaluated";
      print $1, $2, $3, $4, st, "", "Batch: " $5 ". " $6 " " $7 }' > "$ADD/$id.tsv.tmp" || { rm -f "$ADD/$id.tsv.tmp"; set_state "$id" failed "$tries" "bad score"; return; }
  mv "$ADD/$id.tsv.tmp" "$ADD/$id.tsv"
  set_state "$id" done "$tries" ""
}

# Build the work list.
WORK="$(mktemp)"
trap 'rmdir "$LOCK" 2>/dev/null || true; rm -f "$WORK"' EXIT
awk -F'\t' 'NR>0 && $1!="id" && $1!="" && $2!="" {print $1 "\t" $2}' "$INPUT" | while IFS="$(printf '\t')" read -r id url; do
  is_int "$id" || continue
  [ "$id" -ge "$START_FROM" ] || continue
  st="$(state_of "$id")"; at="$(attempts_of "$id")"
  if [ "$RETRY_ONLY" -eq 1 ]; then [ "$st" = failed ] && [ "$at" -lt "$MAX_RETRIES" ] || continue
  else [ "$st" = done ] && continue; [ "$st" = failed ] && [ "$at" -ge "$MAX_RETRIES" ] && continue; fi
  printf '%s\t%s\n' "$id" "$url"
done > "$WORK"

COUNT="$(wc -l < "$WORK" | tr -d ' ')"
echo "To process: $COUNT (parallel $PARALLEL, max retries $MAX_RETRIES)"
if [ "$DRY" -eq 1 ]; then cat "$WORK"; echo "(dry run)"; exit 0; fi
[ "$COUNT" -gt 0 ] || { echo "Nothing to do."; exit 0; }

running=0
while IFS="$(printf '\t')" read -r id url; do
  at="$(attempts_of "$id")"; at=$((at + 1))
  process_one "$id" "$url" "$at" &
  running=$((running + 1))
  if [ "$running" -ge "$PARALLEL" ]; then wait; running=0; fi
done < "$WORK"
wait

DONE="$(awk -F'\t' '$2=="done"' "$STATE" | wc -l | tr -d ' ')"; FAILED="$(awk -F'\t' '$2=="failed"' "$STATE" | wc -l | tr -d ' ')"
echo "Done: $DONE, failed: $FAILED (see $LOGS)"
if ls "$ADD"/*.tsv >/dev/null 2>&1; then
  MUSIC_OPS_ROOT="$ROOT" node "$CODE/merge-tracker.mjs" --verify
fi
