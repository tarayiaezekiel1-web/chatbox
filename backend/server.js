import cors from 'cors';
import express from 'express';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import chatRoutes from './routes/chatRoutes.js';
import conversationRoutes from './routes/conversationRoutes.js';

const app = express();

app.use(cors({ origin: env.clientOrigin }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', aiConfigured: Boolean(env.openaiApiKey), model: env.openaiModel });
});
app.use('/api/chat', chatRoutes);
app.use('/api/conversations', conversationRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await connectDB();
  } catch (err) {
    console.error('Could not connect to MongoDB:', err.message);
    console.error('Check that MongoDB is running and MONGODB_URI in backend/.env is correct.');
    process.exit(1);
  }
  if (!env.openaiApiKey) console.warn('Warning: OPENAI_API_KEY is not set. /api/chat will return a configuration error.');
  app.listen(env.port, () => console.log(`API running on http://localhost:${env.port}`));
}

start();
