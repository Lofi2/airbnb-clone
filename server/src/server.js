import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

async function start() {
  try {
    await connectDB();
    console.log(`[db] connected to ${env.mongoUri}`);

    const app = createApp();
    app.listen(env.port, () => {
      console.log(`[api] listening on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('[startup] failed to start server:', err.message);
    process.exit(1);
  }
}

start();
