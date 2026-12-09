import type { IncomingMessage, ServerResponse } from 'node:http';
import { generateCopilotExplanation } from '../server/geminiCopilot.ts';
import type { CopilotRequestPayload } from '../server/geminiCopilot.ts';

async function readJsonBody(req: IncomingMessage): Promise<CopilotRequestPayload> {
  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > 100 * 1024) {
      throw Object.assign(new Error('Request body too large.'), { code: 'BAD_REQUEST' });
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? (JSON.parse(raw) as CopilotRequestPayload) : { question: '', language: 'en' };
}

function sendJson(res: ServerResponse, status: number, data: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'METHOD_NOT_ALLOWED', message: 'Use POST.' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const result = await generateCopilotExplanation(body);
    sendJson(res, 200, result);
  } catch (err) {
    const errorObj = err as Error & { code?: string };
    if (errorObj.code === 'BAD_REQUEST' || errorObj.code === 'SENSITIVE_INPUT_BLOCKED') {
      sendJson(res, 400, { error: errorObj.code, message: errorObj.message });
      return;
    }
    if (errorObj.code === 'AI_UNAVAILABLE') {
      sendJson(res, 503, { error: 'AI_UNAVAILABLE', message: errorObj.message });
      return;
    }
    sendJson(res, 502, {
      error: 'GEMINI_UPSTREAM_ERROR',
      message: 'Unable to reach AI explanation service right now. Deterministic guidance remains available.',
    });
  }
}
