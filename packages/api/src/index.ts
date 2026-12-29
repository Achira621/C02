import './env';
import './container';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { prisma } from '@co2-marketplace/database';
import { bullQueue } from './container';
import { authRoutes } from './routes/auth';
import { userRoutes } from './routes/users';
import { projectRoutes } from './routes/projects';
import { creditRoutes } from './routes/credits';
import { marketplaceRoutes } from './routes/marketplace';
import { poolRoutes } from './routes/pools';
import { subscriptionRoutes } from './routes/subscriptions';
import { adminRoutes } from './routes/admin';
import { errorHandler } from './middleware/errorHandler';

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/credits', creditRoutes);
app.use('/api/marketplace', marketplaceRoutes);
app.use('/api/pools', poolRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/admin', adminRoutes);

// Health check (verifies PostgreSQL + Redis connectivity)
app.get('/api/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    const redisClient = await bullQueue.client;
    const redisPong = await redisClient.ping();
    res.json({
      status: 'OK',
      database: 'connected',
      redis: redisPong === 'PONG' ? 'connected' : redisPong,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(503).json({
      status: 'ERROR',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Error handling
app.use(errorHandler);

const PORT = process.env.PORT || 3001;

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default app;