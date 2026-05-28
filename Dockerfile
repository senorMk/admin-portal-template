# syntax=docker/dockerfile:1.7

# ─── Build stage ───────────────────────────────────────────────────────────
FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY . .
RUN npx ng build --configuration production

# ─── Runtime stage ─────────────────────────────────────────────────────────
FROM nginx:1.27-alpine AS runtime

# Build SHA stamped into the image so the deploy pipeline can verify rollout.
ARG GIT_SHA=unknown

# Single-page app routing: every unknown path falls back to index.html.
# index.html and version.txt MUST NOT be cached so deploys are picked up
# immediately; hashed assets keep their long immutable TTL.
RUN printf '%s\n' \
  'server {' \
  '  listen 80;' \
  '  server_name _;' \
  '  root /usr/share/nginx/html;' \
  '  index index.html;' \
  '  gzip on;' \
  '  gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml;' \
  '  location = /index.html { add_header Cache-Control "no-store"; try_files $uri =404; }' \
  '  location = /version.txt { add_header Cache-Control "no-store"; try_files $uri =404; }' \
  '  location / { try_files $uri $uri/ /index.html; }' \
  '  location ~* \.(?:js|css|woff2?|ttf|svg|ico|png|jpg|jpeg|gif|webp)$ {' \
  '    expires 7d;' \
  '    add_header Cache-Control "public, max-age=604800, immutable";' \
  '  }' \
  '}' > /etc/nginx/conf.d/default.conf

COPY --from=build /app/dist/admin-portal/browser /usr/share/nginx/html
RUN printf '%s' "$GIT_SHA" > /usr/share/nginx/html/version.txt

EXPOSE 80
