# PocketShop

PocketShop is a responsive React storefront with a customer wallet, checkout flow, transfers, order history, and admin pages. The `client/` app connects to the Express/Mongoose API in `server/`.

## Run the backend

Use Node.js 18 or newer and a MongoDB Atlas URI (transactions require a replica set):

```sh
cd server
npm install
copy .env.example .env
```

Set `MONGODB_URI`, a long random `JWT_SECRET`, `CLIENT_URL`, and the shop/admin credentials in `server/.env`. Create the admin account and 20 sample products with `npm run seed`, or create just the 20 products with `npm run seed:products` if admin credentials are not ready yet. Start the API with `npm run dev` (or `npm start`). The health check is `http://localhost:5000/api/health`.

## Run the frontend

```sh
cd client
npm install
copy .env.example .env
npm run dev
```

Set `VITE_API_URL` in `client/.env` to the backend API root (for example `http://localhost:5000/api`).

## Build

```sh
cd client
npm run build
```

## Deploy to Vercel

Deploy the frontend and API as separate Vercel projects:

- Set the frontend project root to `client/`. Set `VITE_API_URL` to the API's public URL ending in `/api` (for example, `https://api.example.com/api`). `client/vercel.json` enables client-side route refreshes.
- Set the API project root to `server/`. Vercel serves the Express app exported from `src/server.js`.
- Add the backend variables in the API project's Vercel settings: `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL` (the exact frontend origin), `SHOP_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_PIN`, and `ADMIN_PHONE`.
- Add `VITE_API_URL` to the frontend project's Vercel settings. Redeploy after changing environment variables.
- Never commit `.env` files. After configuring the backend environment, run `npm run seed` from the backend project to create the admin account and sample products.
# application
