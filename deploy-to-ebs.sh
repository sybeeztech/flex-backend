#!/bin/bash
# AWS Elastic Beanstalk Deployment Script for Flex Living Backend

echo "🚀 Preparing Flex Living Backend for AWS Elastic Beanstalk deployment..."

# Step 1: Install AWS EB CLI (if not already installed)
echo "📦 Checking AWS EB CLI installation..."
if ! command -v eb &> /dev/null; then
    echo "Installing AWS EB CLI..."
    pip install awsebcli --upgrade --user
fi

# Step 2: Build the TypeScript application
echo "🔨 Building TypeScript application..."
npm run build

# Step 3: Create application archive (excluding unnecessary files)
echo "📦 Creating deployment package..."
zip -r flex-living-backend-$(date +%Y%m%d-%H%M%S).zip . \
    -x "node_modules/*" \
    -x "src/*" \
    -x "*.ts" \
    -x ".git/*" \
    -x "*.log" \
    -x ".DS_Store" \
    -x "coverage/*" \
    -x "*.test.js"

echo "✅ Deployment package created successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Run: eb init"
echo "2. Run: eb create flex-living-backend-prod"
echo "3. Run: eb deploy"
echo ""
echo "🔗 Don't forget to:"
echo "- Update FRONTEND_URL in environment.config with your Amplify domain"
echo "- Configure your AWS credentials (aws configure)"
echo "- Set up IAM roles for Elastic Beanstalk"