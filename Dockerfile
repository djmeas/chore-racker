# Build stage - use Debian-based image for better native module support
FROM node:20-slim AS builder

WORKDIR /app

# Install dependencies for native module compilation
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*

# Copy package.json only (not lock file - let npm resolve platform-specific deps)
COPY package.json ./

# Fresh install without lock file to get correct platform binaries
RUN npm install

# Copy source code
COPY . .

# Remove any macOS lock file that got copied and rebuild if needed
RUN rm -f package-lock.json

# Build the application
RUN npm run build

# Production stage
FROM node:20-slim AS production

WORKDIR /app

# Create a non-root user
RUN groupadd -g 1001 nodejs && \
    useradd -u 1001 -g nodejs nuxt

# Copy built application from builder (Nuxt 3 .output is self-contained)
COPY --from=builder --chown=nuxt:nodejs /app/.output ./.output

# Create data directory for SQLite database
RUN mkdir -p /app/data && chown -R nuxt:nodejs /app

# Switch to non-root user
USER nuxt

# Expose port
EXPOSE 3000

# Set environment variables
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://localhost:3000').then(() => process.exit(0)).catch(() => process.exit(1))"

# Start the application
CMD ["node", ".output/server/index.mjs"]
