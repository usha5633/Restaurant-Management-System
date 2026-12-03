import mongoose from 'mongoose';
import { createApp, connectDatabase, getMongoUri, sanitizeMongoUri } from './app';

const PORT = Number(process.env.PORT) || 3001;

const startServer = async () => {
  const mongoUri = getMongoUri();
  await connectDatabase();

  console.log(`MongoDB Atlas connected successfully (${sanitizeMongoUri(mongoUri)}, DB: ${mongoose.connection.name}).`);
  const app = createApp();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on http://0.0.0.0:${PORT}`);
  });
};

startServer().catch((err) => {
  console.error('Server startup failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
