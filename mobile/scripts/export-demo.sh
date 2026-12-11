#!/bin/sh
# Builds the browser demo of the app into ../app (served by GitHub Pages at /maple-stay/app/)
set -e
cd "$(dirname "$0")/.."
npx expo export --platform web --output-dir ../app
cp ../app/index.html ../app/404.html
