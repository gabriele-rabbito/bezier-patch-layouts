#!/bin/sh
# Rebuilds the site's web-size image copies from content/assets.
# Always starts from an empty folder, so it mirrors assets exactly.
set -e
cd "$(dirname "$0")"
rm -rf quartz/static/web
mkdir -p quartz/static/web
for f in content/assets/*.png; do
  [ -e "$f" ] || continue
  name=$(basename "$f" | tr ' ' '-')
  w=$(sips -g pixelWidth "$f" | awk '/pixelWidth/{print $2}')
  if [ "$w" -gt 2080 ]; then
    sips -Z 2080 "$f" --out "quartz/static/web/$name" >/dev/null
  else
    cp "$f" "quartz/static/web/$name"
  fi
done
echo "Web copies: $(ls quartz/static/web | wc -l | tr -d ' ') of $(ls content/assets/*.png | wc -l | tr -d ' ') images"
