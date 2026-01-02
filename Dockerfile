# --- Build frontend ---
FROM node:20-alpine AS frontend-builder
WORKDIR /app

# Accept build arguments for environment variables
ARG GEMINI_API_KEY
ARG VITE_FIREBASE_API_KEY
ARG VITE_FIREBASE_MESSAGING_SENDER_ID
ARG VITE_FIREBASE_APP_ID
ARG VITE_API_URL

# Set environment variables for Vite build
ENV VITE_GEMINI_API_KEY=${GEMINI_API_KEY}
ENV VITE_FIREBASE_API_KEY=${VITE_FIREBASE_API_KEY}
ENV VITE_FIREBASE_MESSAGING_SENDER_ID=${VITE_FIREBASE_MESSAGING_SENDER_ID}
ENV VITE_FIREBASE_APP_ID=${VITE_FIREBASE_APP_ID}
ENV VITE_API_URL=${VITE_API_URL}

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