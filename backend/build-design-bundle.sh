#!/usr/bin/env bash
# Packs the System Design test bench (live engine, sample app, scenarios) and uploads it for the bench machine.
# The machine downloads this bundle each time it starts.
set -euo pipefail
cd "$(dirname "$0")/.."

STACK=educloud-backend
REGION="${AWS_REGION:-ap-south-1}"
AWS_ARGS=(--region "$REGION")
[ -n "${AWS_PROFILE:-}" ] && AWS_ARGS+=(--profile "$AWS_PROFILE")

BUCKET="$(aws cloudformation describe-stacks --stack-name "$STACK" "${AWS_ARGS[@]}" \
  --query "Stacks[0].Outputs[?OutputKey=='DesignBundleBucket'].OutputValue" --output text)"

STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT
mkdir -p "$STAGE/lab-server" "$STAGE/src/data"
cp lab-server/design-live.mjs lab-server/alias-hooks.mjs lab-server/register.mjs "$STAGE/lab-server/"
cp -r lab-server/design-app "$STAGE/lab-server/design-app"
cp backend/design/design-server.mjs "$STAGE/lab-server/design-server.mjs"
cp src/data/design-scenarios.ts "$STAGE/src/data/design-scenarios.ts"
tar -czf "$STAGE/bundle.tgz" -C "$STAGE" lab-server src
aws s3 cp "$STAGE/bundle.tgz" "s3://$BUCKET/design-bundle.tgz" "${AWS_ARGS[@]}"
echo "Uploaded. The bench machine picks it up the next time it starts."
