.PHONY: dev build lint typecheck docker-build docker-up docker-down

dev:
	npm run dev

build:
	npm run build

lint:
	npm run lint

typecheck:
	npm run typecheck

docker-build:
	docker compose build

docker-up:
	docker compose up -d --build

docker-down:
	docker compose down
