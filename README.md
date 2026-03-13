# GymCodex

Modern MERN gym management system with role-based access control.

## Structure
- `client` React + Vite + Tailwind
- `server` Node + Express + MongoDB

## Quick Start
1. Install deps from root:
   - `npm install`
2. Copy env files:
   - `server/.env.example` -> `server/.env`
   - `client/.env.example` -> `client/.env`
3. Run dev servers:
   - `npm run dev`

## Roles
- `super_admin`
- `admin`
- `manager`
- `trainer`
- `member`

## API (starter)
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `POST /api/auth/password-reset`
- `POST /api/auth/reset`
- `GET /api/auth/me`
- `GET /api/members`
- `GET /api/trainers`
- `GET /api/employees`
- `GET /api/salaries`
- `GET /api/income`
- `GET /api/expenses`
- `GET /api/attendance`
- `GET /api/subscriptions`
- `GET /api/invoices`
- `GET /api/reports/summary`
