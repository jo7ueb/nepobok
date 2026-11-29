# SPDX-License-Identifier: GPL-3.0-or-later
FROM python:3.12-slim-bookworm

ARG TARGETARCH
RUN set -eux; \
    case "${TARGETARCH}" in \
        amd64) checksum=43678c160c3066b139ce30a741670bc5dc8d732fc6d320579f75bcace59397ae ;; \
        arm64) checksum=21cc945f36d452ff4e2b259008d05000132aa30c49cbc0b69a400103bc5a3269 ;; \
        *) echo "Unsupported architecture: ${TARGETARCH}" >&2; exit 1 ;; \
    esac; \
    apt-get update; \
    apt-get install -y --no-install-recommends ca-certificates curl git; \
    curl -fsSL --retry 3 "https://github.com/quarto-dev/quarto-cli/releases/download/v1.8.27/quarto-1.8.27-linux-${TARGETARCH}.deb" -o /tmp/quarto.deb; \
    echo "$checksum  /tmp/quarto.deb" | sha256sum -c -; \
    apt-get install -y --no-install-recommends /tmp/quarto.deb; \
    rm -rf /tmp/quarto.deb /var/lib/apt/lists/*; \
    test "$(quarto --version)" = "1.8.27"

COPY scripts/requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt && rm /tmp/requirements.txt

ENV PYTHONDONTWRITEBYTECODE=1
WORKDIR /workspace
