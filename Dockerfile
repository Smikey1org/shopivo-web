# ---------- Build stage ----------
FROM node:26-alpine3.25 AS build
# Update Alpine OS packages
RUN apk update && apk upgrade --no-cache

WORKDIR /app

# Install exactly the dependencies in the lockfile
COPY package.json package-lock.json ./
RUN npm ci

# Copy application source
COPY . .

# Vite configuration is public and embedded in the build
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

RUN npm run build \
    && npm cache clean --force


# ---------- Production runtime ----------
FROM nginx:alpine3.24

# Update Alpine OS packages
RUN apk update && apk upgrade --no-cache

COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist /usr/share/nginx/html

USER nginx

EXPOSE 8080

STOPSIGNAL SIGQUIT

CMD ["nginx", "-g", "daemon off;"]