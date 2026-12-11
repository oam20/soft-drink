.PHONY: web-dev web-build web-lint web-typecheck docker-build docker-up docker-down

web-dev:
	npm --prefix apps/web run dev

web-build:
	npm --prefix apps/web run build

web-lint:
	npm --prefix apps/web run lint

web-typecheck:
	npm --prefix apps/web run typecheck

docker-build:
	docker compose build

docker-up:
	docker compose up -d --build

docker-down:
	docker compose down
