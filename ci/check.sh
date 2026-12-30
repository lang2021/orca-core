#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
npm run check
npm run build
npm run typecheck
npm run test:subsystem
npm run test:native-lock
exec npm run test:runtime
