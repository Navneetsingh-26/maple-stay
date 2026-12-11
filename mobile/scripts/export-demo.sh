#!/bin/sh
# Builds the browser demo of the app into ../app (served by GitHub Pages at /maple-stay/app/)
set -e
cd "$(dirname "$0")/.."
npx expo export --platform web --output-dir ../app
cp ../app/index.html ../app/404.html
# GitHub Pages only uses a 404.html at the repo root. Serve the app shell there so that
# deep links and refreshes under /maple-stay/app/ work; any other missing page goes home.
python3 - <<'PY'
src = open("../app/index.html", encoding="utf-8").read()
guard = '<script>if(location.pathname.indexOf("/maple-stay/app/")!==0&&location.pathname!=="/maple-stay/app"){location.replace("/maple-stay/");}</script>'
open("../404.html", "w", encoding="utf-8").write(src.replace("<head>", "<head>" + guard, 1))
PY
