.PHONY: web-dev web-build web-lint web-typecheck

web-dev:
	npm --prefix apps/web run dev

web-build:
	npm --prefix apps/web run build

web-lint:
	npm --prefix apps/web run lint

web-typecheck:
	npm --prefix apps/web run typecheck
