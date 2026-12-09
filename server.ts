import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateCopilotExplanation } from './server/geminiCopilot.ts';
import type { CopilotRequestPayload } from './server/geminiCopilot.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    ),
  });
});

app.post('/api/copilot/explain', async (req, res) => {
  try {
    const body = (req.body ?? {}) as CopilotRequestPayload;
    const result = await generateCopilotExplanation(body);
    res.json(result);
  } catch (err) {
    const errorObj = err as Error & { code?: string; status?: number };
    const code = errorObj.code;

    if (code === 'BAD_REQUEST' || code === 'SENSITIVE_INPUT_BLOCKED') {
      res.status(400).json({ error: code, message: errorObj.message });
      return;
    }

    if (code === 'AI_UNAVAILABLE') {
      res.status(503).json({ error: 'AI_UNAVAILABLE', message: errorObj.message });
      return;
    }

    console.error('[AFTERIMAGE /api/copilot/explain] Error:', errorObj.message);
    res.status(502).json({
      error: 'GEMINI_UPSTREAM_ERROR',
      message: 'Unable to reach AI explanation service right now. Deterministic guidance remains available.',
    });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('/{*splat}', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AFTERIMAGE server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
