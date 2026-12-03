# Amardeep Dupatta House — Backend API

Node.js + Express + Mongoose REST API backed by local MongoDB for **Amardeep Dupatta House**.

## Prerequisites

- **Node.js** v18+
- **MongoDB Community Server** running locally on `127.0.0.1:27017`
- **MongoDB Compass** (optional GUI to inspect collections)

## Quick Setup

1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Configure environment variables:
   - Copy `.env.example` to `.env` (already created locally with a generated `JWT_SECRET`).
   - Update `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` before seeding the admin account.

3. Seed the first admin user and sample products:
   ```bash
   npm run seed:admin
   npm run seed:products
   ```

4. Start the server:
   - Development (auto-reload with nodemon):
     ```bash
     npm run dev
     ```
   - Production:
     ```bash
     npm start
     ```

The API listens on `http://localhost:5000` with CORS enabled for `http://localhost:5173`.

## Connect MongoDB Compass

1. Open **MongoDB Compass**.
2. Click **New Connection**.
3. Paste the connection URI:
   ```
   mongodb://127.0.0.1:27017
   ```
4. Click **Connect**.
5. Open the **`amardeep_dupatta`** database to inspect the `products`, `users`, and `orders` collections.

## API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server & MongoDB connection state |
| `POST` | `/api/auth/register` | Public | Register a new `buyer` account (returns JWT) |
| `POST` | `/api/auth/login` | Public | Login with email **or** phone + password (returns JWT) |
| `GET` | `/api/auth/me` | Auth | Get currently authenticated user profile |
| `GET` | `/api/products` | Public | List products (`?category=`, `?search=`, `?inStock=`) |
| `GET` | `/api/products/:id` | Public | Get single product by MongoDB `_id` or `code` |
| `POST` | `/api/products` | Admin | Create a product |
| `PUT` | `/api/products/:id` | Admin | Update a product |
| `DELETE` | `/api/products/:id` | Admin | Delete a product |
| `POST` | `/api/orders` | Auth | Create an order (starts with status `Placed`) |
| `GET` | `/api/orders/my` | Auth | Get logged-in buyer's own orders |
| `GET` | `/api/orders` | Admin | Get all orders (`?status=`) |
| `PATCH` | `/api/orders/:id/status` | Admin | Update order status (`Placed`, `Packed`, `Shipped`, `Out for delivery`, `Delivered`) & append to `statusHistory` |
