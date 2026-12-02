import fs from 'fs';
import path from 'path';
import { spawn, type ChildProcess } from 'child_process';
import { createApp, connectDatabase, getMongoUri, sanitizeMongoUri } from './app';

const PORT = Number(process.env.PORT) || 3001;
const isProduction = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';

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
  if (isProduction) return;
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

const startServer = async () => {
  const mongoUri = getMongoUri();
  try {
    await connectDatabase();
  } catch (err) {
    const isLocalDefault =
      !isProduction && (mongoUri.includes('127.0.0.1:27017') || mongoUri.includes('localhost:27017'));
    if (isLocalDefault) {
      await ensureLocalMongoStarted();
      await connectDatabase();
    } else {
      throw err;
    }
  }

  console.log(`MongoDB connected successfully (${sanitizeMongoUri(mongoUri)}).`);
  const app = createApp();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on http://0.0.0.0:${PORT}`);
  });
};

startServer().catch((err) => {
  console.error('Server startup failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
