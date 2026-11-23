#!/usr/bin/env bash
# Deploys the EduCloud backend. Prompts for the Google keys so the secret never
# lands in shell history, git or a file.
set -euo pipefail
cd "$(dirname "$0")"

PROFILE_ARGS=()
[ -n "${AWS_PROFILE:-}" ] && PROFILE_ARGS=(--profile "$AWS_PROFILE")
REGION="${AWS_REGION:-ap-south-1}"

read -r -p "Google OAuth client ID (blank to skip Google): " GOOGLE_ID
GOOGLE_SECRET=""
if [ -n "$GOOGLE_ID" ]; then
  read -r -s -p "Google OAuth client secret (hidden): " GOOGLE_SECRET
  echo
fi

export SAM_CLI_TELEMETRY=0
sam build
sam deploy \
  --stack-name educloud-backend \
  --region "$REGION" \
  --capabilities CAPABILITY_IAM \
  --resolve-s3 \
  --no-confirm-changeset \
  --no-fail-on-empty-changeset \
  --parameter-overrides "GoogleClientId=$GOOGLE_ID" "GoogleClientSecret=$GOOGLE_SECRET" \
  ${PROFILE_ARGS[@]+"${PROFILE_ARGS[@]}"}

echo
aws cloudformation describe-stacks --stack-name educloud-backend --region "$REGION" \
  --query 'Stacks[0].Outputs[].[OutputKey,OutputValue]' --output table ${PROFILE_ARGS[@]+"${PROFILE_ARGS[@]}"}
