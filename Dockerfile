# Multi-stage Dockerfile for DOBA NFT Marketplace

# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci --only=production

# Copy source code
COPY . .

# Set build-time environment variables
ARG NEXT_PUBLIC_NETWORK=paseo
ARG NEXT_PUBLIC_RPC_ENDPOINT=wss://paseo.rpc.amforc.com
ARG NEXT_PUBLIC_IPFS_PROVIDER=pinata

ENV NEXT_PUBLIC_NETWORK=$NEXT_PUBLIC_NETWORK
ENV NEXT_PUBLIC_RPC_ENDPOINT=$NEXT_PUBLIC_RPC_ENDPOINT  
ENV NEXT_PUBLIC_IPFS_PROVIDER=$NEXT_PUBLIC_IPFS_PROVIDER

# Build the application
RUN npm run build

# Production stage
FROM node:18-alpine AS runner

WORKDIR /app

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy built application
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Set ownership
RUN chown -R nextjs:nodejs /app
USER nextjs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
	CMD curl -f http://localhost:3000/api/health || exit 1

# Start the application
CMD ["node", "server.js"]