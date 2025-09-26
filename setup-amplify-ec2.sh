#!/bin/bash

# Complete EC2 Setup for Amplify + EC2 Architecture
echo "🚀 Setting up EC2 backend for Amplify frontend..."

# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18.x LTS
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install additional tools
sudo apt-get install -y nginx certbot python3-certbot-nginx git unzip

# Install PM2 globally
sudo npm install -g pm2

# Create application directories
sudo mkdir -p /opt/flex-backend
sudo mkdir -p /opt/flex-backend/logs
sudo chown -R $USER:$USER /opt/flex-backend

# Create logs directory
mkdir -p /opt/flex-backend/logs

echo "✅ System setup complete!"
echo ""
echo "📝 Next steps:"
echo "1. Upload your backend files to /opt/flex-backend"
echo "2. cd /opt/flex-backend"
echo "3. npm install"
echo "4. npm run build"
echo "5. pm2 start ecosystem.config.json"
echo "6. pm2 startup"
echo "7. pm2 save"
echo ""
echo "🔧 For production with domain:"
echo "8. Configure nginx: sudo cp nginx.conf /etc/nginx/sites-available/flex-backend"
echo "9. Enable site: sudo ln -s /etc/nginx/sites-available/flex-backend /etc/nginx/sites-enabled/"
echo "10. Test nginx: sudo nginx -t"
echo "11. Restart nginx: sudo systemctl restart nginx"
echo "12. Get SSL: sudo certbot --nginx -d yourdomain.com"
echo ""
echo "📊 Monitoring commands:"
echo "pm2 status"
echo "pm2 logs flex-backend"
echo "pm2 restart flex-backend"