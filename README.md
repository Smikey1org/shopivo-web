# Shopivo Web

Frontend application for the **Shopivo** e-commerce platform, built with React and Vite.

## Overview

  Property           Value
  ------------------ -----------------------------
  Application        `shopivo-web`
  Framework          React
  Build Tool         Vite
  Development Port   `5173` (Vite default)
  API Base URL       `http://api.shopivo.online`

## Prerequisites

-   Node.js (a version compatible with the project's Vite version)
-   npm
-   Access to the Shopivo API

## Installation & Local Development

### 1. Clone the Repository

``` bash
git clone <repository-url>
cd shopivo-web
```

### 2. Install Dependencies

``` bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root:

``` dotenv
VITE_API_BASE_URL=http://api.shopivo.online
```

  Variable              Description
  --------------------- -------------------------------------
  `VITE_API_BASE_URL`   Base URL of the Shopivo API gateway

Access the variable in your React application using:

``` javascript
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
```

Restart the development server after changing environment variables. Vite exposes `VITE_` variables to the browser, so never store secrets in them.

### 4. Start the Development Server

``` bash
npm run dev
```

Open `http://localhost:5173` (or the URL printed by Vite).

## Production Build

``` bash
npm run build
```

Vite normally generates production assets in `dist/`.

Preview the build locally:

``` bash
npm run preview
```

The default preview URL is `http://localhost:4173`. The preview server is not intended for production hosting.

## Deployment

Deploy the contents of `dist/` to a static hosting provider or web server. Configure `VITE_API_BASE_URL` before building because Vite embeds this value at build time. Rebuild after changing it.

If the application uses client-side routing, configure the host to serve `index.html` for frontend routes.

For an HTTPS frontend, use an HTTPS API endpoint once TLS is configured on the gateway. Browsers generally block HTTP API requests from HTTPS pages as mixed content. Configure the API gateway to allow the frontend origin through CORS.

## Project Architecture

``` text
Shopivo Web (React + Vite)
            |
     Shopivo API Gateway
            |
    +-------+-------+-------+
    |       |       |       |
   Auth  Product   Cart   Order
   5001   5002     5003   5004
```

The frontend communicates with the backend through the configured API gateway rather than Docker-internal service hostnames.

## Development Commands

  Command             Description
  ------------------- ----------------------------------
  `npm install`       Install dependencies
  `npm run dev`       Start development server
  `npm run build`     Generate production build
  `npm run preview`   Preview production build locally

## Troubleshooting

-   Check that the API gateway is reachable from the browser.
-   Verify `VITE_API_BASE_URL` and restart or rebuild the application after changes.
-   Check browser developer tools for CORS, mixed-content, or network errors.
-   Confirm the available npm scripts in `package.json`.

## Security Notes

-   Use HTTPS in production.
-   Never include private credentials in frontend environment variables.
-   Keep dependencies up to date.
-   Enforce authentication and authorization on the backend.

## License

This project is part of the **Shopivo** platform.
