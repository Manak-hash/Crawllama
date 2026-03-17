# Docker Deployment Guide for CrawlLama

This guide covers deploying CrawlLama using Docker and Docker Compose.

## Prerequisites

- Docker Engine 20.10 or higher
- Docker Compose 2.0 or higher
- At least 2GB RAM available
- 5GB free disk space

## Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/Crawllama.git
cd Crawllama
```

### 2. Configure Environment Variables

Copy the example environment file and configure it:

```bash
cp .env.example .env
```

Edit `.env` with your settings:

```bash
# REQUIRED: Set a secure API key
CRAWLLAMA_API_KEY=your-secure-api-key-here

# LLM Configuration (default: Ollama)
LLM_PROVIDER=ollama
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=qwen2.5:7b
```

### 3. Build and Run

Build the Docker image:

```bash
docker-compose build
```

Start the container:

```bash
docker-compose up -d
```

### 4. Access the Application

- **Web Interface**: http://localhost:8000/static/
- **API Documentation**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/health

## Advanced Usage

### Using Redis for Rate Limiting

To enable Redis-based rate limiting:

```bash
docker-compose --profile redis up -d
```

### Custom Port Mapping

Edit `docker-compose.yml` to change the port:

```yaml
ports:
  - "8080:8000"  # Maps host port 8080 to container port 8000
```

### Persistent Data

Data is persisted in the following volumes:

- `./data` - Application data
- `./logs` - Log files
- `./plugins` - Custom plugins

### Production Deployment

For production, consider:

1. **Use a reverse proxy** (nginx/caddy) for SSL termination
2. **Set strong API keys** in environment variables
3. **Enable Redis** for distributed rate limiting
4. **Monitor logs** with `docker-compose logs -f crawllama`
5. **Set up health checks** and monitoring

### Environment Variables Reference

See `.env.example` for all available configuration options.

## Troubleshooting

### Container won't start

Check logs:
```bash
docker-compose logs crawllama
```

### Port already in use

Change the port mapping in `docker-compose.yml`:
```yaml
ports:
  - "8080:8000"  # Use different host port
```

### Permission issues with volumes

Ensure proper permissions:
```bash
chmod -R 755 data logs plugins
```

### Health check failing

Verify the application is responding:
```bash
curl http://localhost:8000/health
```

## Building from Source

If you need to build the frontend separately:

```bash
cd frontend
npm install
npm run build
cd ..
docker-compose build
```

## Security Considerations

1. **API Key**: Always use a strong, randomly generated API key
2. **CORS**: Restrict `ALLOWED_ORIGINS` to trusted domains only
3. **Network**: Consider using a private network in production
4. **Updates**: Regularly update the base images:
   ```bash
   docker-compose pull
   docker-compose up -d --build
   ```

## Maintenance

### View Logs

```bash
# Follow logs in real-time
docker-compose logs -f crawllama

# Last 100 lines
docker-compose logs --tail=100 crawllama
```

### Restart Container

```bash
docker-compose restart crawllama
```

### Stop Container

```bash
docker-compose down
```

### Update to Latest Version

```bash
git pull
docker-compose build
docker-compose up -d
```

## Performance Tuning

### Resource Limits

Add to `docker-compose.yml`:

```yaml
services:
  crawllama:
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 4G
        reservations:
          cpus: '1'
          memory: 2G
```

### Docker Optimization

The multi-stage build keeps the final image small (~500MB). Build times are approximately 3-5 minutes depending on your network speed.

## Support

For issues and questions:
- GitHub Issues: https://github.com/your-username/Crawllama/issues
- Documentation: See `docs/` folder
