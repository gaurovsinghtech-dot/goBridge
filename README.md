# Growbridge Connect

A Laravel + React (Inertia.js) CRM/inbox platform — contacts, conversations, campaigns, and automation.

## Stack

- **Backend:** Laravel (PHP) — see [documentation/backend/README.md](documentation/backend/README.md)
- **Frontend:** React 19 + Inertia.js + Vite + Tailwind CSS — see [documentation/frontend/README.md](documentation/frontend/README.md)

## Getting started

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate
npm run dev        # frontend dev server
php artisan serve  # backend dev server
```

## Tests

```bash
php artisan test   # backend
npm run test       # frontend
```
