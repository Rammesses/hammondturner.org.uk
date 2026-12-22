# Developer shortcuts for hammond-turner.org.uk. Run `make` (or `make help`) to list targets.

GRUNT := npx grunt
BOWER := npx bower

# Karma runs headless Chrome by default; fall back to Chromium when Chrome isn't installed.
ifeq ($(origin KARMA_BROWSER), undefined)
  ifeq ($(shell command -v google-chrome google-chrome-stable 2>/dev/null),)
    ifneq ($(shell command -v chromium chromium-browser 2>/dev/null),)
      export KARMA_BROWSER := ChromiumHeadless
    endif
  endif
endif

.DEFAULT_GOAL := help
.PHONY: help install lint test build check serve serve-dist audit clean

help: ## List available targets
	@grep -hE '^[a-zA-Z_-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "}; {printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2}'

install: ## Install npm and bower dependencies
	npm ci
	$(BOWER) install --config.interactive=false

lint: ## Run jshint over app and test code
	$(GRUNT) jshint

test: ## Run unit tests in headless Chrome
	$(GRUNT) test

build: ## Build the production site into dist/
	$(GRUNT) build

check: lint test build ## Lint, test and build

serve: ## Run the dev server with live reload on http://localhost:9000
	$(GRUNT) serve --no-open

serve-dist: ## Build, then serve dist/ on http://localhost:9000
	$(GRUNT) serve:dist --no-open

audit: ## Show known vulnerabilities in npm dependencies
	npm audit

clean: ## Remove build output
	rm -rf dist .tmp
