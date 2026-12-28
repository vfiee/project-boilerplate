#!/usr/bin/env sh
set -e

SERVICE="${1:-gateway}"
TAG="${2:-local}"
IMAGE="nestjs-bp/${SERVICE}:${TAG}"

echo "Building ${IMAGE} ..."
docker build --build-arg SERVICE="${SERVICE}" -t "${IMAGE}" -f dockerfile .
