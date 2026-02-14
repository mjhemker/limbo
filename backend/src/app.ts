import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import config from './config';
import logger from './config/logger';
import { errorHandler, notFound } from './middleware/errorHandler';

// Import routes (will be created)
// import authRoutes from './routes/auth';
// import userRoutes from './routes/user';
// import promptRoutes from './routes/prompt';
// import messageRoutes from './routes/message';
// import groupRoutes from './routes/group';
// import discoveryRoutes from './routes/discovery';

const app: Application = express();

// Security middleware
app.use(helmet());

// CORS
app.use(cors(config.cors));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
if (config.env === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(
    morgan('combined', {
      stream: {
        write: (message: string) => logger.info(message.trim()),
      },
    })
  );
}

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: config.env,
    },
  });
});

// API routes
// app.use('/api/auth', authRoutes);
// app.use('/api/users', userRoutes);
// app.use('/api/prompts', promptRoutes);
// app.use('/api/messages', messageRoutes);
// app.use('/api/groups', groupRoutes);
// app.use('/api/discovery', discoveryRoutes);

// 404 handler
app.use(notFound);

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;
