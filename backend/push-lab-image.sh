#!/usr/bin/env bash
# Builds the lab container (ARM64, matching the Fargate task definition) and pushes it to ECR.
set -euo pipefail
cd "$(dirname "$0")"

STACK=educloud-backend
REGION="${AWS_REGION:-ap-south-1}"
AWS_ARGS=(--region "$REGION")
[ -n "${AWS_PROFILE:-}" ] && AWS_ARGS+=(--profile "$AWS_PROFILE")

REPO="$(aws cloudformation describe-stacks --stack-name "$STACK" "${AWS_ARGS[@]}" \
  --query "Stacks[0].Outputs[?OutputKey=='LabRepositoryUri'].OutputValue" --output text)"
TAG="${1:-latest}"

aws ecr get-login-password "${AWS_ARGS[@]}" | docker login --username AWS --password-stdin "${REPO%%/*}"
docker build --platform linux/arm64 -t "$REPO:$TAG" lab
docker push "$REPO:$TAG"
echo "Pushed $REPO:$TAG"
