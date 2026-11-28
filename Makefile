# SPDX-License-Identifier: GPL-3.0-or-later
.DEFAULT_GOAL := help

DOCKER ?= docker
IMAGE ?= nepobok-dev:local
PORT ?= 4200

# The source is read-only. Only generated files may be written to build/.
# Use the caller's UID/GID so generated files remain removable on Linux.
RUN = $(DOCKER) run --rm --init --user "$$(id -u):$$(id -g)" \
      --env HOME=/tmp --env XDG_CACHE_HOME=/tmp/.cache \
      --mount 'type=bind,source=$(CURDIR),target=/workspace,readonly' \
      --mount 'type=bind,source=$(CURDIR)/build,target=/workspace/build'

.PHONY: help setup build preview test preview-fixture check clean

help:
	@printf '%s\n' \
	  'make setup            Dockerイメージの準備' \
	  'make build            正式サイトの生成' \
	  'make preview          正式サイトのローカルプレビュー' \
	  'make test             fixtureの生成と受入検査' \
	  'make preview-fixture  検証用サイトのローカルプレビュー' \
	  'make check            fixtureの検査と正式サイトの生成' \
	  'make clean            生成物(build/)の削除'

setup:
	$(DOCKER) build --tag "$(IMAGE)" .
	mkdir -p build

build: setup
	$(RUN) "$(IMAGE)" sh -ec 'python scripts/prepare_site.py && cd build/site && quarto render'

preview: setup
	$(RUN) -p "127.0.0.1:$(PORT):4200" "$(IMAGE)" sh -ec 'python scripts/prepare_site.py && cd build/site && exec quarto preview --host 0.0.0.0 --port 4200 --no-browser'

test: setup
	$(RUN) "$(IMAGE)" sh -ec 'python scripts/prepare_site.py --fixture && (cd build/fixture && quarto render) && python scripts/check_fixture.py'

preview-fixture: setup
	$(RUN) -p "127.0.0.1:$(PORT):4200" "$(IMAGE)" sh -ec 'python scripts/prepare_site.py --fixture && cd build/fixture && exec quarto preview --host 0.0.0.0 --port 4200 --no-browser'

check: test build

clean:
	rm -rf build/
