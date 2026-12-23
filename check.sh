#!/bin/bash
set -eu
cd "$(dirname "$0")"
mkdir -p .sandbox dist
export npm_config_cache="$PWD/.sandbox/cache"
rm -f dist/*.tgz
npm pack --pack-destination dist --silent
tar tzf dist/*.tgz
if tar xOzf dist/*.tgz | grep -aE '/Users/|/private/tmp/'; then exit 1; fi
cp *.mjs shared.js .sandbox/
cd .sandbox
test -f package.json || echo '{"private":true,"type":"module"}' >package.json
npm install --no-audit --no-fund jsdom@26 esbuild sanitize-html jquery@3.7.1 bootstrap@5 summernote@0.9.1 ../dist/*.tgz
trap '../sandbox.sh stop' EXIT
for phase in install reinstall remove restore; do
 case $phase in
 reinstall|restore) npm install --no-audit --no-fund --force ../dist/*.tgz;;
 remove) npm uninstall --no-audit --no-fund summernote-plandalf;;
 esac
 ../sandbox.sh start
 node http.mjs "$phase"
 if [[ $phase == restore ]]; then node inspect.mjs; fi
 ../sandbox.sh stop
done
if ! compgen -G "$HOME/Library/Application Support/Herd/config/nvm/versions/node/*/bin/node" >/dev/null; then node test.mjs; exit; fi
for runtime in "$HOME/Library/Application Support/Herd/config/nvm/versions/node/"*/bin/node;do
 "$runtime" -v
 "$runtime" test.mjs
done
