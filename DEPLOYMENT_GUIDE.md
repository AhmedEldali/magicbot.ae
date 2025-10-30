# Magicbot Landing Page - Production Deployment Guide

## Overview
This guide outlines the complete process for deploying the Magicbot landing page application to production with enterprise-grade security, performance, and reliability.

## Prerequisites

### Required Environment Variables
Configure the following environment variables in your production environment:

```bash
# Database
DATABASE_URL=postgresql://user:password@host:port/database

# Server Configuration
NODE_ENV=production
PORT=5000
LOG_LEVEL=info

# Security
SESSION_SECRET=<generate-strong-random-secret-min-32-chars>

# CORS Whitelist (comma-separated)
ALLOWED_ORIGINS=https://www.magicbot.ae,https://magicbot.ae

# Optional: Video CDN
# If hosting videos on a CDN, set this to your CDN base URL
# This automatically updates CSP headers to allow video loading
VITE_VIDEO_URL=https://cdn.magicbot.ae

# Optional: Database Seeding
# Set to 'true' only on first deployment to seed initial conversation data
SEED_DATABASE=false
```

### Frontend Environment Variables
Create a `.env.production` file in the `client/` directory:

```bash
# Optional: API base URL if different from frontend domain
# VITE_API_URL=https://api.magicbot.ae

# Video CDN Configuration
VITE_VIDEO_URL=https://cdn.magicbot.ae
VITE_VIDEO_FILENAME=elyassi.webm
```

## Video Asset Preparation

### Transparent Background Video (Recommended)
For the best visual experience with transparent backgrounds:

1. **Convert to WebM VP9 with Alpha Channel**:
   ```bash
   ffmpeg -i input.mp4 -c:v vp9 -pix_fmt yuva420p -auto-alt-ref 0 output.webm
   ```

2. **Upload to CDN**:
   - Upload `output.webm` to your CDN
   - Set `VITE_VIDEO_URL` to CDN base URL
   - Set `VITE_VIDEO_FILENAME` to `output.webm`

3. **CDN Configuration**:
   - Enable CORS headers: `Access-Control-Allow-Origin: *`
   - Set cache headers: `Cache-Control: public, max-age=31536000, immutable`
   - Enable compression (gzip/brotli)

### Alternative: Local Video Hosting
If not using a CDN, place video files in `attached_assets/` directory:
- The server automatically serves files from `/assets/*`
- No `VITE_VIDEO_URL` needed
- Update `VITE_VIDEO_FILENAME` to your video file name

## Build Process

### 1. Install Dependencies
```bash
npm ci --production=false
```

### 2. Build Application
```bash
npm run build
```

This creates:
- `dist/index.js` - Optimized server bundle
- `dist/public/` - Static frontend assets with fingerprinted filenames

### 3. Verify Build
```bash
# Check build artifacts exist
test -d dist || echo "Build failed"
test -f dist/index.js || echo "Server bundle missing"
test -d dist/public || echo "Frontend assets missing"
```

## Database Setup

### 1. Initialize Database
```bash
# Push schema to production database
npm run db:push
```

**Note**: Use `npm run db:push --force` if prompted for data loss warnings on first deployment.

### 2. Seed Initial Data (First Deploy Only)
Set `SEED_DATABASE=true` in environment variables on first deployment to populate conversation messages. The application will automatically seed the database on startup.

After first successful startup, set `SEED_DATABASE=false` to prevent re-seeding.

## Production Deployment

### Option 1: Replit Deployment
1. Click "Deploy" in Replit dashboard
2. Configure environment variables in deployment settings
3. Enable autoscaling (recommended: 2-4 instances)
4. Set custom domain: `www.magicbot.ae`
5. Enable HTTPS (automatic with Replit)

### Option 2: Manual Deployment (VPS/Cloud)

#### Start Production Server
```bash
NODE_ENV=production node dist/index.js
```

#### Using PM2 (Recommended)
```bash
# Install PM2 globally
npm install -g pm2

# Start application with PM2
pm2 start dist/index.js --name magicbot-api \
  --instances max \
  --exec-mode cluster \
  --max-memory-restart 500M

# Save PM2 configuration
pm2 save

# Setup PM2 startup script
pm2 startup
```

#### Docker Deployment
```dockerfile
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --production

# Copy built application
COPY dist ./dist
COPY attached_assets ./attached_assets

# Expose port
EXPOSE 5000

# Start application
CMD ["node", "dist/index.js"]
```

Build and run:
```bash
docker build -t magicbot-landing .
docker run -d \
  -p 5000:5000 \
  --env-file .env.production \
  --name magicbot \
  magicbot-landing
```

## Security Checklist

### Pre-Deployment
- [ ] Generate strong `SESSION_SECRET` (min 32 characters)
- [ ] Configure `ALLOWED_ORIGINS` with production domains only
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS/TLS
- [ ] Review CSP configuration in `server/index.ts`
- [ ] Audit npm packages: `npm audit`
- [ ] Update dependencies: `npm update`

### Post-Deployment
- [ ] Verify HTTPS is enforced
- [ ] Test CORS restrictions
- [ ] Verify rate limiting: `curl -I https://www.magicbot.ae/api/messages` (repeat 100+ times)
- [ ] Check security headers: `curl -I https://www.magicbot.ae`
- [ ] Test CSP compliance in browser console
- [ ] Verify video loads correctly

## Performance Optimization

### CDN Configuration
1. **Static Assets**:
   - Use CDN for `dist/public/*` files
   - Set immutable cache headers (1 year)
   - Enable compression (gzip/brotli)

2. **Video Assets**:
   - Host on CDN with geo-replication
   - Enable byte-range requests
   - Set aggressive caching (1 year+)

### Database Tuning
The application uses optimized connection pooling:
- Max connections: 10
- Idle timeout: 30 seconds
- Max uses per connection: 7500

For high traffic, increase `max` in `server/db.ts`:
```typescript
const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
  max: 20, // Increase for high traffic
  // ...
});
```

### Load Balancing
For traffic > 1000 req/min:
1. Deploy multiple application instances
2. Use load balancer (nginx, HAProxy, cloud LB)
3. Enable session persistence (sticky sessions)
4. Consider Redis for session storage

## Monitoring & Health Checks

### Health Check Endpoints
The application exposes two monitoring endpoints:

1. **Basic Health Check**:
   ```bash
   curl https://www.magicbot.ae/healthz
   # Response: {"status":"ok"}
   ```

2. **Detailed Metrics**:
   ```bash
   curl https://www.magicbot.ae/metrics
   # Response includes: uptime, memory, CPU, database status
   ```

### Configure External Monitoring
Set up automated health checks:
- **UptimeRobot**: Monitor `/healthz` every 5 minutes
- **Datadog**: Track `/metrics` endpoint
- **CloudWatch**: Alert on 5xx errors and high latency

### Log Management
Application uses structured JSON logging via Winston:
- Development: Console output with colors
- Production: JSON format for log aggregation

**Recommended log management**:
- **Papertrail**: Aggregate and search logs
- **LogDNA**: Real-time log tailing
- **ELK Stack**: Advanced log analytics

Example log aggregation with Papertrail:
```bash
# Add Papertrail remote syslog
pm2 install pm2-papertrail
pm2 set pm2-papertrail:host logs.papertrailapp.com
pm2 set pm2-papertrail:port 12345
```

## Scaling Recommendations

### Traffic Levels
- **< 1000 req/min**: Single instance sufficient
- **1000-5000 req/min**: 2-4 instances with load balancer
- **5000+ req/min**: Horizontal scaling + Redis session store

### Database Scaling
- **< 100 concurrent users**: Default pool settings (10 connections)
- **100-500 users**: Increase pool to 20 connections
- **500+ users**: Consider read replicas + connection pooling proxy (PgBouncer)

## Troubleshooting

### Video Not Loading in Production
1. Check CSP headers in browser DevTools console
2. Verify `VITE_VIDEO_URL` is set correctly
3. Ensure CDN CORS headers are configured
4. Check network tab for 403/CORS errors

### CORS Errors
1. Verify `ALLOWED_ORIGINS` includes production domain
2. Check `NODE_ENV=production` is set
3. Review CORS configuration in `server/index.ts`

### Rate Limiting Issues
Default: 100 requests per 15 minutes per IP
To adjust, modify `server/index.ts`:
```typescript
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200, // Increase limit
  // ...
});
```

### Memory Leaks
Monitor with `/metrics` endpoint. If memory grows continuously:
1. Check for unclosed database connections
2. Review event listener cleanup in frontend
3. Enable PM2 memory restart: `--max-memory-restart 500M`

### Database Connection Errors
1. Verify `DATABASE_URL` is correct
2. Check database server is accessible
3. Review connection pool logs
4. Test direct connection: `psql $DATABASE_URL`

## CI/CD Pipeline

### GitHub Actions Workflow
The repository includes `.github/workflows/ci.yml`:
- TypeScript type checking
- Build verification
- Security audits
- Artifact upload

### Deployment Automation
```yaml
# Add to .github/workflows/ci.yml
deploy:
  needs: [lint-and-build]
  runs-on: ubuntu-latest
  if: github.ref == 'refs/heads/main'
  
  steps:
    - name: Deploy to production
      # Add your deployment script here
      # Example: Replit, Heroku, AWS, etc.
```

## Rollback Procedure

### Replit
Use Replit's built-in rollback feature:
1. Navigate to deployment history
2. Select previous working version
3. Click "Rollback"

### Manual Deployment
```bash
# Using PM2
pm2 delete magicbot-api
git checkout <previous-commit>
npm ci
npm run build
pm2 start dist/index.js --name magicbot-api
```

## Support & Maintenance

### Regular Maintenance Tasks
- **Weekly**: Review application logs for errors
- **Monthly**: Update npm dependencies
- **Quarterly**: Security audit and penetration testing
- **Annually**: SSL certificate renewal (if manual)

### Critical Security Updates
```bash
# Check for vulnerabilities
npm audit

# Fix automatically if possible
npm audit fix

# Manual review for breaking changes
npm audit fix --force
```

## Contact Information
For production support:
- **Technical Issues**: Create GitHub issue
- **Security Vulnerabilities**: Report privately to security team
- **General Inquiries**: contact@magicbot.ae

---

**Last Updated**: October 26, 2025
**Version**: 1.0.0
