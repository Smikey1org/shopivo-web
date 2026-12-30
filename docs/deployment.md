# Deployment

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

## Release Verification

- Set the API base URL before building.
- Confirm `dist/` exists, then deploy its contents.
- Verify the deployed frontend loads and API requests succeed in browser developer tools.
- Verify deep links work if client-side routing is enabled.
- If using GitOps or a containerized static host, update the deployment configuration in its source repository; the README does not specify a Dockerfile or Kubernetes manifests for this frontend.

Do not run the Vite preview server as the production host.

## Security Notes

-   Use HTTPS in production.
-   Never include private credentials in frontend environment variables.
-   Keep dependencies up to date.
-   Enforce authentication and authorization on the backend.
