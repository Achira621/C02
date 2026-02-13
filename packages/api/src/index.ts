import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { PrismaClient } from '@prisma/client';
import { AuthService } from '@co2-marketplace/domain';
import { authRoutes } from './routes/auth';
import { projectRoutes } from './routes/projects';
import { creditRoutes } from './routes/credits';
import { marketplaceRoutes } from './routes/marketplace';
import { poolRoutes } from './routes/pools';
import { subscriptionRoutes } from './routes/subscriptions';
import { adminRoutes } from './routes/admin';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const prisma = new PrismaClient();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize services
const authService = new AuthService(
  {
    findByEmail: async (email: string) => await prisma.user.findUnique({ where: { email } }),
    findById: async (id: string) => await prisma.user.findUnique({ where: { id } }),
    create: async (user: any) => await prisma.user.create({ data: user }),
    update: async (id: string, data: any) => await prisma.user.update({ where: { id }, data }),
    delete: async (id: string) => await prisma.user.delete({ where: { id } })
  },
  process.env.JWT_SECRET || 'fallback-secret'
);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/credits', creditRoutes);
app.use('/api/marketplace', marketplaceRoutes);
app.use('/api/pools', poolRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling
app.use(errorHandler);

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;