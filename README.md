# Veran — Full-Stack E-Commerce Platform

Live demo: [veran.me](https://veran.me)

Veran is a production-style e-commerce application with a customer storefront, Stripe checkout, email verification, and a protected admin workspace.

## What to explore

- Browse products, manage a guest cart, and create a customer account.
- Verify the customer account with your own email, then complete checkout.
- Sign in as an administrator to manage products, inventory, orders, coupons, shipping prices, and refunds.

## Demo access

### Admin workspace

Use this account at [veran.me/login](https://veran.me/login). Admin users are sent to `/admin` after sign-in.

| Field | Value |
| --- | --- |
| Email | `admin@veran.me` |
| Password | `VeranAdmin2026!` |

This is a public demo account. Change its password and remove these credentials before using the project for a real store.

### Customer journey

No customer test account is included. Please register with your own email address so you can confirm the email-verification flow yourself.

Verification is required before checkout and payment are enabled.

### Stripe test payment

Stripe Checkout runs in test mode, so no real payment is made.

| Field | Value |
| --- | --- |
| Card number | `4242 4242 4242 4242` |
| Expiry date | Any future date |
| CVC | Any 3 digits |
| ZIP / postal code | Any valid value |

Use Stripe test cards only. Do not enter a real card number.

## Highlights

- Laravel API with Sanctum authentication and role-based authorization.
- React and TypeScript storefront with responsive customer and admin experiences.
- Customer email verification, saved addresses, order history, and guest-cart merging.
- Stripe Checkout, webhook verification, payment idempotency, and refund handling.
- Inventory reservations and a movement ledger to protect stock during checkout.
- Product, category, image, coupon, and city-based shipping management.

## Technology

| Area | Stack |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Query, Zustand |
| Backend | Laravel 13, PHP 8.2+, Laravel Sanctum |
| Data & jobs | PostgreSQL 15, Redis, Laravel queues and scheduler |
| Payments | Stripe Checkout and webhooks |
| Deployment | Docker Compose, Nginx, GitHub Actions |

## Local setup

### Prerequisites

- Docker Desktop with Docker Compose v2
- A Stripe test account and test API keys
- SMTP credentials to test real email delivery locally

### Start the application

```bash
git clone <repository-url>
cd Ecommerce
cp backend/.env.example backend/.env
docker compose -f compose.yaml -f compose.dev.yaml up -d --build
docker compose exec backend php artisan key:generate
docker compose exec backend php artisan migrate
docker compose exec backend php artisan db:seed
```

The development frontend runs at `http://localhost:3000`. The API runs at `http://localhost:8000`.

### Configure environment values

Set the database, frontend, mail, and Stripe values in `backend/.env` before testing checkout or email verification.

```env
FRONTEND_URL=http://localhost:3000

STRIPE_KEY=pk_test_...
STRIPE_SECRET=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

MAIL_MAILER=smtp
MAIL_HOST=...
MAIL_PORT=587
MAIL_USERNAME=...
MAIL_PASSWORD=...
MAIL_FROM_ADDRESS=...
```

For local webhook forwarding, use the Stripe CLI and put its signing secret in `STRIPE_WEBHOOK_SECRET`.

```bash
stripe listen --forward-to http://localhost:8000/api/stripe/webhook
```

## Deploying the admin account

The database seeder creates or updates only the documented admin account; it does not create customer test users.

Run this once in the deployed backend container after the latest code is available:

```bash
docker compose exec backend php artisan db:seed
```

For a stack started with the production Compose override, include the same files used to start it:

```bash
docker compose -f compose.yaml -f compose.prod.yaml exec backend php artisan db:seed
```

## Quality checks

```bash
docker compose exec backend php artisan test
docker compose exec frontend npm run test
docker compose exec frontend npm run build
```

## Project layout

```text
backend/       Laravel API, database migrations, seeders, tests
frontend/      React storefront and admin dashboard
nginx/         Reverse-proxy configuration
postman/       API collection and environment
```

## Note for reviewers

The admin credentials are intentionally public for portfolio review and must not be reused outside this demo.

Customer accounts are deliberately created by the reviewer to demonstrate registration and email verification end-to-end.
