import express, { type Request, type Response, type NextFunction } from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import authRoutes from './routes/auth';
import categoryRoutes from './routes/categories';
import menuRoutes from './routes/menu';
import orderRoutes from './routes/orders';
import dealRoutes from './routes/deals';
import tableRoutes from './routes/tables';
import reservationRoutes from './routes/reservations';
import inventoryRoutes from './routes/inventory';
import staffRoutes from './routes/staff';
import customerRoutes from './routes/customers';
import analyticsRoutes from './routes/analytics';
import settingsRoutes from './routes/settings';
import { attachUser } from './utils/auth';
import { seedDatabase } from './seed';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: '.env.local' });
dotenv.config();

const isProduction = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';

export const getMongoUri = (): string => {
  const raw = (process.env.MONGODB_URI || process.env.ATLAS_MONGO_URI || process.env.MONGO_URI || '').trim();
  const configured = raw.replace(/^['"]|['"]$/g, '').trim();

  if (!configured) {
    throw new Error(
      'Database configuration error: MONGODB_URI must be set in .env.local (or Vercel Environment Variables) to your MongoDB Atlas URI.'
    );
  }

  if (/<[^>]*password[^>]*>|<username>|<cluster>/i.test(configured)) {
    throw new Error(
      'Database configuration error: Replace <PASSWORD> in MONGODB_URI with your actual MongoDB Atlas password (without < > brackets).'
    );
  }

  if (/mongodb(\+srv)?:\/\/([^@]*@)?(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])/i.test(configured)) {
    throw new Error(
      'Invalid database configuration: Local MongoDB (localhost / 127.0.0.1) is disabled. Use your MongoDB Atlas connection string.'
    );
  }

  return configured;
};

export const sanitizeMongoUri = (uri: string): string =>
  uri.replace(/\/\/([^:@]+):([^@]+)@/, '//$1:***@');

declare global {
  // eslint-disable-next-line no-var
  var __mannaMongoPromise: Promise<typeof mongoose> | undefined;
  // eslint-disable-next-line no-var
  var __mannaSeeded: boolean | undefined;
}

export const connectDatabase = async (): Promise<void> => {
  if (mongoose.connection.readyState === 1) {
    return;
  }
  const uri = getMongoUri();
  if (!global.__mannaMongoPromise) {
    global.__mannaMongoPromise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 10000,
      })
      .catch((err) => {
        global.__mannaMongoPromise = undefined;
        throw err;
      });
  }
  await global.__mannaMongoPromise;
  if (!global.__mannaSeeded) {
    await seedDatabase();
    global.__mannaSeeded = true;
  }
};

export const createApp = () => {
  const app = express();

  const devOrigins = [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ];

  const configuredOrigins = [
    ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
    ...(process.env.CORS_ORIGINS
      ? process.env.CORS_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean)
      : []),
  ];

  const allowedOrigins = isProduction ? configuredOrigins : [...devOrigins, ...configuredOrigins];

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        if (/^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)) return callback(null, true);
        if (!isProduction && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`CORS blocked origin: ${origin}`));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '50mb' }));
  app.use(attachUser);

  // Ensure MongoDB Atlas is connected for every API request
  app.use('/api', async (req: Request, res: Response, next: NextFunction) => {
    try {
      await connectDatabase();
      next();
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : 'Database connection failed';
      const isAuthErr = /bad auth|authentication failed/i.test(rawMessage);
      const message = isAuthErr
        ? `${rawMessage}. Verify the Atlas username/password in Vercel MONGODB_URI (remove any < > brackets or quotes around the password) and redeploy.`
        : rawMessage;
      console.error(`API DB connection failure on ${req.method} ${req.originalUrl}:`, rawMessage);
      res.status(503).json({
        message,
        code: 'DB_CONNECTION_ERROR',
      });
    }
  });

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      dbConnected: mongoose.connection.readyState === 1,
      dbName: mongoose.connection.name || null,
      environment: isProduction ? 'production' : 'development',
      timestamp: Date.now(),
    });
  });

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/menu', menuRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/deals', dealRoutes);
  app.use('/api/tables', tableRoutes);
  app.use('/api/reservations', reservationRoutes);
  app.use('/api/inventory', inventoryRoutes);
  app.use('/api/staff', staffRoutes);
  app.use('/api/customers', customerRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/settings', settingsRoutes);

  app.get('/', (_req, res) => {
    res.send('The Manna Restaurant API is running.');
  });

  // Global error handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled server error:', err.message);
    res.status(500).json({ message: err.message || 'Internal server error' });
  });

  return app;
};
