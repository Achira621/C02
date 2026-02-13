FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY packages/jobs/package*.json ./packages/jobs/
COPY packages/database/package*.json ./packages/database/
COPY packages/domain/package*.json ./packages/domain/
COPY packages/shared/package*.json ./packages/shared/

# Install dependencies
RUN npm ci

# Copy source code
COPY packages/ ./packages/
COPY tsconfig.json ./

# Generate Prisma client
RUN npm run db:generate

# Build the application
RUN npm run build

# Start the worker
CMD ["npm", "run", "worker"]