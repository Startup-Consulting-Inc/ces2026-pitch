# Docker Deployment Guide

This guide explains how to deploy the InvestorHub application using Docker and Docker Compose.

## Prerequisites

- Docker Engine 20.10+ installed
- Docker Compose 2.0+ installed
- Firebase service account credentials (`serviceAccountKey.json`)
- Gemini API key for AI features

## Quick Start

1. **Clone the repository** (if not already done)
   ```bash
   git clone <repository-url>
   cd ces2026-pitch
   ```

2. **Set up environment variables**
   ```bash
   cp .env.docker.example .env
   ```

   Edit `.env` and add your credentials:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   PORT=8080
   NODE_ENV=production
   ```

3. **Add Firebase credentials**

   Place your `serviceAccountKey.json` file in the `backend/` directory:
   ```bash
   backend/serviceAccountKey.json
   ```

4. **Build and start the application**
   ```bash
   docker-compose up --build -d
   ```

5. **Access the application**

   Open your browser to: `http://localhost:8080`

## Docker Commands

### Basic Operations

```bash
# Build and start in detached mode
docker-compose up -d

# Build and start with logs visible
docker-compose up --build

# Rebuild without cache (clean build)
docker-compose build --no-cache

# Stop the application
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

### Monitoring & Debugging

```bash
# View logs
docker-compose logs -f app

# Check container status
docker-compose ps

# Restart the application
docker-compose restart app

# Execute commands inside container
docker-compose exec app sh

# Check health status
docker-compose exec app wget -qO- http://localhost:8080
```

### Maintenance

```bash
# Remove all stopped containers
docker container prune

# Remove unused images
docker image prune -a

# View container resource usage
docker stats investorhub-app
```

## Architecture

### Container Structure

The Docker setup uses a **multi-stage build** approach:

1. **Frontend Builder Stage**
   - Builds React + Vite application
   - Injects `GEMINI_API_KEY` at build time
   - Outputs static files to `/dist`

2. **Backend Builder Stage**
   - Installs Node.js dependencies for Express server
   - Prepares backend code

3. **Final Production Stage**
   - Combines backend with built frontend
   - Serves static files from `/app/public`
   - Runs Express server on port 8080
   - Non-root user for security

### Port Mapping

- **Host Port**: 8080 (configurable via `PORT` in `.env`)
- **Container Port**: 8080 (internal)

### Volumes

- `./backend/serviceAccountKey.json:/app/serviceAccountKey.json:ro`
  - Mounts Firebase credentials (read-only)
  - Required for Firestore access

### Environment Variables

**Build-time variables** (passed as build args):
- `GEMINI_API_KEY` - Required for frontend AI features

**Runtime variables** (container environment):
- `PORT=8080` - Server port
- `NODE_ENV=production` - Environment mode
- `GOOGLE_CLOUD_PROJECT` - GCP project ID (optional)

### Health Checks

The container includes health monitoring:
- **Check**: HTTP GET to `http://localhost:8080`
- **Interval**: Every 30 seconds
- **Timeout**: 10 seconds
- **Retries**: 3 attempts
- **Start Period**: 40 seconds

## Troubleshooting

### Container won't start

```bash
# Check logs for errors
docker-compose logs app

# Verify environment variables
docker-compose config

# Ensure serviceAccountKey.json exists
ls -la backend/serviceAccountKey.json
```

### Build failures

```bash
# Clean rebuild
docker-compose down
docker-compose build --no-cache
docker-compose up

# Check disk space
docker system df
```

### Permission errors

```bash
# Ensure serviceAccountKey.json has correct permissions
chmod 644 backend/serviceAccountKey.json

# Check container user
docker-compose exec app whoami
```

### Application errors

```bash
# View real-time logs
docker-compose logs -f app

# Check container health
docker-compose ps

# Inspect container
docker inspect investorhub-app
```

### Port already in use

```bash
# Change port in .env file
PORT=8081

# Or stop conflicting service
lsof -ti:8080 | xargs kill
```

## Production Deployment

For production deployments, consider:

1. **Use Secret Manager** instead of mounting `serviceAccountKey.json`
   - Configure Google Secret Manager
   - Update backend to use Secret Manager client
   - Remove volume mount from `docker-compose.yml`

2. **Enable HTTPS** with reverse proxy
   - Use Nginx or Traefik
   - Configure SSL certificates
   - Update CORS settings

3. **Add database backups**
   - Set up Firestore backup schedules
   - Configure automated snapshots

4. **Implement monitoring**
   - Add Prometheus metrics
   - Configure alerting
   - Set up log aggregation

5. **Use orchestration** for scaling
   - Kubernetes for multi-container deployments
   - Cloud Run for serverless scaling
   - Docker Swarm for simpler clustering

## Security Considerations

1. **Never commit** `.env` or `serviceAccountKey.json` to version control
2. **Use read-only** volume mounts for sensitive files
3. **Run as non-root** user (already configured)
4. **Keep images updated** regularly
5. **Scan for vulnerabilities**:
   ```bash
   docker scan investorhub-app
   ```

## Cloud Deployment

This application is also configured for Google Cloud Run deployment:

```bash
# Deploy to Cloud Run
gcloud builds submit --project=myresume-457817 --config=cloudbuild.yaml .
```

See `CLAUDE.md` for full Cloud Run deployment instructions.

## Support

For issues or questions:
- Check application logs: `docker-compose logs -f app`
- Review Firestore connection in logs
- Verify environment variables are set correctly
- Ensure all prerequisites are installed
