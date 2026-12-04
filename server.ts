import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function handleGeminiError(res: Response, error: unknown) {
  const errObj = error as { status?: number; message?: string };
  const message = errObj?.message || 'AI Coach request failed.';
  const status = errObj?.status || 500;

  if (status === 403 || status === 400 || message.includes('API_KEY')) {
    return res.status(status).json({
      error: 'AI_KEY_ERROR',
      message:
        'AI Coach could not authenticate. Verify GEMINI_API_KEY in Settings > Secrets. Core offline training features remain active.',
    });
  }
  if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
    return res.status(429).json({
      error: 'AI_QUOTA_EXCEEDED',
      message:
        'AI Coach quota reached for the moment. Try again shortly or switch to a billing-enabled key.',
    });
  }
  return res.status(500).json({
    error: 'AI_UPSTREAM_ERROR',
    message: 'AI Coach is temporarily unavailable. Your local workout logs and planner still work offline.',
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const aiAvailable = Boolean(getGeminiClient());
    res.json({ ok: true, aiAvailable });
  });

  app.post('/api/coach/chat', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'AI_UNAVAILABLE',
        message:
          'Gemini API key is not configured on the server. Core fitness planning and tracking continue working offline.',
      });
    }

    const { message, history, context } = req.body ?? {};
    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'INVALID_INPUT', message: 'Message is required.' });
    }

    const safeHistory = Array.isArray(history)
      ? history
          .filter(
            (m): m is { role: 'user' | 'assistant'; content: string } =>
              m &&
              (m.role === 'user' || m.role === 'assistant') &&
              typeof m.content === 'string' &&
              m.content.trim().length > 0
          )
          .slice(-10)
      : [];

    const systemInstruction = `You are the FitPlanner AI Coach, a knowledgeable, concise, evidence-based personal fitness, calisthenics, strength, cardio, and mobility coach.

STRICT DATA INTEGRITY RULES:
- Use ONLY the real user profile, measurements, calisthenics progression levels, and workout history provided below.
- NEVER invent, guess, or fabricate user measurements, weights, rep counts, or workout completions that are not present in the context.
- If a metric or workout history is empty or missing, explicitly state that no records are logged yet and offer actionable guidance to start tracking.
- Always remind users that BMI is only a screening measure, not a direct measurement of body fat, when discussing BMI.
- Keep responses practical, clear, structured, and easy to read on a mobile screen.

USER REAL DEVICE CONTEXT (JSON):
${JSON.stringify(context ?? {}, null, 2)}`;

    try {
      const conversationTranscript = safeHistory
        .map((m) => `${m.role === 'user' ? 'User' : 'Coach'}: ${m.content}`)
        .join('\n\n');

      const prompt = conversationTranscript
        ? `${conversationTranscript}\n\nUser: ${message.trim()}\nCoach:`
        : message.trim();

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      const reply = (response.text ?? '').trim();
      if (!reply) {
        return res.status(502).json({
          error: 'EMPTY_RESPONSE',
          message: 'Coach returned an empty response. Please try again.',
        });
      }

      return res.json({ reply });
    } catch (error) {
      return handleGeminiError(res, error);
    }
  });

  app.post('/api/coach/generate-plan', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'AI_UNAVAILABLE',
        message:
          'Gemini API key is not configured on the server. Use built-in offline program templates or configure GEMINI_API_KEY.',
      });
    }

    const { goal, focus, daysPerWeek, minutesPerSession, equipment, experience, context, availableExercises } =
      req.body ?? {};

    const systemInstruction = `You are FitPlanner AI's workout architect. Generate a realistic, safe 7-day Monday-Sunday training schedule tailored to the user's real profile, equipment, time budget, and logged workout history.
Only pick exercise IDs from the provided availableExercises list so every exercise links directly to the user's local library.
Schedule recovery days on non-training days (isRecoveryDay: true, exercises: []).
Do not invent user stats not present in context.`;

    const prompt = `Create a 7-day weekly workout plan (Monday through Sunday).
User Request Parameters:
- Goal: ${String(goal || 'general fitness')}
- Focus: ${String(focus || 'balanced')}
- Training Days Per Week: ${Number(daysPerWeek) || 4}
- Minutes Per Session: ${Number(minutesPerSession) || 35}
- Equipment: ${Array.isArray(equipment) ? equipment.join(', ') : 'bodyweight'}
- Experience: ${String(experience || 'beginner')}

Real User Context:
${JSON.stringify(context ?? {})}

Available Exercises (pick exerciseId strictly from this list):
${JSON.stringify(availableExercises ?? [])}`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              planName: { type: Type.STRING },
              summary: { type: Type.STRING },
              days: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    dayOfWeek: { type: Type.STRING },
                    title: { type: Type.STRING },
                    muscleGroups: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    durationMinutes: { type: Type.INTEGER },
                    difficulty: { type: Type.STRING },
                    isRecoveryDay: { type: Type.BOOLEAN },
                    exercises: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          exerciseId: { type: Type.STRING },
                          sets: { type: Type.INTEGER },
                          reps: { type: Type.STRING },
                          restSeconds: { type: Type.INTEGER },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      return res.json(parsed);
    } catch (error) {
      return handleGeminiError(res, error);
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
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FitPlanner AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
