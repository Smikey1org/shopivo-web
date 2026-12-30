# Architecture

## Overview

React runs in the browser. Vite provides the development tooling and builds static files for production hosting.

## High-Level Architecture

```mermaid
flowchart TD
    Browser[Browser] --> Web["Shopivo Web / React"]
    Web --> Gateway[Shopivo API Gateway]
    Gateway --> Auth["Auth :5001"]
    Gateway --> Product["Product :5002"]
    Gateway --> Cart["Cart :5003"]
    Gateway --> Order["Order :5004"]
```

## Application Boundaries

| Component | Responsibility |
|---|---|
| React | Browser user interface |
| Vite | Development server and production build |
| API gateway | Route browser API requests to backend services |
| Static host | Serve the production assets |

The browser uses `VITE_API_BASE_URL`, not internal Docker DNS names. Vite embeds the configuration in the built client bundle. Authentication and authorization must be enforced by backend services; never use frontend configuration to hold secrets.

## Routing

If the application uses client-side routing, the static host must serve `index.html` for frontend routes without intercepting unrelated API paths. The README does not list implemented frontend routes, components or state-management libraries.
