import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import app from './app';
import config from './config';
import logger from './config/logger';
// import { initializeSocketHandlers } from './sockets';
// import { scheduleDailyPrompt } from './services/promptScheduler';

const server = http.createServer(app);

// Initialize Socket.IO for real-time messaging
const io = new SocketIOServer(server, {
  cors: config.cors,
});

// Initialize socket handlers
// initializeSocketHandlers(io);

// Make io accessible throughout the app
export { io };

// Start server
const startServer = () => {
  server.listen(config.port, () => {
    logger.info(`Server running on port ${config.port} in ${config.env} mode`);
    logger.info(`Health check available at http://localhost:${config.port}/health`);

    // Schedule daily prompt generation
    // scheduleDailyPrompt();
  });
};

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

startServer();
