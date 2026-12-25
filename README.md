# Yangi Savat

Django backend with server-rendered store pages and REST API, plus independent
Vue and React frontends in `frontends/vue` and `frontends/react`.

## Project structure

```text
grocery_store/      Django project settings and URL root
shop/               Store app: models, views, API, forms, templates, static, migrations
frontends/
  react/            React + Vite client
  vue/              Vue + Vite client
bot/                Optional standalone Telegram bot (requires aiogram)
requirements.txt   Web release dependencies
requirements-bot.txt  Optional Telegram bot dependencies
.env.example        Environment variable template
```

## Local development

```powershell
python -m pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py runserver
```

Set `DJANGO_DEBUG=1` in `.env` for local development.

The API is available under `/api/`. It uses Django session authentication;
clients should first request `GET /api/csrf/` and send the returned
`csrftoken` cookie as `X-CSRFToken` on write requests.

Main routes: `GET /api/products/`, `/api/auth/{register,login,logout,me}/`,
`/api/cart/`, `/api/cart/items/<product_id>/`, `/api/orders/`,
`POST /api/orders/checkout/`, and staff-only `GET /api/admin/orders/`.

## Frontends

Start the API first. Each Vite app proxies `/api` requests to
`http://127.0.0.1:8000`.

React:

```powershell
cd frontends\react
npm install
npm run dev
```

Vue (use a different port if running both apps at once):

```powershell
cd frontends\vue
npm install
npm run dev -- --port 5174
```

## Release deployment

1. Create `.env` from `.env.example` and set a strong `DJANGO_SECRET_KEY`,
   `DJANGO_DEBUG=0`, and your domain in `DJANGO_ALLOWED_HOSTS` and
   `DJANGO_CSRF_TRUSTED_ORIGINS`.
2. Install dependencies and prepare the database and static files:

```powershell
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py collectstatic --noinput
```

3. Run with a production WSGI server, for example:

```powershell
gunicorn grocery_store.wsgi:application --bind 0.0.0.0:8000
```

`db.sqlite3`, `.env`, `staticfiles/`, `node_modules/` and `dist/` are ignored by
Git. Product catalog data is seeded through migrations, so no database file
needs to be committed.

Optional Telegram bot:

```powershell
python -m pip install -r requirements-bot.txt
set BOT_TOKEN=your-telegram-bot-token
python bot\telegram_bot.py
```
