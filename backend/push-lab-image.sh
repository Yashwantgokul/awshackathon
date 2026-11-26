#!/usr/bin/env bash
# Builds the lab computer and the gateway (ARM64, matching the Fargate task definitions) and pushes both to ECR.
#
#   ./push-lab-image.sh            push both
#   ./push-lab-image.sh lab        only the student's Linux computer
#   ./push-lab-image.sh gateway    only the terminal/desktop gateway
#   ./push-lab-image.sh runner     only the sandboxed code runner
set -euo pipefail
cd "$(dirname "$0")"

STACK=educloud-backend
REGION="${AWS_REGION:-ap-south-1}"
AWS_ARGS=(--region "$REGION")
[ -n "${AWS_PROFILE:-}" ] && AWS_ARGS+=(--profile "$AWS_PROFILE")
WHAT="${1:-all}"
TAG=latest

output() {
  aws cloudformation describe-stacks --stack-name "$STACK" "${AWS_ARGS[@]}" \
    --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text
}

LAB_REPO="$(output LabRepositoryUri)"
aws ecr get-login-password "${AWS_ARGS[@]}" | docker login --username AWS --password-stdin "${LAB_REPO%%/*}"

if [ "$WHAT" = all ] || [ "$WHAT" = lab ]; then
  docker build --platform linux/arm64 -t "$LAB_REPO:$TAG" lab
  docker push "$LAB_REPO:$TAG"
fi
if [ "$WHAT" = all ] || [ "$WHAT" = gateway ]; then
  GATEWAY_REPO="$(output GatewayRepositoryUri)"
  docker build --platform linux/arm64 -t "$GATEWAY_REPO:$TAG" gateway
  docker push "$GATEWAY_REPO:$TAG"
fi
if [ "$WHAT" = all ] || [ "$WHAT" = runner ]; then
  RUNNER_REPO="$(output RunnerRepositoryUri)"
  docker build --platform linux/arm64 --provenance=false -t "$RUNNER_REPO:$TAG" runner
  docker push "$RUNNER_REPO:$TAG"
  echo "If the runner image changed: aws lambda update-function-code --function-name educloud-runner --image-uri $RUNNER_REPO:$TAG ${AWS_ARGS[*]}"
fi
echo "Pushed. If the gateway image changed, run: aws ecs update-service --cluster educloud-lab --service educloud-gateway --force-new-deployment ${AWS_ARGS[*]}"
