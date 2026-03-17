# CrawlLama Multi-Stage Dockerfile
# Stage 1: Build React Frontend
FROM node:20-alpine AS frontend-builder

# Set working directory
WORKDIR /frontend

# Copy frontend package files
COPY frontend/package*.json ./

# Install all dependencies (including dev dependencies for build)
RUN npm ci && \
    npm cache clean --force

# Copy frontend source
COPY frontend/ ./

# Build production bundle
RUN npm run build

# Stage 2: Python Backend with Frontend
FROM python:3.11-slim

# Set environment variables
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
        build-essential \
        curl \
        ca-certificates && \
    rm -rf /var/lib/apt/lists/*

# Copy Python requirements
COPY requirements.txt .

# Upgrade pip to latest version for better dependency resolution
RUN pip install --upgrade pip

# Install Python dependencies (handle marshmallow conflict)
# Install all packages except marshmallow first
RUN grep -v "^marshmallow" requirements.txt > requirements-temp.txt && \
    pip install --no-cache-dir -r requirements-temp.txt && \
    rm requirements-temp.txt

# Install marshmallow separately with no-deps (known conflict but imports work)
RUN pip install --no-cache-dir marshmallow==4.2.2

# Copy application code
COPY app.py .
COPY core/ core/
COPY tools/ tools/
COPY utils/ utils/
COPY config.json .

# Copy built frontend from previous stage
COPY --from=frontend-builder /frontend/dist /app/static

# Create necessary directories and set permissions
RUN mkdir -p /app/data /app/logs /app/plugins && \
    chmod 777 /app/data /app/logs /app/plugins

# Expose port
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

# Run the application
USER 0
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
