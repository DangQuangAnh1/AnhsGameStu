#!/usr/bin/env bash
# Sequential img-to-3d queue. Usage: bash tools/img3d/queue.sh <matte dir> <out dir> <jobs file>
# jobs file lines: <name> <faces> <tex>   (<matte dir>/<name>_rgba.png must exist). Skips jobs that already have a .glb.
cd "$(dirname "$0")/../.."
MD="$1"; OD="$2"; JOBS="$3"
CA="${CREATOR_AGENCY:-/e/YTB/creator-agency-skills}"
PY="$CA/third_party/video/runtime/hy3d-venv/Scripts/python.exe"
while read -r name faces tex; do
  [ -z "$name" ] && continue
  [ -s "$OD/$name/$name.glb" ] && { echo "skip $name"; continue; }
  mkdir -p "$OD/$name-prep" "$OD/$name"
  echo "##### $name  $(date +%H:%M:%S)"
  "$PY" -I tools/img3d/prep.py "$OD/$name-prep" front="$MD/${name}_rgba.png" --upscale 2>&1 | tail -1
  bash tools/img3d/run.sh "$OD/$name-prep" "$OD/$name" "$name" 256 "${faces:-40000}" "${tex:-2048}" 2>&1 | grep -E "XONG|LỖI|THIẾU|Error" 
done < "$JOBS"
echo "QUEUE-DONE $(date +%H:%M:%S)"
