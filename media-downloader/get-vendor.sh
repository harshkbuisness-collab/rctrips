#!/bin/sh
# Downloads the libraries into vendor/ (needed only when working from the repository; the zip has them).
set -e
cd "$(dirname "$0")"; T=$(mktemp -d); mkdir -p vendor
get() { npm pack "$1" --silent --pack-destination "$T" >/dev/null; mkdir "$T/x"; tar xzf "$T"/*.tgz -C "$T/x" --strip-components=1; }
get @huggingface/transformers@4.3.2; cp "$T/x/dist/transformers.min.js" "$T/x/LICENSE" vendor/; rm -r "$T"/*
get onnxruntime-web@1.31.0-dev.20260914-8d85527a0; cp "$T"/x/dist/ort-wasm-simd-threaded.asyncify.* vendor/; rm -r "$T"/*
get @breezystack/lamejs@1.2.7; cp "$T/x/dist/lamejs.js" vendor/; cp "$T/x/LICENSE" vendor/LICENSE-lamejs
rm -r "$T"; ls vendor
