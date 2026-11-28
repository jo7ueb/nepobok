# SPDX-License-Identifier: GPL-3.0-or-later
.DEFAULT_GOAL := help

PYTHON ?= python3
VENV_PYTHON := .venv/bin/python
DEPS_STAMP := .venv/.requirements-installed

.PHONY: help setup build preview test preview-fixture check clean

help:
	@printf '%s\n' \
	  'make setup            Python依存関係の準備' \
	  'make build            正式サイトの生成' \
	  'make preview          正式サイトのローカルプレビュー' \
	  'make test             fixtureの生成と受入検査' \
	  'make preview-fixture  検証用サイトのローカルプレビュー' \
	  'make check            fixtureの検査と正式サイトの生成' \
	  'make clean            生成物(build/)の削除'

$(VENV_PYTHON):
	$(PYTHON) -m venv .venv

$(DEPS_STAMP): scripts/requirements.txt $(VENV_PYTHON)
	$(VENV_PYTHON) -m pip install -r scripts/requirements.txt
	touch $@

setup: $(DEPS_STAMP)

build: setup
	$(VENV_PYTHON) scripts/prepare_site.py
	cd build/site && quarto render

preview: setup
	$(VENV_PYTHON) scripts/prepare_site.py
	cd build/site && quarto preview --host 127.0.0.1

test: setup
	$(VENV_PYTHON) scripts/prepare_site.py --fixture
	cd build/fixture && quarto render
	$(VENV_PYTHON) scripts/check_fixture.py

preview-fixture: setup
	$(VENV_PYTHON) scripts/prepare_site.py --fixture
	cd build/fixture && quarto preview --host 127.0.0.1

check: test build

clean:
	rm -rf build/
