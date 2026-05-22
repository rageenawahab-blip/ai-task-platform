# Stage 1: Build dependencies (Multi-stage build step 1)
FROM node:18-alpine AS builder
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm ci

# Stage 2: Final minimal security bundle (Multi-stage build step 2)
FROM node:18-alpine
WORKDIR /usr/src/app
COPY package*.json ./

# Only install production dependencies to keep the image small
RUN npm ci --only=production
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY . .

# Use non-root user for security compliance as required by the assignment
USER node
EXPOSE 5000
CMD ["node", "src/app.js"]