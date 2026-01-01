# --- Build frontend ---
FROM node:20-alpine AS frontend-builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# --- Build backend ---
FROM node:20-alpine AS backend-builder
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm install
COPY backend/. .

# --- Final image ---
FROM node:20-alpine
WORKDIR /app

# Copy backend code
COPY --from=backend-builder /app/backend ./

# Copy built frontend into backend's public directory
COPY --from=frontend-builder /app/dist ./public

# Create a non-root user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
RUN chown -R appuser:appgroup /app
USER appuser

# Expose the port the app runs on (Cloud Run expects 8080)
EXPOSE ${PORT:-8080}

# Set environment variables
ENV NODE_ENV=production

# Start the server
CMD ["node", "index.js"]

# For local development, mount or copy serviceAccountKey.json if needed.
# For Google Cloud deployments, no key file is needed; default credentials will be used. 