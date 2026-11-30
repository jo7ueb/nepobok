#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-or-later
# Usage: prepare-image.sh DOCKER KIND LOCAL_TAG MODE
set -eu
docker=$1
kind=$2
local_tag=$3
mode=$4
case "$kind" in
    dev) file=Dockerfile; inputs='Dockerfile .dockerignore scripts/requirements.txt' ;;
    deploy) file=Dockerfile.deploy; inputs='Dockerfile.deploy .dockerignore' ;;
    *) echo "Unknown image kind: $kind" >&2; exit 2 ;;
esac
case "$mode" in local|read|publish) ;; *) echo "Unknown image mode: $mode" >&2; exit 2 ;; esac
if command -v sha256sum >/dev/null 2>&1; then
    hash() { sha256sum "$@"; }
else
    hash() { shasum -a 256 "$@"; }
fi
platform=${DOCKER_DEFAULT_PLATFORM:-}
if [ -z "$platform" ]; then
    case $("$docker" info --format '{{.Architecture}}') in
        x86_64|amd64) platform=linux/amd64 ;;
        aarch64|arm64) platform=linux/arm64 ;;
        *) echo 'Unsupported Docker architecture' >&2; exit 2 ;;
    esac
fi
case "$platform" in linux/amd64|linux/arm64) ;; *) echo "Unsupported platform: $platform" >&2; exit 2 ;; esac
arch=${platform#linux/}
for input in $inputs; do
    [ -f "$input" ] || { echo "Missing build input: $input" >&2; exit 1; }
done
key=$({ printf 'nepobok-image-v1\n%s\n%s\n' "$kind" "$platform"; hash $inputs; } | hash | cut -d ' ' -f1)
case "$key" in ''|*[!0-9a-f]*) echo 'Invalid image key' >&2; exit 2 ;; esac
[ "${#key}" -eq 64 ]
registry="ghcr.io/jo7ueb/nepobok-$kind:$arch-$key"
label=info.nepobok.image-input
start=$(date +%s)
result() {
    elapsed=$(( $(date +%s) - start ))
    printf 'image_prepare kind=%s result=%s seconds=%s key=%s\n' "$kind" "$1" "$elapsed" "$key"
    if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
        printf -- '- Image %s: %s (%s s, `%s`)\n' "$kind" "$1" "$elapsed" "$key" >> "$GITHUB_STEP_SUMMARY"
    fi
}
matches() {
    actual=$("$docker" image inspect --format '{{.Architecture}} {{index .Config.Labels "info.nepobok.image-input"}}' "$1" 2>/dev/null) || return 1
    [ "$actual" = "$arch $key" ]
}
if matches "$local_tag"; then
    result local-hit
    exit 0
fi
publish=false
if [ "$mode" != local ]; then
    # Never run a registry image whose platform or input label does not match.
    # Only trusted trunk may publish; transient pull failures are not a cache miss.
    pull_log=$(mktemp)
    trap 'rm -f "$pull_log"' EXIT HUP INT TERM
    if "$docker" pull --platform "$platform" "$registry" >"$pull_log" 2>&1; then
        cat "$pull_log"
        if ! matches "$registry"; then
            echo "Registry image metadata mismatch: $registry" >&2
            exit 1
        fi
        "$docker" tag "$registry" "$local_tag"
        result registry-hit
        exit 0
    fi
    cat "$pull_log" >&2
    if [ "$mode" = publish ] && {
        grep -Eiq 'manifest unknown|name unknown|manifest .* not found' "$pull_log" ||
        grep -Fq "$registry: not found" "$pull_log"
    }; then
        publish=true
    fi
fi
"$docker" build --pull --platform "$platform" -f "$file" --label "$label=$key" \
    --label org.opencontainers.image.source=https://github.com/jo7ueb/nepobok \
    --tag "$local_tag" .
if ! matches "$local_tag"; then
    echo 'Built image metadata mismatch' >&2
    exit 1
fi
if [ "$publish" = true ]; then
    "$docker" tag "$local_tag" "$registry"
    if "$docker" push "$registry"; then
        result built-published
    else
        echo 'WARNING: GHCR push failed; using locally built image' >&2
        result built-push-failed
    fi
elif [ "$mode" = local ]; then
    result local-build
else
    result built-fallback
fi
