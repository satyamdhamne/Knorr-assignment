# Lab Asset Manager — Fullstack

One-file documentation for the Lab Asset Manager repository containing:
- Backend: Express + MySQL REST API (lab-asset-manager-backend/)
- Frontend: Angular SPA (lab-asset-manager-frontend/)

Purpose: local development and quick onboarding (setup, run, config, useful notes).

---

## Prerequisites
- Node.js v16+ and npm
- MySQL server
- (Optional) Angular CLI: npm i -g @angular/cli

---

## Repository (high level)
- lab-asset-manager-backend/
  - app.js, server.js, config.js, .env (example), package.json
  - config/, controllers/, middleware/, routes/, scripts/ (schema.sql, create-admin.js)
- lab-asset-manager-frontend/
  - src/ (app/, assets/, environments/)
  - angular.json, package.json

---

## Quick setup (single-machine)

1. Backend
   - Open terminal in g:\Knorr-assignment\lab-asset-manager-backend
   - npm install
   - Create .env (example below)
   - Create DB and schema: run lab-asset-manager-backend\scripts\schema.sql in your MySQL client
   - (Optional) create admin: node scripts\create-admin.js
   - Start: npm run dev or node app.js
   - Default API base: http://localhost:5000/api (configured in config.js/.env)

2. Frontend
   - Open terminal in g:\Knorr-assignment\lab-asset-manager-frontend
   - npm install
   - Ensure API URL in src\environments\environment.ts points to backend (default: 'http://localhost:5000/api')
   - Start: npm start or ng serve --open
   - App served at http://localhost:4200

Run both services in separate terminals.

---

## Example env values

Backend (.env)
PORT=5000
DB_HOST=127.0.0.1
DB_USER=root
DB_PASS=your_password
DB_NAME=lab_asset_manager
JWT_SECRET=replace_me
JWT_EXPIRES_IN=1h
CORS_ORIGIN=http://localhost:4200

Frontend (src/environments/environment.ts)
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000/api'
};

---

## Database
- MySQL required.
- Use lab-asset-manager-backend\scripts\schema.sql to create tables.
- DB pool configured at lab-asset-manager-backend\config\db.js.

---

## API & auth overview
- Auth: JWT on login; Authorization: Bearer <token> for protected endpoints.
- Role-based protection: admin routes guarded server-side.
- Common endpoints:
  - POST /api/auth/login
  - POST /api/users/register
  - GET /api/assets
  - POST /api/reservations
  - Admin endpoints for users/reservations

Refer to backend controllers and routes for full list.

---

## Troubleshooting (common)
- CORS: set CORS_ORIGIN or allowed origin in backend config to http://localhost:4200.
- DB errors: confirm credentials, DB running, and that schema was applied.
- JWT issues: confirm JWT_SECRET in .env matches server config.
- Ports: change PORT in .env to avoid conflicts.

---

## Tips & next steps
- Use Postman or curl to validate backend before connecting frontend.
- Consider adding docker-compose (MySQL + backend + frontend) for reproducible local setups.
- Add CI (lint/test/build) and per-project README files if you want more detailed docs.

---

If you want, I can create this README.md in the repo now or add a docker-compose and sample .env templates.// filepath: g:\Knorr-assignment\README.md

# Lab Asset Manager — Fullstack

One-file documentation for the Lab Asset Manager repository containing:
- Backend: Express + MySQL REST API (lab-asset-manager-backend/)
- Frontend: Angular SPA (lab-asset-manager-frontend/)

Purpose: local development and quick onboarding (setup, run, config, useful notes).

---

## Prerequisites
- Node.js v16+ and npm
- MySQL server
- (Optional) Angular CLI: npm i -g @angular/cli

---

## Repository (high level)
- lab-asset-manager-backend/
  - app.js, server.js, config.js, .env (example), package.json
  - config/, controllers/, middleware/, routes/, scripts/ (schema.sql, create-admin.js)
- lab-asset-manager-frontend/
  - src/ (app/, assets/, environments/)
  - angular.json, package.json

---

## Quick setup (single-machine)

1. Backend
   - Open terminal in g:\Knorr-assignment\lab-asset-manager-backend
   - npm install
   - Create .env (example below)
   - Create DB and schema: run lab-asset-manager-backend\scripts\schema.sql in your MySQL client
   - (Optional) create admin: node scripts\create-admin.js
   - Start: npm run dev or node app.js
   - Default API base: http://localhost:5000/api (configured in config.js/.env)

2. Frontend
   - Open terminal in g:\Knorr-assignment\lab-asset-manager-frontend
   - npm install
   - Ensure API URL in src\environments\environment.ts points to backend (default: 'http://localhost:5000/api')
   - Start: npm start or ng serve --open
   - App served at http://localhost:4200

Run both services in separate terminals.

---

## Example env values

Backend (.env)
PORT=5000
DB_HOST=127.0.0.1
DB_USER=root
DB_PASS=your_password
DB_NAME=lab_asset_manager
JWT_SECRET=replace_me
JWT_EXPIRES_IN=1h
CORS_ORIGIN=http://localhost:4200

Frontend (src/environments/environment.ts)
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000/api'
};

---

## Database
- MySQL required.
- Use lab-asset-manager-backend\scripts\schema.sql to create tables.
- DB pool configured at lab-asset-manager-backend\config\db.js.

---

## API & auth overview
- Auth: JWT on login; Authorization: Bearer <token> for protected endpoints.
- Role-based protection: admin routes guarded server-side.
- Common endpoints:
  - POST /api/auth/login
  - POST /api/users/register
  - GET /api/assets
  - POST /api/reservations
  - Admin endpoints for users/reservations

Refer to backend controllers and routes for full list.

---

## Troubleshooting (common)
- CORS: set CORS_ORIGIN or allowed origin in backend config to http://localhost:4200.
- DB errors: confirm credentials, DB running, and that schema was applied.
- JWT issues: confirm JWT_SECRET in .env matches server config.
- Ports: change PORT in .env to avoid conflicts.

---

## Tips & next steps
- Use Postman or curl to validate backend before connecting frontend.
- Consider adding docker-compose (MySQL + backend + frontend) for reproducible local setups.
- Add CI (lint/test/build) and per-project README files if you want more detailed docs.

---

## Note : I have added Some other data in Assets table along with virtual machines. for example projector and many other things which can be required to users for their work purposes.
