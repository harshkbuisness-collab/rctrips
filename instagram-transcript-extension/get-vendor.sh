#!/bin/sh
# Downloads the speech libraries into vendor/ (needed only when working from the repository; the zip has them).
set -e
cd "$(dirname "$0")"; T=$(mktemp -d); mkdir -p vendor
npm pack @huggingface/transformers@4.3.2 onnxruntime-web@1.31.0-dev.20260914-8d85527a0 --silent --pack-destination "$T" >/dev/null
for f in "$T"/*.tgz; do tar xzf "$f" -C "$T"; [ -f "$T/package/dist/transformers.min.js" ] && cp "$T/package/dist/transformers.min.js" "$T/package/LICENSE" vendor/ || cp "$T"/package/dist/ort-wasm-simd-threaded.asyncify.* vendor/; rm -r "$T/package"; done
rm -r "$T"; ls vendor
