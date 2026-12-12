# SouqDZ — Full-Stack E-Commerce Application

Full-stack e-commerce application for the Algerian market: a React/Redux web client, a React Native (Expo) mobile client, an Express REST API and a MongoDB database.

**Student:** Oussama Chatri  
**School:** Higher National School of Advanced Technologies (ENSTA)  
**Module:** Web and Mobile Development (WAMD)  
**Supervised by:** Dr. S. SENHADJI  
**Repository:** https://github.com/oussama-chatri-ensta/e-commerce

---

## Application description

SouqDZ lets visitors browse and search a product catalogue, open product details, manage a shopping cart and save favourites. Users can create an account, sign in with a JWT and publish their own products. Each user can edit or delete only the products they published, while an administrator can manage every product.

Checkout collects the buyer's phone number, wilaya, city and street address. The API splits the cart by seller, saves the order with the delivery details and lets each seller see and process only the requests for their own products. Buyers can follow their purchases from the same orders panel.

The repository covers the four labs:

| Lab | Scope |
| --- | --- |
| TD 2 | React + Redux e-commerce frontend |
| TD 3 | Express/MongoDB REST API, JWT, OAuth2 testing and rate limiting |
| TD 4 | Full-stack integration of the web frontend with the API |
| TD 5 | React Native (Expo) mobile client reusing the same API |

TD 3 keeps real order processing outside its minimum scope. The checkout, order history and seller-request features below are therefore an optional extension; they reuse the same Express API, JWT authentication and MongoDB models without removing any required lab feature.

## Implemented features

- Product catalogue loaded from MongoDB, with search, category filters and sorting.
- Product details, quantity selection, cart totals and cash-on-delivery checkout.
- Checkout form with name, phone, wilaya, city, street address and optional notes.
- Buyer order history and a seller dashboard showing only requests for the seller's products.
- Order status workflow: pending, confirmed, shipped, delivered or cancelled.
- Favourites, toast notifications, loading/error states and retry buttons.
- Registration and login with JWT stored on the client; session restored after reload.
- Product creation, update and deletion through the API.
- Ownership rules: users manage their own products, admins manage all products.
- Light/dark theme, responsive web layout and a matching React Native app.

## Technologies used

| Layer | Technology |
| --- | --- |
| Web frontend | React 19, Redux 5, React-Redux, Vite 8 |
| Mobile app | React Native 0.88, Expo SDK 58, React Navigation 7 |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose ODM |
| Authentication | JSON Web Tokens (`jsonwebtoken`), bcryptjs, optional OAuth2/OIDC with `jose` |
| Security | express-rate-limit, CORS, role-based authorization |
| Communication | Fetch API, Vite development proxy |
| Storage | localStorage on web, AsyncStorage on mobile |

## Project structure

```
.
├── Logo/                       # Original logo files
├── public/                     # Favicon and touch icon
├── screenshots/                # Web application screenshots
├── server/                     # Express backend
│   ├── src/
│   │   ├── config/db.js        # MongoDB connection
│   │   ├── controllers/        # Auth, product and order handlers
│   │   ├── middleware/         # JWT, rate limiter, error handler
│   │   ├── models/             # User, Product and Order schemas
│   │   ├── routes/             # Express routers
│   │   ├── app.js              # Express app setup
│   │   ├── seed.js             # Demo users, products and orders
│   │   └── server.js           # Entry point
│   ├── .env.example
│   └── package.json
├── mobile/                     # React Native (Expo) client
│   ├── src/
│   │   ├── api/                # API requests
│   │   ├── components/         # Product card, cart row, rating...
│   │   ├── context/            # Auth, cart, favourites and theme
│   │   ├── navigation/         # Stack and bottom tabs
│   │   ├── screens/            # Shop, details, cart, checkout, orders, login, account...
│   │   ├── theme/              # Colours and constants
│   │   └── utils/              # Price format and product helpers
│   └── README.md
├── postman/                    # Postman collection for API testing
├── docs/api/                   # API screenshot checklist
├── src/                        # React web frontend
│   ├── api/                    # Fetch API client
│   ├── assets/                 # Logo used by the interface
│   ├── components/             # Reusable UI components
│   ├── data/                   # Categories and hero sample products
│   ├── redux/                  # Store, actions, reducers, selectors
│   ├── styles/                 # Global CSS
│   ├── utils/                  # Price format and product permissions
│   ├── App.jsx
│   └── main.jsx
├── package.json
├── vite.config.js
└── README.md
```

## Main React components

| Component | Role |
| --- | --- |
| `App` | Page layout, theme, session refresh and modal state |
| `Header` | Search, authentication controls, cart and favourites buttons |
| `Hero` | Store presentation and showcase |
| `Toolbar` | Category filters and sorting |
| `ProductGrid` | Loads products from the API, loading/error states |
| `ProductCard` | Product summary, cart/favourite actions and owner actions |
| `ProductModal` | Product details, quantity picker and owner actions |
| `ProductFormModal` | Create and edit form with validation |
| `AuthModal` | Login and registration |
| `CartDrawer` / `CartItem` | Cart list, quantities, totals and checkout |
| `CheckoutModal` | Delivery details and order submission |
| `OrdersPanel` | Buyer purchases and seller requests with status actions |
| `FavoritesPanel` | Saved products |
| `Toast` | Success and error notifications |
| `Rating` | Star rating display |
| `Icons` | Shared SVG icon set |

## Redux state

| Slice | State managed |
| --- | --- |
| `cart` | Cart items with quantity |
| `favorites` | Saved product ids |
| `ui` | Theme, search, category, sort, open drawers/modals and toast |
| `products` | Product list, loading flag and error |
| `auth` | JWT token, current user, loading flag and error |

The store is created with Redux `legacy_createStore`. Actions and reducers are split by feature under `src/redux/actions` and `src/redux/reducers`. Cart, favourites, theme, token and user are mirrored to `localStorage`. The filtered product list is computed by `src/redux/selectors/selectVisibleProducts.js`.

## Database models

### Product (`server/src/models/Product.js`)

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `name` | String | Yes | Product name |
| `description` | String | Yes | Detailed description |
| `price` | Number | Yes | Price in DZD, minimum 0 |
| `category` | String | Yes | Product category |
| `imageUrl` | String | Yes | Product image URL |
| `stock` | Number | Yes | Available quantity, minimum 0 |
| `owner` | ObjectId → User | Set by API | User who published the product |
| `createdAt` / `updatedAt` | Date | Auto | Mongoose timestamps |

### User (`server/src/models/User.js`)

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `name` | String | Yes | Full name |
| `email` | String | Yes | Unique email, stored in lowercase |
| `passwordHash` | String | Yes | Bcrypt hash, excluded from queries by default |
| `role` | String | Yes | `user` or `admin`, default `user` |
| `createdAt` / `updatedAt` | Date | Auto | Mongoose timestamps |

### Order (`server/src/models/Order.js`)

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `buyer` / `buyerName` / `buyerEmail` | ObjectId → User / String | Yes | Buyer account and snapshot of the contact identity |
| `seller` | ObjectId → User | No | Seller who owns the ordered products; empty for legacy products |
| `items` | Array | Yes | Product id, name, unit price, quantity and image snapshot |
| `delivery` | Object | Yes | Full name, phone, wilaya, city, address and optional notes |
| `subtotal` / `deliveryFee` / `total` | Number | Yes | Amounts in DZD, calculated by the server |
| `status` | String | Yes | `pending`, `confirmed`, `shipped`, `delivered` or `cancelled` |
| `batchId` | String | No | Groups the seller sub-orders created by one checkout |
| `createdAt` / `updatedAt` | Date | Auto | Mongoose timestamps |

A cart can contain products from several sellers. Checkout creates one order per seller inside the same batch, so each seller only sees the products and delivery details that concern them. Stock is decremented when the order is placed and restored when it is cancelled.

## API endpoints and access requirements

Base URL: `http://localhost:3000/api`

### Authentication

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Create an account, returns a JWT and user |
| `POST` | `/auth/login` | Public | Login, returns a JWT and user |
| `GET` | `/auth/me` | JWT or OAuth2 | Return the current user profile and role |

### Products

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/products` | Public | List all products |
| `GET` | `/products/:id` | Public | Get one product |
| `POST` | `/products` | JWT | Create a product; the current user becomes owner |
| `PUT` | `/products/:id` | JWT | Update a product; owner or admin only |
| `DELETE` | `/products/:id` | JWT | Delete a product; owner or admin only |

### Orders

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/orders` | JWT | Place an order with delivery details; the cart is split by seller |
| `GET` | `/orders/mine` | JWT | List the current user's purchases |
| `GET` | `/orders/seller` | JWT | List requests for the current seller; admins see every order |
| `PATCH` | `/orders/:id/status` | JWT | Seller or admin updates the order status |

### Authorization rules

| Action | Regular user | Administrator |
| --- | --- | --- |
| Read products | Yes | Yes |
| Create a product | Yes, becomes owner | Yes, becomes owner |
| Edit a product | Own products only | Any product |
| Delete a product | Own products only | Any product |
| Edit/delete buttons in the UI | Own products only | Every product |
| Place an order | Yes | Yes |
| See own purchases | Yes | Yes |
| See requests received | Only for own products | All orders |
| Update order status | Only own sales | Any order |

The server returns `403 Forbidden` when a user tries to modify a product they do not own, or update an order that does not belong to them. The web and mobile clients hide the edit and delete buttons completely for products the current user cannot manage.

### Status codes

`200` success, `201` created, `400` invalid input or id, `401` missing/invalid token, `403` not allowed, `404` not found, `409` duplicate email or insufficient stock, `429` rate limit, `500` server error.

## JWT authentication mechanism

1. Registration validates the fields, hashes the password with bcrypt (10 rounds) and stores the user with the `user` role.
2. Login compares the password with the stored hash.
3. A JWT is signed with `JWT_SECRET` and expires after one day. Its `sub` claim contains the user id.
4. The client stores the token in localStorage (web) or AsyncStorage (mobile).
5. Protected requests send `Authorization: Bearer <token>`.
6. `requireAuth` verifies the signature, loads the user and attaches the current role to `req.user`.
7. Product handlers compare the product owner with the authenticated user, or accept the request when the role is `admin`.
8. Order handlers use the same identity: buyers read their own purchases, sellers read orders whose `seller` is their user id, and only the seller or an admin can change a status.
9. Logout removes the token from Redux and local storage.

## OAuth2 / OIDC testing

The API also accepts OAuth2/OIDC access tokens when these variables are configured in `server/.env`:

```env
OAUTH_ISSUER=https://your-provider.example.com/
OAUTH_AUDIENCE=your-api-audience
OAUTH_JWKS_URI=https://your-provider.example.com/.well-known/jwks.json
```

In Postman or Thunder Client, configure OAuth 2.0 with the Authorization Code flow, set the redirect URI registered with the provider, request an access token, then call a protected endpoint with `Authorization: Bearer <access_token>`. A valid OAuth token can call `GET /api/auth/me`, which returns the external identity; an invalid or missing token returns `401`. Publishing products and placing orders still require a local SouqDZ account because ownership and orders use MongoDB user ids.

## Rate limiting

| Scope | Limit |
| --- | --- |
| General API (`/api`) | 100 requests / 15 minutes |
| Login (`POST /api/auth/login`) | 5 requests / 15 minutes per IP |

Exceeding a limit returns `429 Too Many Requests` with a JSON message.

## Demo accounts

`npm run seed` clears the products and orders collections, then creates two accounts, ten sample products and two sample orders. Half of the products belong to the administrator and half to the seller so ownership rules can be demonstrated. Each account receives a request from the other one, which makes both sides of the order screen visible immediately.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@souqdz.dz` | `Admin@123` |
| Seller | `seller@souqdz.dz` | `Seller@123` |

These values can be changed with `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_USER_EMAIL` and `SEED_USER_PASSWORD` in `server/.env`. Products created before the ownership field was added have no owner, so only an administrator can edit or delete them; run the seed again for a clean demo dataset.

## Installation and setup

### Prerequisites

- Node.js 20 or newer
- MongoDB local instance or a MongoDB Atlas cluster

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
```

Fill `server/.env`:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/souqdz
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_ORIGIN=http://localhost:5173
SEED_ADMIN_EMAIL=admin@souqdz.dz
SEED_ADMIN_PASSWORD=Admin@123
SEED_USER_EMAIL=seller@souqdz.dz
SEED_USER_PASSWORD=Seller@123
```

Then:

```bash
npm run seed
npm run dev
```

The API starts on `http://localhost:3000`.

### 2. Web frontend

From the project root:

```bash
npm install
npm run dev
```

The web app starts on `http://localhost:5173`. Vite proxies `/api` requests to the Express server.

### 3. Mobile app

```bash
cd mobile
npm install
npx expo start
```

The mobile client uses the deployed API from `mobile/src/api/client.js` by default. To use the local server, create `mobile/.env`:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.20:3000/api
```

Use the computer's LAN address when testing with Expo Go on a phone.

## API testing

Import [`postman/SouqDZ.postman_collection.json`](./postman/SouqDZ.postman_collection.json) into Postman or Thunder Client. The collection covers registration, login, current profile, product CRUD, order placement with delivery details, buyer purchases, seller requests, order status permissions, missing token, invalid token, invalid product id and repeated login requests for rate limiting.

Run the folders in this order: **Auth → Products → Orders → Security checks**. Test scripts save the tokens and ids into collection variables, so requests do not need manual copying. `baseUrl` is already `http://localhost:3000`. The registration requests use fixed emails, so after the first run use a different email or the matching Login request.

Tests to demonstrate:

1. Register a new user and receive a JWT.
2. Register again with the same email and receive `409`.
3. Login with valid and invalid credentials.
4. Create, update and delete a product with a valid token.
5. Try a protected request without a token and with an invalid token; both return `401`.
6. Try to edit another user's product; the server returns `403`.
7. Place an order with phone, wilaya and address; receive `201`.
8. Read the purchase as the buyer and the request as the seller; only the seller sees it under requests.
9. Try to update another seller's order; the server returns `403`.
10. Send repeated login requests; after five attempts the server returns `429`.
11. Test the optional OAuth2 flow with the configured provider.

## Testing the application

### Web

- Products load from MongoDB through the API.
- Search, category filtering and sorting work.
- Product details, quantity and cart totals work.
- Registration and login store the JWT; refreshing the page keeps the session.
- A regular user sees edit/delete only on their own products.
- The administrator sees edit/delete on every product.
- A user cannot modify another user's product even by calling the API directly.
- Checkout requires a signed-in user and validates the phone, wilaya, city and address.
- Placing an order clears the cart and opens the buyer's purchases.
- The seller account sees the request, the buyer name, phone and full delivery address.
- Only the seller or an admin can change the status; another user receives `403`.
- Loading, error, empty and toast states are visible.
- Dark mode and responsive layout work.

### Mobile

- Products load from the API and pull-to-refresh works.
- Details, cart and favourites work.
- Login and registration return a JWT.
- Loading and error states are shown.
- Edit/delete are hidden for products the user does not own.
- Checkout collects delivery details, places the order and shows it under Orders.
- The seller sees requests with the buyer's phone and address and can confirm or cancel them.
- Navigation between Shop, Details, Cart, Checkout, Orders and Account works.

## Screenshots

Web screenshots are in [`screenshots/`](./screenshots). Mobile screenshots are in [`mobile/screenshots/`](./mobile/screenshots).

The TD 3 deliverable still needs Postman/Thunder Client screenshots showing the API calls, authentication results, `403` ownership test and `429` rate-limit response. Save them in `docs/api/` before submitting. The mobile client uses the deployed API URL by default, so redeploy the updated backend before testing the mobile app against it.

## Deliverables checklist

| Deliverable | Status |
| --- | --- |
| GitHub repository | Present |
| README with student name, description, technologies | Done |
| Main React components and Redux state documented | Done |
| Database models and API endpoints documented | Done |
| Orders with delivery details and seller requests | Done as an extension beyond the TD minimum |
| JWT mechanism and environment setup documented | Done |
| Web screenshots | Done |
| Mobile screenshots | Done |
| Postman/Thunder Client collection | Done |
| Postman/Thunder Client screenshots | To capture |
| Live deployment (optional) | Web API is deployable; update the mobile API URL after redeploying |

## Important security note

Real database credentials, passwords and JWT secrets must never be committed. Keep `server/.env` in `.gitignore` and commit only `server/.env.example` with placeholder values. The demo passwords above are local seed accounts, not production credentials.
