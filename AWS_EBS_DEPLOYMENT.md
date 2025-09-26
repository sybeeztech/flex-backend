# AWS Elastic Beanstalk Deployment Guide
## Flex Living Reviews Dashboard Backend

### 📋 Prerequisites

1. **AWS Account** with appropriate permissions
2. **AWS CLI** installed and configured
3. **EB CLI** (Elastic Beanstalk Command Line Interface)
4. **Node.js 18+** installed locally

### 🔧 Step-by-Step Deployment

#### 1. Install AWS EB CLI
```bash
# Using pip
pip install awsebcli --upgrade --user

# Using Homebrew (macOS)
brew install awsebcli

# Verify installation
eb --version
```

#### 2. Configure AWS Credentials
```bash
# Configure AWS CLI with your credentials
aws configure

# Enter your:
# - AWS Access Key ID
# - AWS Secret Access Key  
# - Default region (e.g., us-east-1)
# - Default output format (json)
```

#### 3. Initialize Elastic Beanstalk Application
```bash
cd backend

# Initialize EB application
eb init

# Follow the prompts:
# - Select region
# - Choose "Create new application" 
# - Application name: flex-living-backend
# - Platform: Node.js
# - Platform version: Node.js 18 running on 64bit Amazon Linux 2
# - Setup SSH: Yes (recommended)
```

#### 4. Create Environment and Deploy
```bash
# Create production environment
eb create flex-living-backend-prod

# This will:
# - Create EC2 instances
# - Set up load balancer  
# - Configure auto-scaling
# - Deploy your application
```

#### 5. Configure Environment Variables
```bash
# Set environment variables via EB CLI
eb setenv HOSTAWAY_ACCOUNT_ID="61148"
eb setenv HOSTAWAY_API_KEY="your-jwt-token"
eb setenv GOOGLE_PLACES_API_KEY="AIzaSyBGe5B88LTqseTVgKMPwY4G62p33ZkgFfc"
eb setenv USE_MOCK_DATA="true"
eb setenv NODE_ENV="production"
eb setenv FRONTEND_URL="https://your-amplify-domain.amplifyapp.com"

# Or set via AWS Console:
# 1. Go to Elastic Beanstalk Console
# 2. Select your application
# 3. Configuration → Software → Environment properties
```

#### 6. Update CORS for Production
Before deploying, update the CORS configuration in your backend to include your Amplify domain:

```typescript
// In src/app.ts, update CORS origins:
const corsOptions = {
  origin: [
    'http://localhost:8080',
    'http://localhost:8081', 
    'https://your-amplify-domain.amplifyapp.com'  // Add your Amplify URL
  ],
  credentials: true,
};
```

#### 7. Deploy Updates
```bash
# Deploy changes
eb deploy

# Monitor deployment
eb logs

# Check application health
eb health

# Open application in browser
eb open
```

### 🔧 Configuration Files Created

| File | Purpose |
|------|---------|
| `.ebextensions/nodejs.config` | Node.js runtime configuration |
| `.ebextensions/build.config` | TypeScript build process |
| `.ebextensions/environment.config` | Environment variables |
| `.ebignore` | Files to exclude from deployment |
| `deploy-to-ebs.sh` | Deployment automation script |

### 📊 Monitoring and Management

#### View Application Logs
```bash
# Real-time logs
eb logs --all

# Save logs to file
eb logs --all > application-logs.txt
```

#### Monitor Application Health
```bash
# Check health status
eb health

# Detailed health information
eb health --refresh
```

#### Scale Application
```bash
# Scale to 2 instances
eb scale 2

# Auto-scaling configuration via console
```

### 🔄 CI/CD Integration

#### Option 1: Manual Deployment
```bash
# Build and deploy manually
npm run build
eb deploy
```

#### Option 2: GitHub Actions (Recommended)
Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Elastic Beanstalk

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
        
    - name: Install dependencies
      run: npm install
      working-directory: ./backend
      
    - name: Build application
      run: npm run build
      working-directory: ./backend
      
    - name: Deploy to EB
      uses: einaregilsson/beanstalk-deploy@v18
      with:
        aws_access_key: ${{ secrets.AWS_ACCESS_KEY_ID }}
        aws_secret_key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
        application_name: flex-living-backend
        environment_name: flex-living-backend-prod
        region: us-east-1
        version_label: ${{ github.sha }}
        deployment_package: backend
```

### 🚨 Troubleshooting

#### Common Issues:

1. **Build Failures**
   ```bash
   # Check build logs
   eb logs --all
   
   # Common fix: ensure TypeScript builds locally
   npm run build
   ```

2. **Environment Variables Not Set**
   ```bash
   # List current environment variables
   eb printenv
   
   # Reset environment variables
   eb setenv KEY="value"
   ```

3. **CORS Issues**
   - Update `FRONTEND_URL` environment variable
   - Check CORS configuration in `src/app.ts`

4. **API Rate Limits**
   - Monitor Google Places API usage
   - Consider upgrading to paid tier

### 💰 Cost Considerations

- **t3.micro** instances are eligible for AWS Free Tier
- **Application Load Balancer** costs ~$16/month
- **Data transfer** charges apply
- Consider **Reserved Instances** for production

### 🔒 Security Best Practices

1. **Environment Variables**: Never commit API keys to code
2. **IAM Roles**: Use least-privilege access
3. **VPC**: Consider deploying in private subnet
4. **SSL/TLS**: Enable HTTPS in production
5. **Security Groups**: Restrict access to necessary ports

### 📝 Environment URLs

After deployment, your backend will be available at:
```
https://flex-living-backend-prod.region.elasticbeanstalk.com
```

Update your frontend's API configuration to use this URL.

### 🔄 Rollback Strategy

```bash
# List application versions
eb appversion

# Deploy previous version
eb deploy --version-label "previous-version"

# Quick rollback to last known good deployment
eb abort
```

---

## 🚀 Quick Start Commands

```bash
# 1. Initialize and create environment
cd backend
eb init
eb create flex-living-backend-prod

# 2. Set environment variables
eb setenv NODE_ENV="production"
eb setenv HOSTAWAY_API_KEY="your-token"
eb setenv GOOGLE_PLACES_API_KEY="your-api-key"

# 3. Deploy
eb deploy

# 4. Monitor
eb health
eb logs --all
```

Your Flex Living Backend is now ready for AWS Elastic Beanstalk deployment! 🎉