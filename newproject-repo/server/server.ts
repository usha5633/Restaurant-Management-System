import express, { type Request, type Response, type NextFunction } from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { spawn, type ChildProcess } from 'child_process';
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
import { attachUser } from './utils/auth';
import { seedDatabase } from './seed';

dotenv.config({ path: '.env.local' });
dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const MONGO_URI =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  'mongodb://127.0.0.1:27017/manna_restaurant';

const sanitizeMongoUri = (uri: string): string =>
  uri.replace(/\/\/([^:@]+):([^@]+)@/, '//***:***@');

const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
  ...(process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean)
    : []),
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json({ limit: '50mb' }));
app.use(attachUser);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    dbConnected: mongoose.connection.readyState === 1,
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

app.get('/', (_req, res) => {
  res.send('The Manna Restaurant API is running.');
});

// Global error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ message: err.message || 'Internal server error' });
});

let localMongod: ChildProcess | null = null;

const findLocalMongod = (): string | null => {
  const candidates = [
    'C:\\Program Files\\MongoDB\\Server\\8.2\\bin\\mongod.exe',
    'C:\\Program Files\\MongoDB\\Server\\8.0\\bin\\mongod.exe',
    'C:\\Program Files\\MongoDB\\Server\\7.0\\bin\\mongod.exe',
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
};

const ensureLocalMongoStarted = async (): Promise<void> => {
  const mongodPath = findLocalMongod();
  if (!mongodPath) return;

  const dbPath = path.resolve(process.cwd(), '.mongodb-data');
  fs.mkdirSync(dbPath, { recursive: true });

  console.log(`Local MongoDB not detected on 27017. Starting mongod with data directory: ${dbPath}`);
  localMongod = spawn(mongodPath, ['--port', '27017', '--dbpath', dbPath, '--bind_ip', '127.0.0.1'], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  await new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, 6000);
    localMongod?.stdout?.on('data', (chunk) => {
      if (chunk.toString().includes('Waiting for connections')) {
        clearTimeout(timer);
        resolve();
      }
    });
    localMongod?.on('error', () => {
      clearTimeout(timer);
      resolve();
    });
  });
};

const shutdown = () => {
  if (localMongod && !localMongod.killed) {
    localMongod.kill();
  }
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

const connectAndStart = async () => {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 3000 });
  } catch (err) {
    const isLocalDefault =
      MONGO_URI.includes('127.0.0.1:27017') || MONGO_URI.includes('localhost:27017');
    if (isLocalDefault) {
      await ensureLocalMongoStarted();
      await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 8000 });
    } else {
      throw err;
    }
  }

  console.log(`MongoDB connected successfully (${sanitizeMongoUri(MONGO_URI)}).`);
  await seedDatabase();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on http://127.0.0.1:${PORT}`);
  });
};

connectAndStart().catch((err) => {
  console.error('MongoDB connection error:', err instanceof Error ? err.message : err);
  process.exit(1);
});
