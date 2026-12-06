import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { generateSummary, buildFallbackSummary } from './watsonx.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from server/.env
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = Number(process.env.PORT) || 3001;

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
  : null;

app.use(
  cors({
    origin: allowedOrigins && allowedOrigins.length > 0 ? allowedOrigins : '*',
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/', (_req, res) => {
  res.json({
    service: 'VeggieCompare watsonx.ai backend',
    status: 'running',
    frontendUrl: 'http://localhost:5173',
    endpoints: {
      health: 'GET /api/health',
      summary: 'POST /api/summary',
    },
  });
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'VeggieCompare watsonx.ai backend',
  });
});

app.post('/api/summary', async (req, res) => {
  const { recommendation, language = 'en' } = req.body || {};

  if (!recommendation || typeof recommendation !== 'object') {
    return res.status(400).json({
      error: 'Missing recommendation object in request body.',
    });
  }

  try {
    const result = await generateSummary(recommendation, language);
    return res.json({
      summary: result.summary,
      source: result.source,
    });
  } catch (err) {
    console.error('[server] Unexpected error in /api/summary:', err);
    return res.json({
      summary: buildFallbackSummary(recommendation, language),
      source: 'fallback',
    });
  }
});

app.listen(PORT, () => {
  console.log(`VeggieCompare backend running on http://localhost:${PORT}`);
});
