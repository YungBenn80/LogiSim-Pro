import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    });
  });

  app.post('/api/ai/mentor', async (req, res) => {
    try {
      const { systemPrompt, userPrompt, context } = req.body ?? {};
      if (!userPrompt || typeof userPrompt !== 'string') {
        res.status(400).json({ error: 'A valid userPrompt string is required.' });
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error:
            'Server Gemini API key is not configured in Secrets. Switch to the Built-in Offline Mentor or your Local OpenAI-Compatible server in AI Mentor Settings, or add GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const combinedPrompt = context
        ? `Context:\n${String(context)}\n\nQuestion / Submission:\n${userPrompt}`
        : userPrompt;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: combinedPrompt,
        config: {
          systemInstruction:
            typeof systemPrompt === 'string' && systemPrompt.trim().length > 0
              ? systemPrompt
              : 'You are a pragmatic Supply Chain & Logistics Director (APICS CSCP / CLTD certified, SAP S/4HANA expert) mentoring a zero-experience logistics graduate. Give clear, structured, plain-English explanations with concrete formulas, SAP T-codes, and real day-one job takeaways.',
        },
      });

      res.json({
        text: response.text ?? '',
        provider: 'gemini-server',
        model: 'gemini-4-hydrogen',
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected Gemini API error.';
      res.status(502).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LogiSim Pro server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((error) => {
  console.error('Failed to start LogiSim Pro server:', error);
  process.exit(1);
});
