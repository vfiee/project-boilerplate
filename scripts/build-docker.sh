#!/usr/bin/env sh
set -eu

SERVICE="${1:-gateway}"
TAG="${2:-local}"
IMAGE="nestjs-bp/${SERVICE}:${TAG}"

case "${SERVICE}" in
  gateway)
    PORT="7002"
    HEALTH_PATH="/health/live"
    ;;
  identity-service)
    PORT="7003"
    HEALTH_PATH="/system/health/live"
    ;;
  audit-service)
    PORT="7004"
    HEALTH_PATH="/audit/health"
    ;;
  infra-service)
    PORT="7005"
    HEALTH_PATH="/infra/health"
    ;;
  demo-service)
    PORT="7006"
    HEALTH_PATH="/demo/health"
    ;;
  *)
    echo "Unknown service: ${SERVICE}" >&2
    exit 1
    ;;
esac

echo "Building ${IMAGE} (port=${PORT}, health=${HEALTH_PATH}) ..."
docker build \
  --build-arg SERVICE="${SERVICE}" \
  --build-arg PORT="${PORT}" \
  --build-arg HEALTH_PATH="${HEALTH_PATH}" \
  -t "${IMAGE}" \
  -f dockerfile .
