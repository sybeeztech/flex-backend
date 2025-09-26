#!/bin/bash

# EC2 Deployment Script for Flex Review Dashboard Backend
echo "🚀 Starting deployment to EC2..."

# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 for process management
sudo npm install -g pm2

# Create app directory
sudo mkdir -p /opt/flex-backend
sudo chown -R $USER:$USER /opt/flex-backend

# Clone or copy your project files here
# For now, we'll assume files are uploaded

echo "✅ System setup complete!"
echo "📝 Next steps:"
echo "1. Upload your backend files to /opt/flex-backend"
echo "2. Run: cd /opt/flex-backend && npm install"
echo "3. Run: npm run build"
echo "4. Run: pm2 start dist/app.js --name flex-backend"
echo "5. Run: pm2 startup && pm2 save"