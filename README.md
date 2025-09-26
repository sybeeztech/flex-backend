# Flex Review Dashboard - Backend

A Node.js/Express backend API for managing property reviews from multiple sources including Google Reviews and Hostaway.

## 🚀 Features

- **Multi-source Review Aggregation**: Collect reviews from Google, Hostaway, and other platforms
- **RESTful API**: Clean REST endpoints for frontend integration
- **Rate Limiting**: Built-in request rate limiting for API protection
- **CORS Configuration**: Configured for AWS Amplify and other frontend deployments
- **Security Headers**: Helmet.js for security best practices
- **Error Handling**: Centralized error handling middleware

## 🛠️ Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Process Manager**: PM2
- **Security**: Helmet, CORS, Rate Limiting

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/sybeeztech/flex-backend.git
cd flex-backend

# Install dependencies
npm install

# Set up environment variables
cp .env.production .env
# Edit .env with your configuration

# Build the project
npm run build

# Start development server
npm run dev

# Start production server
npm start
```

## 🌐 API Endpoints

### Health Check
- `GET /api/health` - Server health status

### Reviews
- `GET /api/reviews` - Get all reviews with pagination
- `GET /api/reviews?propertyId=123` - Get reviews for specific property
- `GET /api/reviews?source=google` - Get reviews from specific source

### Properties
- `GET /api/properties` - Get all properties
- `GET /api/properties/:id` - Get specific property details

## 🔧 Environment Variables

```env
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://your-app.amplifyapp.com
CORS_ORIGIN=https://your-app.amplifyapp.com
```

## 🚀 Deployment

### AWS EC2 Deployment

1. **Launch EC2 Instance** (Ubuntu 22.04 LTS)
2. **Configure Security Group** (Ports 22, 3001)
3. **Run setup script**:
   ```bash
   chmod +x setup-amplify-ec2.sh
   ./setup-amplify-ec2.sh
   ```
4. **Deploy application**:
   ```bash
   git clone https://github.com/sybeeztech/flex-backend.git /opt/flex-backend
   cd /opt/flex-backend
   npm install
   npm run build
   pm2 start ecosystem.config.json
   pm2 startup
   pm2 save
   ```

### Vercel Deployment

```bash
# Deploy to Vercel
vercel --prod
```

## 📊 Monitoring

```bash
# PM2 process status
pm2 status

# View logs
pm2 logs flex-backend

# Restart application
pm2 restart flex-backend
```

## 🔒 Security Features

- **CORS**: Configured for Amplify, Vercel, and custom domains
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Security Headers**: CSP, HSTS, and other security headers
- **Input Validation**: Request validation middleware

## 🏗️ Architecture

```
Frontend (Amplify) → API Gateway/CloudFront → EC2 Backend → External APIs
```

## 📝 Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm test` - Run tests (if configured)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For support, please contact [your-email] or open an issue in the repository.