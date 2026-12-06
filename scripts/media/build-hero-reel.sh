#!/usr/bin/env bash
# Build the homepage hero reel from four Mixkit clips (Mixkit Stock Video Free License).
#   A 4457  Tower Bridge, afternoon to dusk time-lapse   (1080p)
#   B 3977  Sunlight through a curtain                    (2160p)
#   C 3110  Living room, slow pan                         (2160p)
#   D 4009  English green with houses                     (1080p)
# Each cut uses a different transition, and the reel loops seamlessly: it ends by
# dissolving into A's first second, and starts at the frame where that second ends.
#
# Usage: build_hero_reel.sh <clips_dir> <out_dir>
set -euo pipefail
SRC=${1:?clips dir}
OUT=${2:?out dir}
mkdir -p "$OUT"

T=1.2   # transition length (s)
FPS=24
NORM="fps=${FPS},scale=1920:1080:flags=lanczos,setsar=1,format=yuv420p,settb=AVTB"

# Segment lengths (s) after trimming
A_S=4.0; A_E=14.0            # A uses source 4.0-14.0
B_S=1.0; B_L=6.0
C_S=0.4; C_L=6.0
D_S=0.3; D_L=6.2
A_MAIN_S=$(echo "$A_S + $T" | bc); A_MAIN_L=$(echo "$A_E - $A_MAIN_S" | bc)

O1=$(echo "$A_MAIN_L - $T" | bc)
L1=$(echo "$A_MAIN_L + $B_L - $T" | bc)
O2=$(echo "$L1 - $T" | bc)
L2=$(echo "$L1 + $C_L - $T" | bc)
O3=$(echo "$L2 - $T" | bc)
L3=$(echo "$L2 + $D_L - $T" | bc)
O4=$(echo "$L3 - $T" | bc)
echo "offsets: $O1 $O2 $O3 $O4  total: $L3"

ffmpeg -hide_banner -loglevel error -y \
  -i "$SRC/4457-1080.mp4" -i "$SRC/3977-2160.mp4" -i "$SRC/3110-2160.mp4" -i "$SRC/4009-1080.mp4" \
  -filter_complex "
    [0:v]split=2[a0][a1];
    [a0]trim=start=${A_MAIN_S}:end=${A_E},setpts=PTS-STARTPTS,${NORM}[A];
    [a1]trim=start=${A_S}:end=${A_MAIN_S},setpts=PTS-STARTPTS,${NORM}[AH];
    [1:v]trim=start=${B_S}:duration=${B_L},setpts=PTS-STARTPTS,${NORM}[B];
    [2:v]trim=start=${C_S}:duration=${C_L},setpts=PTS-STARTPTS,${NORM}[C];
    [3:v]trim=start=${D_S}:duration=${D_L},setpts=PTS-STARTPTS,${NORM}[D];
    [A][B]xfade=transition=hblur:duration=${T}:offset=${O1}[x1];
    [x1][C]xfade=transition=fade:duration=${T}:offset=${O2}[x2];
    [x2][D]xfade=transition=smoothleft:duration=${T}:offset=${O3}[x3];
    [x3][AH]xfade=transition=smoothup:duration=${T}:offset=${O4}[x4];
    [x4]eq=saturation=0.9:contrast=0.98,format=yuv420p[v]" \
  -map "[v]" -an -c:v libx264 -preset veryslow -crf 12 -pix_fmt yuv420p "$OUT/master.mp4"

ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/master.mp4"

# Desktop H.264 (1080p)
ffmpeg -hide_banner -loglevel error -y -i "$OUT/master.mp4" -an \
  -c:v libx264 -preset veryslow -crf 27 -profile:v high -level 4.0 -pix_fmt yuv420p \
  -g 48 -movflags +faststart "$OUT/hero-1080.mp4"
# Mobile H.264 (720p)
ffmpeg -hide_banner -loglevel error -y -i "$OUT/master.mp4" -an -vf scale=1280:720:flags=lanczos \
  -c:v libx264 -preset veryslow -crf 28 -profile:v high -level 3.1 -pix_fmt yuv420p \
  -g 48 -movflags +faststart "$OUT/hero-720.mp4"
# Desktop VP9 WebM (1080p), two-pass constrained quality
ffmpeg -hide_banner -loglevel error -y -i "$OUT/master.mp4" -an -c:v libvpx-vp9 -b:v 0 -crf 38 \
  -row-mt 1 -tile-columns 2 -deadline good -cpu-used 2 -g 48 -pass 1 -passlogfile "$OUT/vp9" -f null /dev/null
ffmpeg -hide_banner -loglevel error -y -i "$OUT/master.mp4" -an -c:v libvpx-vp9 -b:v 0 -crf 38 \
  -row-mt 1 -tile-columns 2 -deadline good -cpu-used 2 -g 48 -pass 2 -passlogfile "$OUT/vp9" "$OUT/hero-1080.webm"
rm -f "$OUT"/vp9*.log

# Poster = the reel's first frame, so the swap from poster to video is invisible.
# Publish into public/video under versioned names (hero-reel-v<N>-720.mp4, -1080.mp4, -1080.webm,
# -poster.webp, -poster-960.webp): /video is cached for a year, so a new reel needs a new version.
ffmpeg -hide_banner -loglevel error -y -i "$OUT/master.mp4" -frames:v 1 -q:v 3 "$OUT/hero-poster.jpg"
ffmpeg -hide_banner -loglevel error -y -i "$OUT/master.mp4" -frames:v 1 -c:v libwebp -quality 78 "$OUT/hero-poster.webp"
ls -la "$OUT"
