# Local Development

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

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Base URL of the Shopivo API gateway |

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

## Development Commands

| Command | Description |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start development server |
| `npm run build` | Generate production build |
| `npm run preview` | Preview production build locally |

Restart Vite after changing the environment. Use the URL printed by Vite if port 5173 is occupied.
