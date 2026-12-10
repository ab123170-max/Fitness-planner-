import 'dotenv/config';
import crypto from 'crypto';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Persistent directory for cross-device account & snapshot sync
const DATA_DIR = path.resolve(process.env.FITPLANNER_DATA_DIR || path.join(__dirname, '.data'));
const SYNC_DB_FILE = path.join(DATA_DIR, 'fitplanner-sync.json');
const TOKEN_KEY_FILE = path.join(DATA_DIR, 'token.key');

interface SyncAccountRecord {
  id: string;
  email: string;
  displayName: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
  snapshot: Record<string, unknown> | null;
}

interface SyncDatabaseFile {
  accounts: Record<string, SyncAccountRecord>;
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getSyncTokenSecret(): string {
  const fromEnv = process.env.SYNC_TOKEN_SECRET?.trim();
  if (fromEnv && fromEnv.length >= 16) return fromEnv;
  ensureDataDir();
  if (fs.existsSync(TOKEN_KEY_FILE)) {
    const saved = fs.readFileSync(TOKEN_KEY_FILE, 'utf8').trim();
    if (saved.length >= 32) return saved;
  }
  const generated = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(TOKEN_KEY_FILE, generated, { mode: 0o600 });
  return generated;
}

function loadSyncDb(): SyncDatabaseFile {
  ensureDataDir();
  if (!fs.existsSync(SYNC_DB_FILE)) {
    return { accounts: {} };
  }
  try {
    const raw = JSON.parse(fs.readFileSync(SYNC_DB_FILE, 'utf8')) as Partial<SyncDatabaseFile>;
    if (raw && raw.accounts && typeof raw.accounts === 'object') {
      return { accounts: raw.accounts };
    }
  } catch {
    // Fallback to clean state if corrupted
  }
  return { accounts: {} };
}

function saveSyncDb(db: SyncDatabaseFile) {
  ensureDataDir();
  const tmpFile = `${SYNC_DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, SYNC_DB_FILE);
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function issueSyncToken(accountId: string, email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ sub: accountId, email, iat: Date.now() }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSyncTokenSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySyncToken(authHeader?: string): { sub: string; email: string } | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSyncTokenSecret())
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      email?: string;
    };
    if (typeof decoded.sub === 'string' && typeof decoded.email === 'string') {
      return { sub: decoded.sub, email: decoded.email };
    }
  } catch {
    return null;
  }
  return null;
}

function mergeArrayById<T extends { id?: string }>(
  existing: unknown,
  incoming: unknown
): T[] {
  const map = new Map<string, T>();
  const first = Array.isArray(existing) ? existing : [];
  const second = Array.isArray(incoming) ? incoming : [];
  for (const item of first) {
    if (item && typeof item === 'object' && typeof (item as T).id === 'string') {
      map.set((item as T).id!, item as T);
    }
  }
  for (const item of second) {
    if (item && typeof item === 'object' && typeof (item as T).id === 'string') {
      map.set((item as T).id!, item as T);
    }
  }
  return Array.from(map.values());
}

function mergeSnapshots(
  existing: Record<string, unknown> | null,
  incoming: Record<string, unknown>
): Record<string, unknown> {
  if (!existing) return incoming;
  const existingData = (existing.data || {}) as Record<string, unknown>;
  const incomingData = (incoming.data || {}) as Record<string, unknown>;

  const mergedData: Record<string, unknown> = {};
  const allKeys = new Set([...Object.keys(existingData), ...Object.keys(incomingData)]);
  for (const key of allKeys) {
    if (key === 'userProfile' || key === 'appSettings') {
      const incArr = incomingData[key];
      const extArr = existingData[key];
      mergedData[key] =
        Array.isArray(incArr) && incArr.length > 0 ? incArr : Array.isArray(extArr) ? extArr : [];
    } else if (key === 'workoutSchedules') {
      mergedData[key] = mergeArrayById(existingData[key], incomingData[key]);
    } else {
      mergedData[key] = mergeArrayById(existingData[key], incomingData[key]);
    }
  }

  return {
    version: 4,
    appName: 'FitPlanner AI',
    createdAt: new Date().toISOString(),
    data: mergedData,
  };
}

function readServerVersionManifest() {
  const distVersionPath = path.resolve(__dirname, 'dist', 'version.json');
  if (fs.existsSync(distVersionPath)) {
    try {
      return JSON.parse(fs.readFileSync(distVersionPath, 'utf8'));
    } catch {
      // Fallback below
    }
  }
  const pkgPath = path.resolve(__dirname, 'package.json');
  let version = '2.5.0';
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8')) as { version?: string };
      if (pkg.version) version = pkg.version;
    } catch {
      // Ignore
    }
  }
  return {
    appName: 'FitPlanner AI',
    packageId: 'com.fitplanner.ai',
    version,
    buildId: `${version}-dev`,
    builtAt: new Date().toISOString(),
    minNativeVersionCode: 1,
  };
}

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
  app.use(express.json({ limit: '6mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const aiAvailable = Boolean(getGeminiClient());
    res.json({ ok: true, aiAvailable });
  });

  app.get('/api/version', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.json(readServerVersionManifest());
  });

  app.post('/api/sync/register', (req: Request, res: Response) => {
    const { email, password, displayName, initialSnapshot } = req.body ?? {};
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: 'INVALID_EMAIL', message: 'Enter a valid email address.' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        error: 'WEAK_PASSWORD',
        message: 'Password must be at least 6 characters.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const db = loadSyncDb();
    const existing = Object.values(db.accounts).find((a) => a.email === normalizedEmail);
    if (existing) {
      return res.status(409).json({
        error: 'ACCOUNT_EXISTS',
        message: 'An account with this email already exists. Please sign in instead.',
      });
    }

    const accountId = `usr_${crypto.randomUUID()}`;
    const { salt, hash } = hashPassword(password);
    const nowIso = new Date().toISOString();
    const validSnap =
      initialSnapshot &&
      typeof initialSnapshot === 'object' &&
      (initialSnapshot as { appName?: string }).appName === 'FitPlanner AI'
        ? (initialSnapshot as Record<string, unknown>)
        : null;

    const record: SyncAccountRecord = {
      id: accountId,
      email: normalizedEmail,
      displayName:
        typeof displayName === 'string' && displayName.trim()
          ? displayName.trim().slice(0, 60)
          : normalizedEmail.split('@')[0],
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: nowIso,
      updatedAt: nowIso,
      snapshot: validSnap,
    };

    db.accounts[accountId] = record;
    saveSyncDb(db);

    const token = issueSyncToken(accountId, normalizedEmail);
    return res.status(201).json({
      token,
      syncedAt: nowIso,
      account: {
        id: record.id,
        email: record.email,
        displayName: record.displayName,
      },
    });
  });

  app.post('/api/sync/login', (req: Request, res: Response) => {
    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'INVALID_INPUT', message: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const db = loadSyncDb();
    const account = Object.values(db.accounts).find((a) => a.email === normalizedEmail);
    if (!account || !verifyPassword(password, account.passwordSalt, account.passwordHash)) {
      return res.status(401).json({
        error: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
      });
    }

    const token = issueSyncToken(account.id, account.email);
    return res.json({
      token,
      account: {
        id: account.id,
        email: account.email,
        displayName: account.displayName,
      },
      snapshot: account.snapshot,
    });
  });

  app.get('/api/sync/me', (req: Request, res: Response) => {
    const auth = verifySyncToken(req.headers.authorization);
    if (!auth) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Authentication required.' });
    }
    const db = loadSyncDb();
    const account = db.accounts[auth.sub];
    if (!account) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Sync account not found.' });
    }
    return res.json({
      account: {
        id: account.id,
        email: account.email,
        displayName: account.displayName,
        updatedAt: account.updatedAt,
      },
    });
  });

  app.post('/api/sync/push', (req: Request, res: Response) => {
    const auth = verifySyncToken(req.headers.authorization);
    if (!auth) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Authentication required.' });
    }
    const { snapshot } = req.body ?? {};
    if (
      !snapshot ||
      typeof snapshot !== 'object' ||
      (snapshot as { appName?: string }).appName !== 'FitPlanner AI' ||
      typeof (snapshot as { data?: unknown }).data !== 'object'
    ) {
      return res.status(400).json({ error: 'INVALID_SNAPSHOT', message: 'Valid FitPlanner backup snapshot required.' });
    }

    const db = loadSyncDb();
    const account = db.accounts[auth.sub];
    if (!account) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Sync account not found.' });
    }

    const merged = mergeSnapshots(account.snapshot, snapshot as Record<string, unknown>);
    const syncedAt = new Date().toISOString();
    account.snapshot = merged;
    account.updatedAt = syncedAt;
    db.accounts[account.id] = account;
    saveSyncDb(db);

    return res.json({
      syncedAt,
      snapshot: merged,
    });
  });

  app.get('/api/sync/pull', (req: Request, res: Response) => {
    const auth = verifySyncToken(req.headers.authorization);
    if (!auth) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Authentication required.' });
    }
    const db = loadSyncDb();
    const account = db.accounts[auth.sub];
    if (!account) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Sync account not found.' });
    }
    return res.json({
      updatedAt: account.updatedAt,
      snapshot: account.snapshot,
    });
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
    app.use(
      express.static(distDir, {
        setHeaders(res, filePath) {
          const base = path.basename(filePath);
          if (
            base === 'index.html' ||
            base === 'version.json' ||
            base === 'sw.js' ||
            base === 'registerSW.js' ||
            base === 'manifest.webmanifest'
          ) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          }
        },
      })
    );
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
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
