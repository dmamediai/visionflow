# VisionFlow Deployment Guide

**Last Updated:** June 25, 2026  
**Status:** Production-Ready 🚀

---

## Overview

VisionFlow is containerized and ready for deployment. This guide covers:
1. Local Docker development
2. Production Docker build
3. Coolify deployment
4. Health checks & monitoring
5. Troubleshooting

---

## Prerequisites

- Docker 20.10+
- Docker Compose 2.0+
- Node.js 20+ (for local development)
- pnpm 8+ (for local development)
- Git
- Coolify instance (for production)

---

## Local Development Setup

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/visionflow.git
cd visionflow
pnpm install
```

### 2. Environment Setup

```bash
# Copy example to .env.local
cp .env.example .env.local

# Edit with your local API keys
nano .env.local
```

Required for local dev:
- `CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `ANTHROPIC_API_KEY`
- AI provider API keys (at least one)

### 3. Start Local Stack

```bash
# Start all services (web, mcp-server, postgres, redis, minio)
docker-compose up

# Or build fresh
docker-compose up --build

# Specific service
docker-compose up web
docker-compose up mcp-server
```

### 4. Access Services

| Service | URL | Purpose |
|---------|-----|---------|
| **Web App** | http://localhost:3000 | Frontend + API |
| **MCP Server** | http://localhost:3001 | Claude Code integration |
| **MinIO Console** | http://localhost:9001 | File storage (user: minioadmin / pass: minioadmin) |
| **Postgres** | localhost:5432 | Database |
| **Redis** | localhost:6379 | Cache |

### 5. Health Checks

```bash
# Check all services
curl http://localhost:3000/api/health
curl http://localhost:3001/health

# Check database
docker-compose exec postgres psql -U visionflow -d visionflow -c "SELECT 1;"

# Check storage
docker-compose exec minio mc ls minio/visionflow-assets
```

---

## Production Docker Build

### 1. Build Image

```bash
# Build production image
docker build -t visionflow:latest .
docker build -t visionflow-mcp:latest -f Dockerfile.mcp .

# Tag for registry
docker tag visionflow:latest your-registry/visionflow:latest
docker tag visionflow-mcp:latest your-registry/visionflow-mcp:latest
```

### 2. Push to Registry

```bash
# Docker Hub
docker push your-registry/visionflow:latest
docker push your-registry/visionflow-mcp:latest

# Or private registry
docker push registry.internal/visionflow:latest
```

### 3. Image Size Optimization

```bash
# Check image sizes
docker images visionflow*

# Target: <200MB for web, <150MB for mcp-server
# Multi-stage build keeps artifacts out of final image
```

---

## Coolify Deployment

### 1. Create Services in Coolify

**SSH into your Coolify instance:**

```bash
ssh root@your-coolify-instance.com
```

**Create application:**

```bash
# Create VisionFlow app
curl -X POST http://localhost:3000/api/v1/applications \
  -H "Authorization: Bearer YOUR_COOLIFY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "visionflow-web",
    "git_repository": "https://github.com/yourusername/visionflow.git",
    "git_branch": "main",
    "dockerfile": "Dockerfile",
    "ports": [3000]
  }'
```

### 2. Configure Environment

In Coolify dashboard:
1. Navigate to Application → VisionFlow Web
2. Set environment variables (copy from `.env.production.example`)
3. Configure database connection
4. Set up storage credentials

### 3. Deploy

```bash
# Via Coolify UI
# 1. Dashboard → VisionFlow Web
# 2. Click "Deploy"
# 3. Monitor deployment logs

# Or via CLI
coolify deploy visionflow-web
```

### 4. Health Checks

Configure in Coolify:
- **Endpoint:** `/api/health`
- **Interval:** 30 seconds
- **Timeout:** 3 seconds
- **Retries:** 3

---

## Production Environment Variables

### Required Variables

```bash
# Authentication (Clerk)
CLERK_SECRET_KEY=<secret>
CLERK_PUBLISHABLE_KEY=<public>

# Subspace Backend
DATABASE_URL=postgresql://user:password@host:5432/db
REDIS_URL=redis://host:6379

# Storage (S3)
STORAGE_ACCESS_KEY=<key>
STORAGE_SECRET_KEY=<secret>
STORAGE_BUCKET=visionflow-assets

# AI Providers (at least one)
OPENAI_API_KEY=sk-...
# or
FLUX_API_KEY=...

# Claude Integration
ANTHROPIC_API_KEY=sk-ant-...

# Session
SESSION_SECRET=<random-32-bytes>
```

### Optional Variables

```bash
# Monitoring
SENTRY_AUTH_TOKEN=...
NEXT_PUBLIC_POSTHOG_KEY=...

# Custom URLs
NEXT_PUBLIC_APP_URL=https://visionflow.yourdomain.com
NEXT_PUBLIC_API_URL=https://api.visionflow.yourdomain.com

# Feature flags
ENABLE_BETA_FEATURES=false
```

---

## Database Setup

### PostgreSQL Schema

```bash
# Connect to database
docker exec -it visionflow-postgres psql -U visionflow -d visionflow

# Run migrations (if using Prisma)
pnpm -F web prisma migrate deploy

# Or raw SQL
psql -U visionflow -d visionflow < scripts/schema.sql
```

### Backup Strategy

```bash
# Daily backup
0 2 * * * docker exec visionflow-postgres pg_dump -U visionflow visionflow | gzip > /backups/visionflow-$(date +\%Y\%m\%d).sql.gz

# Retention: 30 days
find /backups -name "visionflow-*.sql.gz" -mtime +30 -delete
```

---

## Storage Setup

### MinIO Production

For production, use S3-compatible service (AWS S3, DigitalOcean Spaces, etc.):

```bash
# Update environment
STORAGE_ENDPOINT=s3.amazonaws.com
STORAGE_BUCKET=visionflow-prod
STORAGE_REGION=us-east-1
STORAGE_ACCESS_KEY=AKIAIOSFODNN7EXAMPLE
STORAGE_SECRET_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
```

**Bucket configuration:**
- Enable versioning
- Set lifecycle policy (keep 90 days)
- Enable server-side encryption
- Configure CORS for app domain

---

## Monitoring & Logging

### Health Checks

```bash
# Check app health
curl -f http://visionflow.yourdomain.com/api/health || exit 1

# Check MCP server
curl -f http://mcp.visionflow.yourdomain.com/health || exit 1

# Check database
nc -zv postgres-host 5432

# Check storage
aws s3 ls s3://visionflow-prod/
```

### Logging

```bash
# Docker logs
docker logs -f visionflow-web
docker logs -f visionflow-mcp

# Application logs
tail -f /var/log/visionflow/app.log

# Nginx access logs
tail -f /var/log/nginx/visionflow.access.log
```

### Performance Monitoring

- **Sentry:** Application error tracking
- **PostHog:** User analytics
- **Prometheus:** Metrics collection
- **Grafana:** Metrics visualization

---

## SSL/TLS Setup

### Let's Encrypt with Nginx

```nginx
server {
    listen 443 ssl http2;
    server_name visionflow.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/visionflow.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/visionflow.yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Auto-renewal

```bash
# Certbot renewal (runs daily)
certbot renew --quiet --post-hook "systemctl reload nginx"
```

---

## Scaling

### Horizontal Scaling

```bash
# Run multiple web instances
docker-compose up --scale web=3

# Use load balancer (nginx)
upstream visionflow {
    server web:3000;
    server web:3000;
    server web:3000;
}
```

### Vertical Scaling

**Increase resource limits in docker-compose:**

```yaml
services:
  web:
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 4G
        reservations:
          cpus: '1'
          memory: 2G
```

---

## Troubleshooting

### Container Won't Start

```bash
# Check logs
docker logs visionflow-web

# Verify environment variables
docker inspect visionflow-web | grep -A 50 "Env"

# Test locally
docker run -it --rm \
  -e NODE_ENV=production \
  visionflow:latest \
  node -e "console.log('OK')"
```

### Database Connection Failed

```bash
# Check database is running
docker-compose ps postgres

# Verify credentials
psql -h localhost -U visionflow -d visionflow -c "SELECT 1;"

# Check connection string
echo $DATABASE_URL | grep -o 'postgresql://.*'
```

### Storage/S3 Issues

```bash
# Test S3 credentials
aws s3 ls --endpoint-url $STORAGE_ENDPOINT

# Check bucket permissions
aws s3api head-bucket --bucket $STORAGE_BUCKET

# Verify CORS
aws s3api get-bucket-cors --bucket $STORAGE_BUCKET
```

### High Memory Usage

```bash
# Check memory per container
docker stats

# Increase Node.js memory limit
NODE_OPTIONS="--max-old-space-size=4096"

# Profile with clinic.js
npm install -g clinic
clinic doctor -- pnpm -F web start
```

---

## Rollback Strategy

### Docker Rollback

```bash
# Pull previous version
docker pull your-registry/visionflow:v1.0.0

# Stop current container
docker-compose down

# Start previous version
docker run -d --name visionflow your-registry/visionflow:v1.0.0

# Restart services
docker-compose up -d
```

### Database Rollback

```bash
# Restore from backup
gunzip < /backups/visionflow-20260625.sql.gz | psql -U visionflow -d visionflow

# Or reset migrations
pnpm -F web prisma migrate resolve --rolled-back migration_name
pnpm -F web prisma migrate deploy
```

---

## Security Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong `SESSION_SECRET`
- [ ] Enable HTTPS/SSL
- [ ] Restrict database network access
- [ ] Use environment variables (not hardcoded)
- [ ] Enable database backups
- [ ] Configure firewall rules
- [ ] Set up log aggregation
- [ ] Enable security headers (CSP, HSTS)
- [ ] Rotate API keys quarterly
- [ ] Enable rate limiting
- [ ] Set up monitoring alerts

---

## Performance Targets

| Metric | Target | Check |
|--------|--------|-------|
| **Build time** | <5 minutes | `docker build` |
| **Startup time** | <30 seconds | `docker logs` |
| **Memory usage** | <500MB | `docker stats` |
| **API latency** | <100ms p95 | Prometheus/Grafana |
| **Uptime** | 99.9% | Monitoring alerts |

---

## Support & Maintenance

### Weekly Maintenance

```bash
# Check for updates
docker pull your-registry/visionflow:latest

# Review logs for errors
docker logs visionflow-web | grep -i error

# Verify backups completed
ls -lh /backups/visionflow-*.sql.gz | tail -7
```

### Monthly Maintenance

```bash
# Prune old images/containers
docker image prune -a --filter "until=720h"

# Update dependencies
pnpm update

# Run security scan
docker scan visionflow:latest

# Review monitoring dashboards
```

---

## Next Steps

1. **Configure cloud infrastructure** (AWS, DigitalOcean, etc.)
2. **Set up CI/CD pipeline** (GitHub Actions → Docker → Registry → Coolify)
3. **Configure monitoring** (Sentry, PostHog, Prometheus)
4. **Set up alerts** (PagerDuty, Slack)
5. **Document runbooks** (incident response)
6. **Plan disaster recovery** (backup/restore procedures)

---

## References

- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Coolify Deployment](https://coolify.io/docs)
- [PostgreSQL Backup](https://www.postgresql.org/docs/current/backup.html)
- [Next.js Production](https://nextjs.org/docs/deployment)

---

**Status: READY FOR PRODUCTION DEPLOYMENT** ✅

🚀 Ready to ship!
