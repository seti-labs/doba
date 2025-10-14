#!/bin/bash

# Deployment script for DOBA Music NFT Marketplace
# Supports local, testnet, and mainnet environments

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
ENVIRONMENT="local"
BUILD_ONLY=false
SKIP_DEPS=false
VERBOSE=false

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to show usage
show_usage() {
    cat << EOF
DOBA Deployment Script

Usage: $0 [OPTIONS]

Options:
    -e, --env ENVIRONMENT    Deployment environment (local, testnet, mainnet)
    -b, --build-only         Only build, don't deploy
    -s, --skip-deps          Skip dependency installation
    -v, --verbose           Enable verbose output
    -h, --help              Show this help message

Environments:
    local       Deploy to local development (default)
    testnet     Deploy to testnet (Paseo/Rococo)
    mainnet     Deploy to mainnet (Astar/Polkadot)

Examples:
    $0                           # Deploy to local
    $0 -e testnet               # Deploy to testnet
    $0 -e mainnet --build-only  # Build for mainnet only
    $0 --skip-deps -v           # Skip deps, verbose output

EOF
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -e|--env)
            ENVIRONMENT="$2"
            shift 2
            ;;
        -b|--build-only)
            BUILD_ONLY=true
            shift
            ;;
        -s|--skip-deps)
            SKIP_DEPS=true
            shift
            ;;
        -v|--verbose)
            VERBOSE=true
            shift
            ;;
        -h|--help)
            show_usage
            exit 0
            ;;
        *)
            print_error "Unknown option: $1"
            show_usage
            exit 1
            ;;
    esac
done

# Validate environment
if [[ ! "$ENVIRONMENT" =~ ^(local|testnet|mainnet)$ ]]; then
    print_error "Invalid environment: $ENVIRONMENT"
    print_error "Must be one of: local, testnet, mainnet"
    exit 1
fi

print_status "Starting DOBA deployment for environment: $ENVIRONMENT"

# Check prerequisites
print_status "Checking prerequisites..."

# Check Node.js
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed"
    exit 1
fi

NODE_VERSION=$(node --version | cut -d'.' -f1 | cut -d'v' -f2)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js version must be 18 or higher (current: $(node --version))"
    exit 1
fi

# Check npm
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed"
    exit 1
fi

# Check Docker (for non-local deployments)
if [[ "$ENVIRONMENT" != "local" ]] && ! command -v docker &> /dev/null; then
    print_error "Docker is required for $ENVIRONMENT deployment"
    exit 1
fi

print_success "Prerequisites check passed"

# Install dependencies
if [ "$SKIP_DEPS" = false ]; then
    print_status "Installing dependencies..."
    npm ci
    print_success "Dependencies installed"
else
    print_warning "Skipping dependency installation"
fi

# Set environment variables based on deployment target
print_status "Configuring environment for $ENVIRONMENT..."

case $ENVIRONMENT in
    local)
        export NEXT_PUBLIC_NETWORK=local
        export NEXT_PUBLIC_RPC_ENDPOINT=ws://127.0.0.1:9944
        export NEXT_PUBLIC_APP_URL=http://localhost:3000
        ;;
    testnet)
        export NEXT_PUBLIC_NETWORK=paseo
        export NEXT_PUBLIC_RPC_ENDPOINT=wss://paseo.rpc.amforc.com
        export NEXT_PUBLIC_APP_URL=https://testnet.doba.app
        ;;
    mainnet)
        export NEXT_PUBLIC_NETWORK=astar
        export NEXT_PUBLIC_RPC_ENDPOINT=wss://rpc.astar.network
        export NEXT_PUBLIC_APP_URL=https://doba.app
        ;;
esac

# Load environment-specific variables
ENV_FILE=".env.${ENVIRONMENT}"
if [ -f "$ENV_FILE" ]; then
    print_status "Loading environment variables from $ENV_FILE"
    set -a
    source "$ENV_FILE"
    set +a
else
    print_warning "Environment file $ENV_FILE not found, using defaults"
fi

# Build the application
print_status "Building application for $ENVIRONMENT..."

if [ "$VERBOSE" = true ]; then
    npm run build
else
    npm run build > /dev/null 2>&1
fi

print_success "Application built successfully"

# Skip deployment if build-only flag is set
if [ "$BUILD_ONLY" = true ]; then
    print_success "Build completed (skipping deployment as requested)"
    exit 0
fi

# Deploy based on environment
print_status "Deploying to $ENVIRONMENT..."

case $ENVIRONMENT in
    local)
        # For local, just start the development server
        print_status "Starting local development server..."
        print_status "Application will be available at: http://localhost:3000"
        
        # Start substrate node if not running
        if ! pgrep -f "substrate-contracts-node" > /dev/null; then
            print_status "Starting local blockchain node..."
            substrate-contracts-node --dev --ws-external &
            NODE_PID=$!
            echo $NODE_PID > .substrate-node.pid
            sleep 3
        fi
        
        # Start the Next.js app
        npm run dev &
        APP_PID=$!
        echo $APP_PID > .nextjs-app.pid
        
        print_success "Local deployment completed"
        print_status "Blockchain node: ws://127.0.0.1:9944"
        print_status "Frontend: http://localhost:3000"
        print_status ""
        print_status "To stop the services, run:"
        print_status "  kill \$(cat .nextjs-app.pid)"
        print_status "  kill \$(cat .substrate-node.pid)"
        ;;
        
    testnet|mainnet)
        # For testnet/mainnet, use Docker
        print_status "Building Docker image..."
        
        docker build \
            --build-arg NEXT_PUBLIC_NETWORK="$NEXT_PUBLIC_NETWORK" \
            --build-arg NEXT_PUBLIC_RPC_ENDPOINT="$NEXT_PUBLIC_RPC_ENDPOINT" \
            --build-arg NEXT_PUBLIC_APP_URL="$NEXT_PUBLIC_APP_URL" \
            -t "doba:$ENVIRONMENT" .
        
        print_success "Docker image built: doba:$ENVIRONMENT"
        
        # Deploy with docker-compose
        if [ -f "docker-compose.$ENVIRONMENT.yml" ]; then
            print_status "Starting services with docker-compose..."
            docker-compose -f "docker-compose.$ENVIRONMENT.yml" up -d
        else
            print_status "Starting container..."
            docker run -d \
                --name "doba-$ENVIRONMENT" \
                -p 3000:3000 \
                "doba:$ENVIRONMENT"
        fi
        
        print_success "$ENVIRONMENT deployment completed"
        ;;
esac

# Health check
print_status "Performing health check..."
sleep 5

if curl -f http://localhost:3000 > /dev/null 2>&1; then
    print_success "Health check passed - application is running"
else
    print_warning "Health check failed - application may still be starting"
fi

# Final status
print_success "DOBA deployment completed successfully!"
print_status ""
print_status "Deployment Summary:"
print_status "  Environment: $ENVIRONMENT"
print_status "  Network: $NEXT_PUBLIC_NETWORK"
print_status "  RPC Endpoint: $NEXT_PUBLIC_RPC_ENDPOINT"
print_status "  App URL: $NEXT_PUBLIC_APP_URL"
print_status ""

case $ENVIRONMENT in
    local)
        print_status "Next steps:"
        print_status "1. Open http://localhost:3000 in your browser"
        print_status "2. Connect your Polkadot wallet"
        print_status "3. Start creating and trading music NFTs!"
        ;;
    testnet|mainnet)
        print_status "Next steps:"
        print_status "1. Configure your domain to point to this server"
        print_status "2. Set up SSL certificates (Let's Encrypt recommended)"
        print_status "3. Configure monitoring and logging"
        print_status "4. Test all functionality end-to-end"
        ;;
esac