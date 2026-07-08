# NAWABEAUTY Backend Dockerfile
FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy source
COPY . .

# Build backend
RUN npm run build

# Run migrations on start and start server
CMD npx drizzle-kit migrate && node dist/boot.js

EXPOSE 3000
