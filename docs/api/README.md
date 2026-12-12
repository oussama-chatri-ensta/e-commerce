# API screenshots checklist

Take these screenshots in Postman or Thunder Client before submitting TD 3.

1. Register a new user: request body and `201` response containing the JWT.
2. Register with the same email: `409 Conflict`.
3. Login with valid credentials: `200` response containing the JWT.
4. Login with a wrong password: `401 Unauthorized`.
5. `GET /api/products`: `200` response with the product list.
6. `GET /api/products/:id`: `200` response.
7. `POST /api/products` with a valid token: `201 Created`.
8. `PUT /api/products/:id` with the owner token: `200 OK`.
9. `DELETE /api/products/:id` with the owner token: `200 OK`.
10. `POST /api/products` without a token: `401 Unauthorized`.
11. Protected request with an invalid token: `401 Unauthorized`.
12. `GET /api/products/not-a-valid-id`: `400 Bad Request`.
13. Login as a second user and try to edit the first user's product: `403 Forbidden`.
14. Place an order with name, phone, wilaya, city and address: `201 Created` with the split order list.
15. `GET /api/orders/mine` as the buyer: `200 OK` with the purchase and delivery details.
16. `GET /api/orders/seller` as the seller: `200 OK` with the request, buyer contact and delivery address.
17. `PATCH /api/orders/:id/status` with the seller token: `200 OK` and the new status.
18. Try the same status update with another user's token: `403 Forbidden`.
19. Send six login requests: the response changes to `429 Too Many Requests`.
20. Optional OAuth2 request: call `GET /api/auth/me` with an access token from the configured provider and capture the `200` response.

Save the images in this folder with names such as `01-register-201.png`.
