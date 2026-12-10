#!/bin/sh
# Rebuilds the site's image copies from content/assets (always from scratch, so they mirror assets exactly):
#   quartz/static/web/      2080 px wide PNGs shown on the pages
#   quartz/static/preview/  1200 px JPEGs for shared-link previews (small enough for WhatsApp)
set -e
cd "$(dirname "$0")"
rm -rf quartz/static/web quartz/static/preview
mkdir -p quartz/static/web quartz/static/preview
for f in content/assets/*.png; do
  [ -e "$f" ] || continue
  name=$(basename "$f" | tr ' ' '-')
  w=$(sips -g pixelWidth "$f" | awk '/pixelWidth/{print $2}')
  if [ "$w" -gt 2080 ]; then
    sips -Z 2080 "$f" --out "quartz/static/web/$name" >/dev/null
  else
    cp "$f" "quartz/static/web/$name"
  fi
  sips -s format jpeg -s formatOptions 80 -Z 1200 "$f" --out "quartz/static/preview/${name%.png}.jpg" >/dev/null
done
echo "Web copies: $(ls quartz/static/web | wc -l | tr -d ' ') of $(ls content/assets/*.png | wc -l | tr -d ' ') images"
echo "Preview copies: $(ls quartz/static/preview | wc -l | tr -d ' ')"
