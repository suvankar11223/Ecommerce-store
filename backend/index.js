// packages
import path from "path";
import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import Razorpay from "razorpay";
import { createServer } from 'http';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import i18next from 'i18next';
import Backend from 'i18next-fs-backend';
import i18nextMiddleware from 'i18next-http-middleware';

// Utils
import connectDB from "./config/db.js";
import userRoutes from "./routes/userRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import advancedRoutes from "./routes/advancedRoutes.js";
import loyaltyRoutes from "./routes/loyaltyRoutes.js";
import chatbotRoutes from "./routes/chatbotRoutes.js";
import socialRoutes from "./routes/socialRoutes.js";
import { initSocket } from './utils/socket.js';
import recommendationEngine from './utils/recommendationEngine.js';
import smartSearchEngine from './utils/smartSearch.js';

dotenv.config({ path: path.join(process.cwd(), 'backend', '.env') });
const port = process.env.PORT || 5000;

// Debug: Log environment variables
console.log('Environment variables loaded:');
console.log('PORT:', process.env.PORT);
console.log('RAZORPAY_KEY_ID:', process.env.RAZORPAY_KEY_ID ? 'Set' : 'Not set');
console.log('RAZORPAY_KEY_SECRET:', process.env.RAZORPAY_KEY_SECRET ? 'Set' : 'Not set');
console.log('NODE_ENV:', process.env.NODE_ENV);

connectDB();

const app = express();
const server = createServer(app);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https:"],
      scriptSrc: ["'self'", "https:"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "wss:", "https:"],
    },
  },
}));
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // limit each IP to 1000 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Initialize i18n
i18next
  .use(Backend)
  .use(i18nextMiddleware.LanguageDetector)
  .init({
    lng: 'en',
    fallbackLng: 'en',
    backend: {
      loadPath: path.join(process.cwd(), 'backend', 'locales', '{{lng}}', '{{ns}}.json'),
    },
    detection: {
      order: ['header', 'querystring', 'cookie'],
      caches: ['cookie'],
    },
  });

app.use(i18nextMiddleware.handle(i18next));

// CORS configuration for Razorpay and frontend
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com', 'https://checkout.razorpay.com'] 
    : ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174', 'https://checkout.razorpay.com'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept-Language'],
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl} - ${new Date().toISOString()}`);
  next();
});

// Routes
app.use("/api/users", userRoutes);
app.use("/api/category", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/advanced", advancedRoutes);
app.use("/api/loyalty", loyaltyRoutes);
app.use("/api/chatbot", chatbotRoutes);
app.use("/api/social", socialRoutes);

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Razorpay config endpoint
app.get("/api/config/razorpay", (req, res) => {
  const razorpayKey = process.env.RAZORPAY_KEY_ID;
  
  if (!razorpayKey) {
    console.error('RAZORPAY_KEY_ID not found in environment variables');
    return res.status(500).json({
      error: 'Payment gateway not configured',
      message: 'RAZORPAY_KEY_ID is not set in backend environment variables'
    });
  }
  
  console.log('Razorpay config requested, key ID:', razorpayKey ? 'Set' : 'Not set');
  
  res.json({
    keyId: razorpayKey,
    message: 'Razorpay configuration loaded successfully'
  });
});

// Razorpay order creation endpoint
app.post("/api/razorpay/create-order", async (req, res) => {
  try {
    const { amount, currency = "USD", receipt } = req.body;
    
    if (!amount || !receipt) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'Amount and receipt are required'
      });
    }
    
    // Convert amount to smallest currency unit as required by Razorpay
    // For USD: convert to cents (multiply by 100)
    // For INR: convert to paise (multiply by 100)
    let razorpayAmount;
    if (currency === "USD") {
      razorpayAmount = Math.round(amount * 100); // Convert dollars to cents
      
      // Validate amount limits for USD (in cents)
      if (razorpayAmount < 1 || razorpayAmount > 100000) { // $0.01 to $1,000 in cents
        return res.status(400).json({
          error: 'Invalid amount',
          message: `USD amount $${amount.toFixed(2)} is out of range. Must be between $0.01 and $1,000.00 for test accounts`
        });
      }
    } else if (currency === "INR") {
      razorpayAmount = Math.round(amount * 100); // Convert rupees to paise
      
      // Validate amount limits for INR (in paise)
      if (razorpayAmount < 1 || razorpayAmount > 7500000) { // ₹0.01 to ₹75,000 in paise
        return res.status(400).json({
          error: 'Invalid amount',
          message: `INR amount ₹${amount.toFixed(2)} is out of range. Must be between ₹0.01 and ₹75,000.00 for test accounts`
        });
      }
    }
    
    const options = {
      amount: razorpayAmount, // Amount in smallest currency unit (cents/paise)
      currency: currency,
      receipt: receipt,
      payment_capture: 1
    };
    
    // Log the exact amount being sent to Razorpay
    console.log('=== RAZORPAY ORDER OPTIONS ===');
    console.log('Original amount (dollars/rupees):', amount);
    console.log('Razorpay amount (cents/paise):', razorpayAmount);
    console.log('Options being sent to Razorpay:', options);
    console.log('Amount breakdown:', {
      originalAmount: amount,
      razorpayAmount: options.amount,
      currency: currency,
      expectedDisplay: currency === "USD" ? `$${(options.amount/100).toFixed(2)}` : `₹${(options.amount/100).toFixed(2)}`
    });
    
    const order = await razorpay.orders.create(options);
    
    console.log('Razorpay order created successfully:', order.id);
    console.log('Razorpay order response:', {
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      displayAmount: currency === "USD" ? `$${(order.amount/100).toFixed(2)}` : `₹${(order.amount/100).toFixed(2)}`,
      note: 'Amount should now display correctly in Razorpay checkout'
    });
    
    res.json({
      success: true,
      order: order,
      message: 'Order created successfully',
      debug: {
        receivedAmount: amount,
        sentToRazorpay: options.amount,
        razorpayResponse: {
          id: order.id,
          amount: order.amount,
          currency: order.currency
        }
      }
    });
    
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    
    // Handle Razorpay specific errors
    if (error.statusCode === 400) {
      return res.status(400).json({
        error: 'Invalid request data',
        message: error.error?.description || 'Please check your order details and try again'
      });
    }
    
    res.status(500).json({
      error: 'Failed to create order',
      message: error.message || 'Internal server error'
    });
  }
});

// Static files
const __dirname = path.resolve();
app.use("/uploads", express.static(path.join(__dirname, "backend", "uploads")));
app.use("/images", express.static(path.join(__dirname, "frontend/public/images")));

// Error handling middleware
app.use((err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  // If Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 404;
    message = 'Resource not found';
  }

  // If Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map(error => error.message).join(', ');
  }

  // If Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 400;
    message = 'Duplicate field value entered';
  }

  res.status(statusCode).json({
    message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Initialize Socket.io
const io = initSocket(server);

// Initialize AI/ML features
const initializeFeatures = async () => {
  try {
    console.log('🚀 Initializing advanced features...');
    
    // Initialize recommendation engine
    await recommendationEngine.initialize();
    console.log('✅ Recommendation engine initialized');
    
    // Initialize smart search engine
    await smartSearchEngine.initialize();
    console.log('✅ Smart search engine initialized');
    
    console.log('🎉 All advanced features initialized successfully!');
  } catch (error) {
    console.error('❌ Error initializing features:', error);
  }
};

// Start server
server.listen(port, async () => {
  console.log(`🚀 Server running on port: ${port}`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  
  // Initialize features after server starts
  await initializeFeatures();
});
