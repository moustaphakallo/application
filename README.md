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

Vercel deployment can use `client/` as its root directory. `client/vercel.json` enables client-side route refreshes. Deploy the Express API separately to a Node.js host, then set `VITE_API_URL` in the Vercel project to that public API URL ending in `/api` (for example, `https://api.example.com/api`). On the API host, set `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL` to the exact public Vercel origin. Configure the shop/admin credentials there as well, then run `npm run seed` from the backend deployment to create the admin account and sample products.
# application
