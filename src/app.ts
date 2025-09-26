import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
// import 'dotenv/config'
import router from './routes';
import { errorHandler } from './middleware/errorHandler';
import { Console } from 'node:console';
// import * as dotenv from "dotenv";
// dotenv.config({ path: __dirname+'/.env' });

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3001;

// Security middleware
app.use(helmet());
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// CORS configuration for Amplify + EC2 setup
app.use(cors({
  origin: [
    // Development
    'http://localhost:8080',
    'http://localhost:8081',
    'http://localhost:4173',
    'http://localhost:4174',
    'http://127.0.0.1:8080',
    'http://127.0.0.1:8081',
    'http://192.168.0.58:8080',
    'http://192.168.0.58:8081',
    
    // Production - Amplify domains
    /^https:\/\/.*\.amplifyapp\.com$/,
    /^https:\/\/.*\.amplify\.aws$/,
    
    // Vercel domains (for testing)
    /^https:\/\/.*\.vercel\.app$/,
    
    // EC2 domains and IPs
    /^https?:\/\/.*\.amazonaws\.com$/,
    /^https?:\/\/ec2-.*\.compute.*\.amazonaws\.com$/,
    /^https?:\/\/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}:3001$/,
    
    // Custom domains (add your domain here if you have one)
    ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : [])
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', router);

// Health check endpoint for AWS Elastic Beanstalk
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    apis: {
      hostaway: !!process.env.HOSTAWAY_API_KEY,
      googlePlaces: !!process.env.GOOGLE_PLACES_API_KEY
    }
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Flex Living Reviews Dashboard API',
    version: '1.0.0',
    status: 'running',
    endpoints: [
      'GET /health - Health check',
      'GET /api/reviews - Get all reviews',  
      'GET /api/properties - Get all properties',
      'PATCH /api/reviews/:id/approval - Update review approval'
    ]
  });
});

// Error handling
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found',
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
  console.log(`External API available at http://0.0.0.0:${PORT}/api`);
});

export default app;