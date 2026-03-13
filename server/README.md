# GymCodex Server

Backend API for the GymCodex MERN gym management system.

## Tech Stack
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication (access + refresh tokens)
- Zod for validation

## Project Structure
```
server/
  src/
    app.js
    server.js
    config/
      db.js
    controllers/
    middleware/
    models/
    routes/
    utils/
```

## Environment Variables
Create `server/.env` based on `server/.env.example`.

Required:
- `MONGODB_URI` MongoDB connection string
- `JWT_SECRET` secret used to sign access tokens

Optional:
- `PORT` default `5000`
- `ACCESS_TOKEN_TTL` default `15m`
- `REFRESH_TOKEN_DAYS` default `7`
- `RESET_TOKEN_MINUTES` default `30`
- `CORS_ORIGIN` comma-separated allowed origins
- `ALLOW_PUBLIC_SIGNUP` `true`/`false`

## Running the Server
From repo root:
```
npm run dev:server
```

Or from `server/`:
```
npm run dev
```

## Authentication
### Roles
- `super_admin`
- `admin`
- `manager`
- `trainer`
- `member`

### Tokens
- Access token: short-lived JWT used for API access
- Refresh token: long-lived opaque token stored in DB

### Endpoints
- `POST /api/auth/register`
  - Creates user (only public for first user unless `ALLOW_PUBLIC_SIGNUP=true`)
- `POST /api/auth/login`
  - Returns `{ accessToken, refreshToken, user }`
- `POST /api/auth/refresh`
  - Exchanges refresh token for new access + refresh tokens
- `POST /api/auth/logout`
  - Revokes refresh token
- `POST /api/auth/password-reset`
  - Generates reset token (returned in response for dev)
- `POST /api/auth/reset`
  - Reset password using token
- `GET /api/auth/me`
  - Returns current user

## Common API Patterns
### List endpoints
All list endpoints support pagination and filters and return:
```
{ items, total, page, limit }
```

Query params:
- `page` number (default 1)
- `limit` number (default 10)
- `q` search string (supported on most lists)
- `status` filter (where applicable)
- `from`, `to` date range (where applicable)

### Errors
Zod validation errors return:
```
{
  "message": "Validation failed",
  "details": [ ... ]
}
```

## API Reference
Base URL: `http://localhost:5000/api`

### Members
- `GET /members`
- `GET /members/:id`
- `POST /members`
- `PUT /members/:id`
- `DELETE /members/:id`

### Trainers
- `GET /trainers`
- `GET /trainers/:id`
- `POST /trainers`
- `PUT /trainers/:id`
- `DELETE /trainers/:id`

### Employees
- `GET /employees`
- `GET /employees/:id`
- `POST /employees`
- `PUT /employees/:id`
- `DELETE /employees/:id`

### Salaries
- `GET /salaries`
- `GET /salaries/:id`
- `POST /salaries`
- `PUT /salaries/:id`
- `DELETE /salaries/:id`

### Income
- `GET /income`
- `GET /income/:id`
- `POST /income`
- `PUT /income/:id`
- `DELETE /income/:id`

### Expenses
- `GET /expenses`
- `GET /expenses/:id`
- `POST /expenses`
- `PUT /expenses/:id`
- `DELETE /expenses/:id`

### Attendance
- `GET /attendance`
- `GET /attendance/:id`
- `POST /attendance`
- `PUT /attendance/:id`
- `DELETE /attendance/:id`

### Subscriptions
- `GET /subscriptions`
- `GET /subscriptions/:id`
- `POST /subscriptions`
- `PUT /subscriptions/:id`
- `DELETE /subscriptions/:id`

### Invoices
- `GET /invoices`
- `GET /invoices/:id`
- `POST /invoices`
- `PUT /invoices/:id`
- `DELETE /invoices/:id`

### Reports
- `GET /reports/summary`
- `GET /reports/summary.csv`

## Data Models (Summary)
### User
- `name`, `email`, `password`, `role`, `phone`, `status`

### Member
- `fullName`, `email`, `phone`, `membershipPlan`, `startDate`, `endDate`, `status`

### Trainer
- `fullName`, `email`, `phone`, `specialty`, `experienceYears`, `salaryBase`, `status`

### Employee
- `fullName`, `email`, `phone`, `roleTitle`, `salaryBase`, `status`

### Salary
- `personType`, `person`, `amount`, `month`, `paidOn`, `status`

### Income
- `amount`, `source`, `receivedOn`, `notes`

### Expense
- `amount`, `category`, `paidOn`, `vendor`, `notes`

### Attendance
- `member`, `date`, `checkInTime`, `checkOutTime`, `status`, `notes`

### Subscription
- `member`, `planName`, `price`, `startDate`, `endDate`, `status`, `autoRenew`

### Invoice
- `member`, `items[]`, `totalAmount`, `status`, `issuedOn`, `dueOn`, `paidOn`, `paymentMethod`

## Security Notes
- Access token TTL is short, refresh tokens are stored hashed in DB.
- Password reset tokens are stored hashed and expire automatically.
- Audit log is written on create/update/delete for key resources.

## Troubleshooting
- Make sure MongoDB is running and reachable.
- Check `server/.env` for correct values.
- If CORS issues occur, update `CORS_ORIGIN`.
