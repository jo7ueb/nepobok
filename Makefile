# SPDX-License-Identifier: GPL-3.0-or-later
.DEFAULT_GOAL := help

DOCKER ?= docker
IMAGE ?= nepobok-dev:local
PORT ?= 4200
DEPLOY_IMAGE ?= nepobok-deploy:local
IMAGE_CACHE_MODE ?= local
INCREMENTAL_RENDER ?= 0
SITE_ONLY ?= 0
DEPLOY_TAG ?= local-$$(date +%s)-$$$$

# The source is read-only. Only generated files may be written to build/.
# Use the caller's UID/GID so generated files remain removable on Linux.
RUN = $(DOCKER) run --rm --init --user "$$(id -u):$$(id -g)" \
      --env HOME=/tmp --env XDG_CACHE_HOME=/tmp/.cache \
      --mount 'type=bind,source=$(CURDIR),target=/workspace,readonly' \
      --mount 'type=bind,source=$(CURDIR)/build,target=/workspace/build'

.PHONY: help setup build preview test preview-fixture check clean validate deploy-setup deploy-check deploy

# Deployment container receives only the public output and configuration.
DEPLOY_RUN = $(DOCKER) run --rm --init --user "$$(id -u):$$(id -g)" \
      --env HOME=/tmp --env CI=true --env WRANGLER_SEND_METRICS=false \
      --tmpfs /workspace/.wrangler:rw,nosuid,nodev,mode=1777 \
      --mount 'type=bind,source=$(CURDIR)/build/site/_site,target=/workspace/assets,readonly' \
      --mount 'type=bind,source=$(CURDIR)/wrangler.jsonc,target=/workspace/wrangler.jsonc,readonly'

help:
	@printf '%s\n' \
	  'make setup            Dockerイメージの準備' \
	  'make build            正式サイトの生成' \
	  'make preview          正式サイトのローカルプレビュー' \
	  'make test             fixtureの生成と受入検査' \
	  'make preview-fixture  検証用サイトのローカルプレビュー' \
	  'make validate         正本のメタデータ・参照検査' \
	  'make check            全品質検査と正式サイトの生成' \
	  'make deploy-check     公開設定のdry run（認証不要）' \
	  'make deploy           検査済み成果物の公開（認証必要）' \
	  'make clean            生成物(build/)の削除'

setup:
	sh scripts/prepare-image.sh "$(DOCKER)" dev "$(IMAGE)" "$(IMAGE_CACHE_MODE)"
	mkdir -p build

build: setup
	$(RUN) "$(IMAGE)" sh -ec 'python scripts/prepare_site.py && cd build/site && quarto render'

preview: setup
	$(RUN) -p "127.0.0.1:$(PORT):4200" "$(IMAGE)" sh -ec 'python scripts/prepare_site.py && cd build/site && exec quarto preview --host 0.0.0.0 --port 4200 --no-browser'

test: setup
	$(RUN) "$(IMAGE)" sh -ec 'python -m unittest discover -s scripts -p 'test_change_history.py' && python -m unittest discover -s scripts -p 'test_review_summary.py' && python -m unittest discover -s scripts -p 'test_article_contracts.py' && python scripts/prepare_site.py --fixture && (cd build/fixture && quarto render) && python scripts/check_fixture.py'

preview-fixture: setup
	$(RUN) -p "127.0.0.1:$(PORT):4200" "$(IMAGE)" sh -ec 'python scripts/prepare_site.py --fixture && cd build/fixture && exec quarto preview --host 0.0.0.0 --port 4200 --no-browser'

validate: setup
	$(RUN) "$(IMAGE)" python scripts/validate.py source

check: setup
	$(RUN) "$(IMAGE)" python scripts/check.py $(if $(filter 1,$(INCREMENTAL_RENDER)),--incremental,) $(if $(filter 1,$(SITE_ONLY)),--site-only,)

clean:
	rm -rf build/

deploy-setup:
	sh scripts/prepare-image.sh "$(DOCKER)" deploy "$(DEPLOY_IMAGE)" "$(IMAGE_CACHE_MODE)"

deploy-check: deploy-setup
	test -f build/site/_site/index.html
	$(DEPLOY_RUN) "$(DEPLOY_IMAGE)" wrangler versions upload --dry-run

# No build or secret injection into the site-generation container here.
# Run make check first, on the same trusted commit.
deploy: deploy-check
	@test -n "$$CLOUDFLARE_API_TOKEN" && test -n "$$CLOUDFLARE_ACCOUNT_ID" || { echo 'Missing Cloudflare credentials' >&2; exit 1; }
	$(DEPLOY_RUN) --env CLOUDFLARE_API_TOKEN --env CLOUDFLARE_ACCOUNT_ID --env "DEPLOY_TAG=$(DEPLOY_TAG)" "$(DEPLOY_IMAGE)" sh -ec 'wrangler versions list --json >/dev/null && wrangler versions upload --tag "$$DEPLOY_TAG" && wrangler versions deploy --version-tag "$$DEPLOY_TAG" --yes'
