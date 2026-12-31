import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleTranslateAndSpeak } from './server/geminiRoute.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);
const distDir = path.resolve(__dirname, 'dist');

app.use(express.json({ limit: '64kb' }));

app.post('/api/gemini/translate-and-speak', (req, res) => {
  void handleTranslateAndSpeak(req, res);
});

app.use(express.static(distDir));

app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`ICDL Academy server listening on port ${PORT}`);
});
