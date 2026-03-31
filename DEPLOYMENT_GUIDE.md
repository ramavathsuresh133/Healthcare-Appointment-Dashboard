# 🚀 Complete Deployment Guide

## Healthcare Appointment Dashboard - Production Deployment

---

## Table of Contents

1. [Local Deployment (Docker)](#local-deployment)
2. [AWS Deployment](#aws-deployment)
3. [Heroku Deployment](#heroku-deployment)
4. [DigitalOcean Deployment](#digitalocean-deployment)
5. [Vercel Frontend Deployment](#vercel-frontend)
6. [CI/CD Pipeline](#cicd-pipeline)
7. [Monitoring & Logging](#monitoring)
8. [Backup & Recovery](#backup)
9. [Security Hardening](#security)
10. [Scaling Strategies](#scaling)

---

## Local Deployment (Docker)

### Prerequisites
- Docker Desktop installed
- Docker Compose installed
- Git installed

### Quick Start
```bash
# Clone repository
git clone <your-repo-url>
cd Healthcare-Appointment-Dashboard

# Create .env file
cat > .env << EOF
NODE_ENV=production
JWT_SECRET=your-strong-secret-key-here
STRIPE_SECRET_KEY=sk_test_...
CLOUDINARY_NAME=your-name
CLOUDINARY_API_KEY=your-key
CLOUDINARY_API_SECRET=your-secret
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
CLIENT_URL=http://localhost
MONGO_URI=mongodb://admin:admin123@mongodb:27017/healthcare-dashboard?authSource=admin
EOF

# Start all services
docker-compose up -d

# Verify services
docker-compose ps

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Verify Deployment
```bash
# Backend health check
curl http://localhost:5000/api/health

# Frontend check
open http://localhost

# MongoDB connection
docker exec healthcare_mongodb mongosh -u admin -p admin123
```

### Database initialization
```bash
# Create test data
docker exec healthcare_backend npm run seed

# Backup database
docker exec healthcare_mongodb mongodump --username admin --password admin123 --out /data/backup

# Restore database
docker exec healthcare_mongodb mongorestore --username admin --password admin123 /data/backup
```

---

## AWS Deployment

### Architecture
```
ALB (Load Balancer)
  ├── ECS Cluster (Backend)
  │   ├── Task 1 (API Server)
  │   ├── Task 2 (API Server)
  │   └── Task 3 (API Server)
  ├── RDS (MongoDB/MySQL)
  ├── ElastiCache (Redis)
  └── CloudFront (CDN)

S3 Bucket (Frontend)
CloudWatch (Monitoring)
Route53 (DNS)
```

### Step 1: Create ECR Repository
```bash
# Create backend repository
aws ecr create-repository --repository-name healthcare-backend

# Create frontend repository
aws ecr create-repository --repository-name healthcare-frontend

# Get login credentials
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

# Build and push backend
docker build -t healthcare-backend ./server
docker tag healthcare-backend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/healthcare-backend:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/healthcare-backend:latest

# Build and push frontend
docker build -t healthcare-frontend ./client
docker tag healthcare-frontend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/healthcare-frontend:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/healthcare-frontend:latest
```

### Step 2: Create RDS Database
```bash
# Create MongoDB Atlas cluster (recommended)
# Or use AWS DocumentDB:
aws docdb create-db-cluster \
  --db-cluster-identifier healthcare-db \
  --engine docdb \
  --master-username admin \
  --master-user-password yourpassword123 \
  --backup-retention-period 7
```

### Step 3: Create ECS Cluster
```bash
# Create cluster
aws ecs create-cluster --cluster-name healthcare-cluster

# Register task definition
aws ecs register-task-definition --cli-input-json file://task-definition.json

# Create service
aws ecs create-service \
  --cluster healthcare-cluster \
  --service-name healthcare-api \
  --task-definition healthcare-backend \
  --desired-count 3 \
  --load-balancers targetGroupArn=arn:aws:elasticloadbalancing:...,containerName=backend,containerPort=5000
```

### Step 4: Create Application Load Balancer
```bash
# Create load balancer
aws elbv2 create-load-balancer \
  --name healthcare-alb \
  --subnets subnet-xxx subnet-yyy \
  --security-groups sg-xxx \
  --scheme internet-facing

# Create target group
aws elbv2 create-target-group \
  --name healthcare-targets \
  --protocol HTTP \
  --port 5000 \
  --vpc-id vpc-xxx

# Create listener
aws elbv2 create-listener \
  --load-balancer-arn arn:aws:elasticloadbalancing:... \
  --protocol HTTP \
  --port 80 \
  --default-actions Type=forward,TargetGroupArn=arn:aws:elasticloadbalancing:...
```

### Step 5: Deploy Frontend to S3 + CloudFront
```bash
# Build frontend
cd client && npm run build

# Create S3 bucket
aws s3 mb s3://healthcare-dashboard-frontend

# Upload files
aws s3 sync dist/ s3://healthcare-dashboard-frontend --delete

# Create CloudFront distribution
aws cloudfront create-distribution --distribution-config file://cloudfront-config.json

# Update DNS
# Point yourdomain.com to CloudFront distribution
```

### AWS Cost Estimation
- ECS: ~$100-200/month
- RDS: ~$50-100/month
- S3: ~$5-10/month
- CloudFront: ~$20-50/month
- ElastiCache: ~$20-50/month
- **Total**: ~$200-400/month

---

## Heroku Deployment

### Backend Deployment
```bash
# Install Heroku CLI
curl https://cli.heroku.com/install.sh | sh

# Login to Heroku
heroku login

# Create app
heroku create healthcare-dashboard-api

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your-secret-key
heroku config:set STRIPE_SECRET_KEY=sk_...
heroku config:set CLOUDINARY_NAME=your-name
heroku config:set CLOUDINARY_API_KEY=your-key
heroku config:set CLOUDINARY_API_SECRET=your-secret
heroku config:set EMAIL_USER=your-email@gmail.com
heroku config:set EMAIL_PASS=your-password
heroku config:set MONGO_URI=mongodb+srv://...

# Create Procfile
echo "web: npm start" > server/Procfile

# Deploy
cd server
git push heroku main

# View logs
heroku logs --tail

# Scale dynos
heroku ps:scale web=3
```

### Frontend Deployment
```bash
# Create app
heroku create healthcare-dashboard-ui

# Set buildpack
heroku buildpacks:set heroku/nodejs

# Create Procfile
echo "web: npm start" > client/Procfile

# Deploy
cd client
git push heroku main
```

### Heroku Cost
- Free tier: $0/month
- Basic: ~$50/month
- Standard: ~$100/month
- Premium: ~$250+/month

---

## DigitalOcean Deployment

### Step 1: Create Droplet
```bash
# Create App Platform (recommended)
# Or create Droplet:
# - Image: Ubuntu 22.04 LTS
# - Size: $12/month (2GB RAM)
# - Region: Choose closest
# - Add SSH key
```

### Step 2: Setup Server
```bash
# SSH into server
ssh root@your-server-ip

# Update system
apt-get update && apt-get upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
curl -L "https://github.com/docker/compose/releases/download/v2.0.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Install Node.js
curl -sL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt-get install -y nodejs
```

### Step 3: Deploy Application
```bash
# Clone repository
git clone your-repo-url
cd Healthcare-Appointment-Dashboard

# Create .env
nano .env

# Start with Docker Compose
docker-compose up -d

# Setup SSL with Let's Encrypt
apt-get install certbot python3-certbot-nginx
certbot certonly --standalone -d yourdomain.com

# Configure Nginx
# Update docker-compose.yml with SSL certs
# docker-compose up -d
```

### Step 4: Setup Domain
```bash
# In DigitalOcean DNS
# Add A record pointing to server IP
yourdomain.com -> your-server-ip
api.yourdomain.com -> your-server-ip
```

### Step 5: Setup Monitoring
```bash
# Install monitoring
apt-get install -y prometheus node-exporter grafana-server

# Configure auto-restart
docker update --restart=always healthcare_backend
docker update --restart=always healthcare_frontend
docker update --restart=always healthcare_mongodb
```

### DigitalOcean Cost
- Droplet ($12/month) + Monitoring ($12/month) + Storage ($5/month)
- **Total**: ~$30-50/month

---

## Vercel Frontend Deployment

### Step 1: Connect Repository
```bash
# Push to GitHub
git push origin main

# Visit Vercel dashboard
# Click "New Project"
# Select GitHub repository
# Configure build settings
```

### Step 2: Configure Environment
```
VITE_API_URL=https://api.yourdomain.com
VITE_STRIPE_PUBLIC_KEY=pk_live_...
```

### Step 3: Deploy
```bash
# Automatic deployment on git push
# Manual deployment:
vercel --prod
```

### Vercel Cost
- Free tier: $0/month
- Pro: $20/month

---

## CI/CD Pipeline

### GitHub Actions Setup
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
    
    - name: Install dependencies (Backend)
      run: |
        cd server
        npm ci
    
    - name: Run tests (Backend)
      run: |
        cd server
        npm test
    
    - name: Build backend
      run: |
        cd server
        npm run build
    
    - name: Build frontend
      run: |
        cd client
        npm ci
        npm run build
    
    - name: Deploy to AWS
      env:
        AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
        AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
      run: |
        aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin ${{ secrets.AWS_ACCOUNT_ID }}.dkr.ecr.us-east-1.amazonaws.com
        docker build -t healthcare-backend ./server
        docker tag healthcare-backend:latest ${{ secrets.AWS_ACCOUNT_ID }}.dkr.ecr.us-east-1.amazonaws.com/healthcare-backend:latest
        docker push ${{ secrets.AWS_ACCOUNT_ID }}.dkr.ecr.us-east-1.amazonaws.com/healthcare-backend:latest
```

---

## Monitoring & Logging

### CloudWatch Monitoring (AWS)
```bash
# Enable CloudWatch agent
aws ssm send-command \
  --instance-ids i-xxx \
  --document-name "AWS-ConfigureAWSPackage" \
  --parameters '{"action":["Install"],"name":["AmazonCloudWatchAgent"]}'

# Create custom metrics
aws cloudwatch put-metric-data \
  --namespace Healthcare \
  --metric-name ActiveUsers \
  --value 150
```

### Application Metrics
```bash
# Backend metrics endpoint
GET /api/metrics

# Prometheus integration
docker run -d -p 9090:9090 prom/prometheus

# Grafana dashboards
docker run -d -p 3000:3000 grafana/grafana
```

### Error Tracking (Sentry)
```javascript
// In server.js
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: "your-sentry-dsn",
  tracesSampleRate: 1.0
});

// In client
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "your-sentry-dsn"
});
```

---

## Backup & Recovery

### Database Backup Strategy
```bash
# Daily backup to S3
0 2 * * * /scripts/backup-mongodb.sh

# Monthly full backup
0 0 1 * * /scripts/full-backup.sh

# Script content
#!/bin/bash
TIMESTAMP=$(date +%Y-%m-%d_%H-%M-%S)
mongodump --uri "mongodb+srv://..." --out /tmp/backup-$TIMESTAMP
aws s3 cp /tmp/backup-$TIMESTAMP s3://healthcare-backups/
```

### Restore from Backup
```bash
# List backups
aws s3 ls s3://healthcare-backups/

# Download backup
aws s3 cp s3://healthcare-backups/backup-2026-02-23.tar /tmp/

# Restore
tar -xf /tmp/backup-2026-02-23.tar
mongorestore --uri "mongodb+srv://..." /tmp/backup-2026-02-23/
```

---

## Security Hardening

### SSL/TLS Configuration
```bash
# Generate SSL certificate
certbot certonly --webroot -w /var/www/html -d yourdomain.com

# Update nginx
listen 443 ssl;
ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
```

### Security Headers
```javascript
// server.js
app.use(helmet()); // Adds security headers

// Additional headers
app.use((req, res, next) => {
  res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Content-Security-Policy', "default-src 'self'");
  next();
});
```

### Database Security
```bash
# Enable authentication
MONGO_URI=mongodb+srv://admin:strong-password@cluster.mongodb.net/healthcare?authSource=admin

# IP Whitelist in MongoDB Atlas
# Only allow your server IPs
```

### API Rate Limiting
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

### Environment Variables
```bash
# Never commit secrets
echo ".env" >> .gitignore
echo ".env.local" >> .gitignore

# Use secrets manager
# AWS Secrets Manager
# HashiCorp Vault
# Azure Key Vault
```

---

## Scaling Strategies

### Horizontal Scaling
```bash
# Add more containers
docker-compose up -d --scale backend=5

# AWS: Auto Scaling Group
# DigitalOcean: Load Balancer + Multiple Droplets
# Heroku: Scale dynos
heroku ps:scale web=5
```

### Vertical Scaling
```bash
# Upgrade server size
# AWS: Increase EC2 instance size
# DigitalOcean: Resize Droplet
# Heroku: Upgrade from Eco to Standard
```

### Database Optimization
```bash
# Add indexes
db.appointments.createIndex({ "date": 1, "doctorId": 1 });
db.users.createIndex({ "email": 1 });

# Replication
db.replSetInitiate({
  _id: "rs0",
  members: [
    { _id: 0, host: "primary:27017" },
    { _id: 1, host: "secondary1:27017" },
    { _id: 2, host: "secondary2:27017" }
  ]
});
```

### Caching Strategy
```javascript
// Redis caching
const redis = require('redis');
const client = redis.createClient();

// Cache doctor list
app.get('/api/doctors', (req, res) => {
  const cacheKey = 'doctors_list';
  
  client.get(cacheKey, (err, data) => {
    if (data) {
      return res.json(JSON.parse(data));
    }
    
    // Fetch from DB and cache for 1 hour
    Doctor.find().then(doctors => {
      client.setex(cacheKey, 3600, JSON.stringify(doctors));
      res.json(doctors);
    });
  });
});
```

---

## Deployment Checklist

### Pre-Deployment
- [ ] All tests passing
- [ ] Security audit completed
- [ ] Performance tested
- [ ] Database backups created
- [ ] SSL certificates valid
- [ ] Environment variables configured
- [ ] Dependencies updated
- [ ] Code reviewed

### Deployment
- [ ] Backup current database
- [ ] Deploy backend
- [ ] Run database migrations
- [ ] Verify backend health
- [ ] Deploy frontend
- [ ] Verify frontend loading
- [ ] Test critical flows
- [ ] Monitor error logs

### Post-Deployment
- [ ] Verify all endpoints working
- [ ] Check real-time features
- [ ] Test payment processing
- [ ] Verify email notifications
- [ ] Monitor performance metrics
- [ ] Check user feedback
- [ ] Document any issues
- [ ] Plan follow-up improvements

---

## Cost Summary

| Provider | Monthly Cost | Use Case |
|----------|-------------|----------|
| Docker Compose | Free | Development |
| AWS | $200-400 | Production (Enterprise) |
| Heroku | $50-250 | Production (Startups) |
| DigitalOcean | $30-100 | Production (SMB) |
| Vercel | Free-$20 | Frontend only |
| MongoDB Atlas | $0-100+ | Database |
| Stripe | 2.9% + $0.30 | Payments |
| **Total** | **$300-800+** | **Full Stack** |

---

## Next Steps

1. ✅ Choose deployment platform
2. ✅ Setup CI/CD pipeline
3. ✅ Configure monitoring
4. ✅ Setup backup strategy
5. ✅ Deploy to staging
6. ✅ Run full QA tests
7. ✅ Deploy to production
8. ✅ Monitor and iterate

---

**Deployment Complete! 🎉**

Your Healthcare Appointment Dashboard is now production-ready!

For support, visit: [Documentation](README.md)

