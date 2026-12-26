# API test evidence

The collection is [`postman/SouqDZ.postman_collection.json`](../postman/SouqDZ.postman_collection.json). It was run with Newman against the deployed API (`https://e-commerce-0y7x.onrender.com/api`).

Last run: 247 requests, 0 failed, 88 assertions passed, 1 optional OAuth2 request skipped (no provider configured).

## Files in `postman-runs/`

| File | Content |
| --- | --- |
| `newman-report.html` | Full Newman HTML report |
| `newman-run.log` | Newman console output |
| `01-report-summary.png` | Run summary |
| `02-auth-folder.png` | Auth folder results |
| `03-register-duplicate-409.png` | Duplicate email returns `409` |
| `04-products-orders-folders.png` | Products and Orders folders |
| `05-security-checks.png` | Security checks folder |
| `06-login-rate-limit-429.png` | Login rate limit returns `429` |
| `07-login-rate-limit-429-body-tests.png` | Login rate limit body assertions |
| `08-general-rate-limit-probe.png` | General API rate limit |
| `09-skipped-optional-oauth.png` | Optional OAuth2 request skipped |
| `10-order-delivery-response.png` | Order placed with delivery details |
| `11-deleted-product-404.png` | Deleted product returns `404` |
| `postman-desktop-previous-run/` | Earlier Postman desktop screenshots, kept for reference |

## Reproduce the run

```bash
npx newman run postman/SouqDZ.postman_collection.json --env-var baseUrl=http://localhost:3000
```

Run the folders in this order: **Auth → Products → Orders → Security checks**.
