FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY apps/web/package*.json ./apps/web/
COPY packages/shared/package*.json ./packages/shared/

# Install dependencies
RUN npm ci

# Copy source code
COPY apps/ ./apps/
COPY packages/ ./packages/

# Build the application
RUN npm run build --workspace=@co2-marketplace/web

# Expose port
EXPOSE 3000

# Start the development server
CMD ["npm", "run", "dev", "--workspace=@co2-marketplace/web"]