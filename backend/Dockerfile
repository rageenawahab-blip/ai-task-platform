# --- STAGE 1: Build (The "Kitchen") ---
# This stage has all the tools needed to compile/build your app
FROM node:20-slim AS builder
WORKDIR /app

# Install build tools if your project needs them
RUN apt-get update && apt-get install -y python3 make g++

# Copy package files and install EVERYTHING (including dev dependencies)
COPY package*.json ./
RUN npm install

# Copy source code and build
COPY . .
# If you had a 'build' script, you'd run it here (e.g., RUN npm run build)

# --- STAGE 2: Production (The "Dining Room") ---
# This stage is clean and lightweight
FROM node:20-slim

# Create a non-root user for security (Requirement from your PDF)
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser

WORKDIR /app

# Copy ONLY the node_modules and your source code from the 'builder'
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/src ./src
COPY --from=builder /app/package.json ./package.json

# Final security step: Change ownership and set non-root user
RUN chown -R appuser:appgroup /app
USER appuser

EXPOSE 5000
CMD ["node", "src/app.js"]