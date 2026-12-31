import { GoogleGenAI } from '@google/genai';
import type { IncomingMessage, ServerResponse } from 'node:http';

const TEXT_MODEL = 'gemini-helium';
const TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const ALLOWED_VOICES = new Set(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']);
const MAX_TEXT_LENGTH = 3000;

let sharedTextClient: GoogleGenAI | null = null;
let sharedAudioClient: GoogleGenAI | null = null;
let cachedKey = '';

function getClients() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return null;
  }
  if (!sharedTextClient || !sharedAudioClient || cachedKey !== apiKey) {
    cachedKey = apiKey;
    sharedTextClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    // TTS requires v1beta (@google/genai 3.x defaults to v1).
    sharedAudioClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return { ai: sharedTextClient, audioAi: sharedAudioClient };
}

function sendJson(res: ServerResponse, status: number, payload: Record<string, unknown>) {
  if (res.headersSent) return;
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function readJsonBody(req: IncomingMessage & { body?: unknown }): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body as Record<string, unknown>);
  }
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      total += buf.length;
      if (total > 64 * 1024) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function needsPersianTranslation(text: string): boolean {
  const latinCount = (text.match(/[A-Za-z]/g) || []).length;
  const persianCount = (text.match(/[\u0600-\u06FF]/g) || []).length;
  if (latinCount === 0) return false;
  return latinCount >= persianCount * 0.4;
}

function extractStatusCode(err: unknown): number {
  if (err && typeof err === 'object') {
    const maybe = err as { status?: unknown; code?: unknown };
    if (typeof maybe.status === 'number') return maybe.status;
    if (typeof maybe.code === 'number') return maybe.code;
  }
  const msg = err instanceof Error ? err.message : String(err || '');
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) return 429;
  if (msg.includes('401') || msg.includes('403') || msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) return 403;
  return 502;
}

export async function handleTranslateAndSpeak(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'فقط درخواست POST پشتیبانی می‌شود.' });
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const code = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
    sendJson(res, code, { error: 'درخواست ارسالی نامعتبر است.' });
    return;
  }

  const rawText = typeof body.text === 'string' ? body.text.trim() : '';
  if (!rawText) {
    sendJson(res, 400, { error: 'لطفاً متنی برای ترجمه یا پخش صوتی وارد کنید.' });
    return;
  }
  if (rawText.length > MAX_TEXT_LENGTH) {
    sendJson(res, 400, { error: 'حداکثر طول مجاز متن ۳۰۰۰ کاراکتر است.' });
    return;
  }

  const mode =
    body.mode === 'translate_only' || body.mode === 'speak_only' ? body.mode : 'translate_and_speak';
  const requestedVoice = typeof body.voice === 'string' ? body.voice.trim() : 'Kore';
  const voice = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : 'Kore';

  const clients = getClients();
  if (!clients) {
    sendJson(res, 503, {
      code: 'MISSING_API_KEY',
      error: 'سرویس ترجمه و صدای هوشمند هنوز روی سرور تنظیم نشده است. لطفاً کلید GEMINI_API_KEY را در بخش Settings > Secrets ثبت کنید.',
    });
    return;
  }

  try {
    let translatedText = rawText;

    if (mode !== 'speak_only' && needsPersianTranslation(rawText)) {
      const translateRes = await clients.ai.interactions.create({
        model: TEXT_MODEL,
        system_instruction:
          'شما یک مترجم و مدرس حرفه‌ای ICDL هستید. متن داده‌شده را به فارسی روان، دقیق و آموزشی ترجمه کنید. اگر نام ابزار یا میانبر کلیدی انگلیسی مثل Ctrl+C یا File Explorer وجود دارد، توضیح فارسی واضح بدهید و صرفاً متن ترجمه‌شده فارسی را بدون هیچ پیش‌گفتار یا نشانه مارک‌داون برگردانید.',
        input: rawText,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const out = translateRes.output_text?.trim();
      if (out) {
        translatedText = out;
      }
    }

    if (mode === 'translate_only') {
      sendJson(res, 200, {
        translatedText,
        audioBase64: null,
        mimeType: null,
      });
      return;
    }

    // Keep TTS input clean and reasonably sized for fast natural playback.
    const spokenText = translatedText.slice(0, 1200);
    const ttsRes = await clients.audioAi.interactions.create({
      model: TTS_MODEL,
      input: [
        {
          type: 'text',
          text: spokenText,
          annotations: [
            {
              type: 'speech_metadata',
              style: 'Clear, warm, natural Persian ICDL teacher with steady educational pace',
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'fa-IR',
            voice,
          },
        ],
      },
      store: false,
    });

    const audioData = ttsRes.output_audio?.data;
    const mimeType = ttsRes.output_audio?.mime_type || 'audio/wav';

    if (!audioData) {
      sendJson(res, 502, {
        translatedText,
        error: 'ترجمه انجام شد اما ساخت فایل صوتی با خطا مواجه شد. لطفاً دوباره تلاش کنید.',
      });
      return;
    }

    sendJson(res, 200, {
      translatedText,
      audioBase64: audioData,
      mimeType,
    });
  } catch (err) {
    const status = extractStatusCode(err);
    console.error('[Gemini translate-and-speak]', status, err instanceof Error ? err.message : err);
    if (status === 429) {
      sendJson(res, 429, {
        error: 'سقف استفاده لحظه‌ای سرویس صوتی هوشمند پر شده است. چند لحظه دیگر دوباره تلاش کنید.',
      });
      return;
    }
    if (status === 403) {
      sendJson(res, 403, {
        error: 'کلید GEMINI_API_KEY معتبر نیست یا دسترسی لازم ندارد. آن را در بخش Settings > Secrets بررسی کنید.',
      });
      return;
    }
    sendJson(res, 502, {
      error: 'در ارتباط با سرویس ترجمه و صدای هوشمند خطایی رخ داد. لطفاً اتصال اینترنت را بررسی کرده و دوباره تلاش کنید.',
    });
  }
}
