#!/usr/bin/env bash
# img-to-3d: ảnh đã prep (front/left/back/right/top.png) -> hình khối Hunyuan3D-2mv -> dán màu ảnh + bake -> GLB + ảnh xem 5 góc.
# Dùng: bash tools/img3d/run.sh <thư mục ảnh đã prep> <thư mục ra> <tên> [octree=256] [faces=150000] [tex=2048]
# Ảnh xem 5 góc render Cycles + HDRI Poly Haven (CC0) nếu có third_party/video/runtime/hdri/studio_small_08.hdr, không thì Eevee đèn tay.
set -euo pipefail
cd "$(dirname "$0")/../.."
# Runtime (Blender 4.2, Hunyuan3D venv, models, HDRI) stays in the creator-agency-skills checkout; override with CREATOR_AGENCY=<path>.
CA_UNIX="${CREATOR_AGENCY:-/e/YTB/creator-agency-skills}"
CA="$(cd "$CA_UNIX" && (pwd -W 2>/dev/null || pwd))"
IN="$1"; OUT="$2"; NAME="$3"; OCT="${4:-256}"; FACES="${5:-150000}"; TEX="${6:-2048}"
ROOT="$(pwd -W 2>/dev/null || pwd)"
PY="$CA_UNIX"/third_party/video/runtime/hy3d-venv/Scripts/python.exe
BL="$CA_UNIX"/third_party/video/runtime/blender/blender-4.2.23-windows-x64/blender.exe
for f in "$PY" "$BL" "$CA_UNIX"/third_party/video/sources/Hunyuan3D-2/hy3dgen; do
  [ -e "$f" ] || { echo "THIẾU $f - cài theo .claude/skills/img-to-3d/SETUP.md (trong creator-agency-skills)"; exit 2; }
done
mkdir -p "$OUT"
export HF_HOME="$CA/third_party/video/runtime/hf-cache"
export HY3DGEN_MODELS="$CA/third_party/video/runtime/hy3d-models"
echo "== 1/3 hình khối (Hunyuan3D-2mv turbo, khoảng 4-5 phút trên GTX 1660S)"
"$PY" -I tools/img3d/hy3d_mv.py "$CA/third_party/video/sources/Hunyuan3D-2" "$IN" "$OUT/$NAME-shape.glb" "$OCT" 5 2>&1 | grep -E "views|load|gen|faces|Error|Traceback|out of memory" || true
[ -s "$OUT/$NAME-shape.glb" ] || { echo "LỖI: không ra hình khối"; exit 1; }
echo "== 2/3 dán màu + bake + xuất GLB"
"$BL" -b --factory-startup -P tools/img3d/bl_project.py -- "$OUT/$NAME-shape.glb" "$IN" "$OUT/$NAME.glb" "$FACES" "$TEX" 2>&1 | grep -E "FACES|VIEW|BAKE|DONE|Error|Traceback"
[ -s "$OUT/$NAME.glb" ] || { echo "LỖI: không xuất được GLB"; exit 1; }
echo "== 3/3 ảnh xem 5 góc"
HDRI="$CA/third_party/video/runtime/hdri/studio_small_08.hdr"; [ -e "$HDRI" ] || HDRI=""
"$BL" -b --factory-startup -P tools/img3d/bl_turn.py -- "$OUT/$NAME.glb" "$OUT/$NAME-turn" 0 "$HDRI" 2>&1 | grep -E "Error|Traceback" || true
"$PY" -I -c "
import sys; from PIL import Image
d=sys.argv[1]; c=Image.new('RGB',(2500,500))
for i,a in enumerate((0,45,90,180,270)): c.paste(Image.open(f'{d}/t{a:03d}.png').convert('RGB'),(i*500,0))
c.save(sys.argv[2])" "$OUT/$NAME-turn" "$OUT/$NAME-preview.png"
echo "XONG: $OUT/$NAME.glb  |  xem: $OUT/$NAME-preview.png"
