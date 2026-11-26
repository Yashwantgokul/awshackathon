#!/usr/bin/env bash
# Builds the Expo web app and publishes it to the S3 + CloudFront site from the
# educloud-backend stack. Safe to run repeatedly.
#
#   ./deploy-web.sh
set -euo pipefail
cd "$(dirname "$0")/.."   # repository root

STACK=educloud-backend
REGION="${AWS_REGION:-ap-south-1}"
AWS_ARGS=(--region "$REGION")
[ -n "${AWS_PROFILE:-}" ] && AWS_ARGS+=(--profile "$AWS_PROFILE")

output() {
  aws cloudformation describe-stacks --stack-name "$STACK" "${AWS_ARGS[@]}" \
    --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text
}
BUCKET="$(output WebBucketName)"
DISTRIBUTION="$(output WebDistributionId)"
URL="$(output WebUrl)"
if [ -z "$BUCKET" ] || [ "$BUCKET" = "None" ]; then
  echo "The stack has no web hosting yet. Run backend/deploy.sh first." >&2
  exit 1
fi

OUT=dist
rm -rf "$OUT"
npx expo export --platform web --output-dir "$OUT"

# Hashed build files never change under the same name, so browsers may keep them for a year.
aws s3 sync "$OUT" "s3://$BUCKET" "${AWS_ARGS[@]}" --delete \
  --exclude "*" --include "_expo/*" --include "assets/*" \
  --cache-control "public,max-age=31536000,immutable"
# Everything else (index.html and friends) must always be re-checked, or users get a stale app.
aws s3 sync "$OUT" "s3://$BUCKET" "${AWS_ARGS[@]}" --delete \
  --exclude "_expo/*" --exclude "assets/*" \
  --cache-control "no-cache"

aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION" --paths "/*" "${AWS_ARGS[@]}" \
  --query 'Invalidation.[Id,Status]' --output text
echo
echo "Published: $URL"
