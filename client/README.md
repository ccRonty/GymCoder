# GymCodex Client

Frontend application for the GymCodex MERN gym management system.

## Tech Stack
- React 18
- Vite
- Tailwind CSS
- React Router

## Project Structure
```
client/
  src/
    api/
    components/
    context/
    hooks/
    layouts/
    pages/
    App.jsx
    main.jsx
    index.css
  index.html
  tailwind.config.js
  postcss.config.js
  vite.config.js
```

## Environment Variables
Create `client/.env` based on `client/.env.example`.

Required:
- `VITE_API_URL` Backend API base URL (default `http://localhost:5000/api`)

## Running the Client
From repo root:
```
npm run dev:client
```

Or from `client/`:
```
npm run dev
```

## Authentication Flow
- Login calls `POST /api/auth/login`
- Tokens stored in `localStorage`
- Access token used for API requests
- Refresh token used to refresh access token on 401

## Pages
- Dashboard
- Members
- Attendance
- Subscriptions
- Trainers
- Employees
- Salaries
- Invoices
- Income
- Expenses
- Reports
- Login

## CRUD UI
Each list page includes:
- Search / filters
- Pagination
- Create / Edit modal
- Delete confirmation

## Invoice Print
Invoices support a Print action that opens a new tab with a clean invoice layout
and triggers the browser print dialog for PDF export.

## Reports CSV
Reports page provides a Download CSV action from `/api/reports/summary.csv`.

## Styling
- Custom theme in `tailwind.config.js`
- Shared utility classes in `src/index.css`
- Layout shell in `src/layouts/AppShell.jsx`

## API Client
`src/api/client.js` handles:
- Token storage
- Refresh flow on 401
- Common helpers for resource CRUD

## Common UI Components
- `Modal`
- `ConfirmDialog`
- `Pagination`
- `ProtectedRoute`

## Troubleshooting
- If API calls fail, verify `VITE_API_URL`.
- If you see CORS errors, set `CORS_ORIGIN` in server env.
- If Tailwind styles do not load, check `postcss.config.js`.
