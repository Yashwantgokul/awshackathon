#!/usr/bin/env bash
# Deploys the EduCloud backend (stack educloud-backend).
#
#   ./deploy.sh              deploy; asks for Google keys only if you want to change them
#   PREVIEW=1 ./deploy.sh    build and show the changeset without applying it
#
# The Google secret is read from the terminal with hidden input, so it never
# lands in shell history, git or a file.
set -euo pipefail
cd "$(dirname "$0")"

STACK=educloud-backend
REGION="${AWS_REGION:-ap-south-1}"
AWS_ARGS=(--region "$REGION")
[ -n "${AWS_PROFILE:-}" ] && AWS_ARGS+=(--profile "$AWS_PROFILE")

stack_exists() {
  aws cloudformation describe-stacks --stack-name "$STACK" "${AWS_ARGS[@]}" >/dev/null 2>&1
}

OVERRIDES=()

# Lab networking: the default VPC and its public subnets.
VPC_ID="$(aws ec2 describe-vpcs "${AWS_ARGS[@]}" --filters Name=isDefault,Values=true --query 'Vpcs[0].VpcId' --output text)"
SUBNETS="$(aws ec2 describe-subnets "${AWS_ARGS[@]}" --filters Name=vpc-id,Values="$VPC_ID" Name=default-for-az,Values=true --query 'Subnets[].SubnetId' --output text | tr '\t' ',')"
if [ "$VPC_ID" = "None" ] || [ -z "$SUBNETS" ]; then
  echo "No default VPC found in $REGION. Pass your own with LabVpcId / LabSubnetIds." >&2
  exit 1
fi
OVERRIDES+=("LabVpcId=$VPC_ID" "LabSubnetIds=$SUBNETS")

# Google keys: when the stack exists, leaving these blank keeps the current values.
if stack_exists; then
  read -r -p "Google OAuth client ID (Enter to keep the current Google settings): " GOOGLE_ID
else
  read -r -p "Google OAuth client ID (blank to skip Google): " GOOGLE_ID
fi
if [ -n "$GOOGLE_ID" ]; then
  read -r -s -p "Google OAuth client secret (hidden): " GOOGLE_SECRET
  echo
  OVERRIDES+=("GoogleClientId=$GOOGLE_ID" "GoogleClientSecret=$GOOGLE_SECRET")
elif ! stack_exists; then
  OVERRIDES+=("GoogleClientId=" "GoogleClientSecret=")
fi

export SAM_CLI_TELEMETRY=0
sam build

EXTRA=()
[ -n "${PREVIEW:-}" ] && EXTRA+=(--no-execute-changeset)

sam deploy \
  --stack-name "$STACK" \
  --region "$REGION" \
  --capabilities CAPABILITY_IAM \
  --resolve-s3 \
  --no-confirm-changeset \
  --no-fail-on-empty-changeset \
  --parameter-overrides "${OVERRIDES[@]}" \
  ${AWS_PROFILE:+--profile "$AWS_PROFILE"} \
  ${EXTRA[@]+"${EXTRA[@]}"}

echo
aws cloudformation describe-stacks --stack-name "$STACK" "${AWS_ARGS[@]}" \
  --query 'Stacks[0].Outputs[].[OutputKey,OutputValue]' --output table
