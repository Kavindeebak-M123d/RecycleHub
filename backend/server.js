import './config/loadEnv.js';
import app from './app.js';
import { connectDB } from './config/db.js';

const port = Number(process.env.PORT) || 5000;
try {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be set to at least 32 characters');
  if (process.env.NODE_ENV === 'production' && !process.env.CLIENT_URL) throw new Error('CLIENT_URL must be set to the deployed frontend origin in production');
  await connectDB();
  app.listen(port, () => console.log(`ReCycleHub API listening on port ${port}`));
} catch (error) {
  console.error(`Startup failed: ${error.message}`);
  process.exit(1);
}
