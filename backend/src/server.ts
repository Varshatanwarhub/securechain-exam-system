import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import http from 'http';
import { connectDatabase } from './config/database';
import { blockchain } from './services/blockchainService';
import { proctoringService } from './services/proctoringService';

// Load environment variables
dotenv.config();

// Initialize Express app
const app: Application = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

// Initialize Socket.IO for proctoring
proctoringService.initialize(server);

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import Routes
import authRoutes from './routes/auth.routes';
import examRoutes from './routes/exam.routes';
import resultRoutes from './routes/result.routes';
import certificateRoutes from './routes/certificate.routes';
import blockchainRoutes from './routes/blockchain.routes';

// Use Routes
app.use('/api/auth', authRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/results', resultRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/blockchain', blockchainRoutes);

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'SecureChain Backend is running',
    blockchain: {
      isValid: blockchain.isChainValid(),
      blockCount: blockchain.getChain().length
    }
  });
});

// 404 Handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Start server
const startServer = async () => {
  try {
    console.log('⚠️ Database skipped - Running in test mode');
    
    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🔗 Backend URL: http://localhost:${PORT}`);
      console.log(`⛓️  Blockchain initialized with ${blockchain.getChain().length} blocks`);
      console.log(`📹 Proctoring service active`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();