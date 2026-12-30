# API Integration

## API Base URL

Set the following in the root `.env` file before running or building the app:

```dotenv
VITE_API_BASE_URL=http://api.shopivo.online
```

```javascript
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
```

## Gateway Routes

The supplied Gateway README documents these prefixes:

| Prefix | Destination |
|---|---|
| /auth | Auth service |
| /user | Auth service |
| /products | Product service |
| /cart | Cart service |
| /orders | Order service |
| /health | Gateway health check |

These are routing prefixes, not confirmed frontend API calls or endpoint contracts.

## Connectivity and CORS

The API must be reachable from the browser. Configure the gateway to allow the exact frontend origin. The provided gateway configuration allows `http://shopivo.online:6500`; add `http://localhost:5173` for local development if needed.

For an HTTPS frontend, use an HTTPS API URL once TLS has been configured. Rebuild the frontend after changing its API URL.

## Authentication and Error Handling

The README does not specify the authentication mechanism, client API library, actual endpoint calls or response schemas. Refer to the backend API contracts when documenting these details. Never place private credentials in a Vite-exposed variable.
