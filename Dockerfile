# ---- Stage 1: build the React frontend ----
FROM node:20-alpine AS web
WORKDIR /app/web
# Only package.json (exact versions pinned) so npm resolves the right native
# binaries for Linux instead of using a lockfile made on another OS.
COPY web/package.json ./
RUN npm install --no-audit --no-fund
COPY web/ ./
RUN npm run build

# ---- Stage 2: small runtime with the Express server ----
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY server/package.json ./server/
RUN cd server && npm install --omit=dev --no-audit --no-fund
COPY server/ ./server/
COPY --from=web /app/web/dist ./web/dist
EXPOSE 3000
CMD ["node", "server/index.js"]
