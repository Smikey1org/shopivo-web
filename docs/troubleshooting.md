# Troubleshooting

## Development Server Fails

Confirm Node.js compatibility and the scripts in `package.json`. Run `npm install`, then `npm run dev`. If the default port is occupied, use the actual URL Vite prints.

## API Requests Fail

Open browser developer tools and check the Network and Console panels. Verify `VITE_API_BASE_URL`, gateway reachability and backend response status. Restart the dev server after changing `.env`, or rebuild and redeploy production assets.

## CORS or Mixed Content

Compare the frontend origin with the gateway CORS map, including scheme, host and port. An HTTPS frontend should call an HTTPS API; do not disable browser security checks.

## Blank Page or Route Returns 404

Check that the build succeeded and that the contents of `dist/` are served. If using client-side routing, verify the server fallback to `index.html`. Inspect the browser console for failed asset or script loads.

## Production Build

```bash
npm run build
npm run preview
```

Preview locally before deploying. The Vite preview server is for verification only.

## Getting Support

Include the application version or image tag, environment, relevant sanitized logs, steps to reproduce and Kubernetes events if relevant. Do not share passwords, tokens or environment files.
