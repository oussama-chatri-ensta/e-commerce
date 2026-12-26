# SouqDZ Mobile

React Native (Expo) version of the SouqDZ e-commerce application built for WAMD TD/TP 5.

**Student:** Oussama Chatri  
**School:** Higher National School of Advanced Technologies (ENSTA)  
**Module:** Web and Mobile Development (WAMD)  
**Supervised by:** Dr. S. SENHADJI  
**Repository:** https://github.com/oussama-chatri-ensta/e-commerce (`mobile/` folder)

## Application description

SouqDZ Mobile reuses the Node.js/Express REST API and the MongoDB database from
the web project. It lets a customer browse the catalogue, search and filter
products, open a product details screen, manage a cart and sign in with a JWT
account. Signed-in users can publish products and manage only their own listings;
the administrator can manage every product. Checkout collects the delivery
details, and the Orders screen shows both the user's purchases and the requests
received for the products they sell.

## Screens

- **Products:** search bar, categories, sorting, product grid, pull to refresh.
- **Product details:** large image, price, description, stock, quantity, add to cart.
- **Cart:** quantity controls, delivery calculation, cash-on-delivery checkout.
- **Checkout:** name, phone, wilaya, city, address and optional delivery notes.
- **Login / Register:** account creation and login with JWT stored on the device.
- **Saved items:** products kept with the heart button.
- **Sell an item:** create or edit a product (JWT protected).
- **Orders:** purchases and seller requests with buyer contact and status actions.
- **Account:** user profile, orders, theme switch and logout.

## Technologies used

| Layer | Technology |
| --- | --- |
| Mobile app | React Native 0.88, Expo SDK 58 |
| Navigation | React Navigation 7 (native stack and bottom tabs) |
| State | React Context and hooks |
| Storage | AsyncStorage for token, cart, favourites and theme |
| HTTP | Fetch API |
| Design | Inter and Space Grotesk fonts, Ionicons, web colour palette |
| Backend | Node.js, Express.js, MongoDB (existing project) |
| Auth | JWT bearer token |

## API used

Base URL: `https://e-commerce-0y7x.onrender.com/api` (local: `http://localhost:3000/api`)

| Method | Endpoint | Access | Used for |
| --- | --- | --- | --- |
| `GET` | `/api/products` | Public | Product list |
| `GET` | `/api/products/:id` | Public | Product data |
| `POST` | `/api/auth/register` | Public | Create account and get JWT |
| `POST` | `/api/auth/login` | Public | Login and get JWT |
| `GET` | `/api/auth/me` | JWT | Current profile and role |
| `POST` | `/api/products` | JWT | Add a product |
| `PUT` | `/api/products/:id` | JWT, owner or admin | Edit a product |
| `DELETE` | `/api/products/:id` | JWT, owner or admin | Delete a product |
| `POST` | `/api/orders` | JWT | Place an order with delivery details |
| `GET` | `/api/orders/mine` | JWT | Purchases of the current user |
| `GET` | `/api/orders/seller` | JWT | Requests received by the seller |
| `PATCH` | `/api/orders/:id/status` | JWT, seller or admin | Update an order status |

The token is sent as `Authorization: Bearer <token>` on protected requests.

## Permissions

| Action | Regular user | Admin |
| --- | --- | --- |
| Browse products | Yes | Yes |
| Publish a product | Yes | Yes |
| Edit a product | Own products only | Any product |
| Delete a product | Own products only | Any product |
| Place an order | Yes | Yes |
| See purchases | Own purchases only | Own purchases only |
| See requests received | Only own products | All orders |
| Change an order status | Only own sales | Any order |

The Edit and Delete buttons are not rendered at all when the signed-in user does
not own the product. The API also returns `403 Forbidden` if someone tries to
bypass the interface.

## Main features

- Products loaded from MongoDB through the existing REST API.
- Loading indicators, error messages and retry button.
- Search, category filters, sorting and pull-to-refresh.
- Product details with quantity selector and cart integration.
- Persistent cart and favourites with delivery and total calculation.
- Checkout form with phone number and full delivery address.
- Buyer purchases and seller requests in the Orders screen.
- Seller can confirm, ship, deliver or cancel a request; stock is restored on cancellation.
- Registration, login, logout and JWT authentication.
- Products owned by the signed-in user show Edit and Delete actions.
- The admin account can manage every product.
- Light and dark theme matching the web application.

## Project structure

```
mobile/
├── App.js
├── app.json
├── index.js
├── src/
│   ├── api/client.js            # API URL and fetch requests
│   ├── components/              # Cards, rating, quantity, toast, states
│   ├── context/AppContext.js    # Auth, cart, favourites, theme, toast
│   ├── navigation/              # Stack and bottom tabs
│   ├── screens/                 # Products, details, cart, checkout, orders, login...
│   ├── theme/                   # Colours, fonts and constants
│   └── utils/                   # Price format and product mapping
├── .env.example
└── package.json
```

## Running the application

### 1. Backend (optional)

The mobile app uses the deployed backend from the web project by default. To
run the same server locally, follow these steps.

```bash
cd server
npm install
cp .env.example .env
```

Set `MONGODB_URI` and `JWT_SECRET` in `server/.env`, then:

```bash
npm run seed
npm run dev
```

The seed clears the products and orders collections, then creates ten products, two sample orders and two accounts:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@souqdz.dz` | `Admin@123` |
| Seller | `seller@souqdz.dz` | `Seller@123` |

The API runs on `http://localhost:3000`.

### 2. Deployed backend

The mobile app points to the deployed backend:

```text
https://e-commerce-0y7x.onrender.com/api
```

It is set in `mobile/src/api/client.js`. After changing the backend, redeploy it
before testing the mobile app against the deployed URL. The server used for the
lab can also be started locally as described above.

### 3. Start the mobile app

```bash
cd mobile
npm install
npx expo start
```

Open the QR code with Expo Go on an Android phone, or press `a` to launch an
Android emulator.

No `.env` file is needed. To test against a local server instead, override the
URL in `client.js` or create a `mobile/.env` with the computer's LAN IP:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.20:3000/api
```

## Testing checklist

- Products are loaded from the API.
- Search, categories and sorting work.
- Product details open and the quantity can be changed.
- Add to cart, update quantity and remove work.
- Login and registration return a JWT.
- Add, edit and delete require a valid token.
- Edit and delete are hidden for products the user does not own.
- The admin account can edit and delete every product.
- Loading and error states are shown.
- The interface and theme match the web version.

## Screenshots

Captured from the running app at a phone viewport.

| Products | Product details |
| --- | --- |
| ![Product list](screenshots/01-products.png) | ![Product details](screenshots/02-product-details.png) |

| Cart | Login |
| --- | --- |
| ![Cart](screenshots/03-cart.png) | ![Login](screenshots/05-login.png) |

| Account | Register |
| --- | --- |
| ![Account](screenshots/04-account.png) | ![Register](screenshots/06-register.png) |
