import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SUBJECT_NAMES: Record<string, string> = {
  chem: 'Clinical Chemistry (enzymes, glucose, electrolytes, liver/renal panels, spectrophotometry)',
  hema: 'Hematology (blood cells, anemias, leukemias, coagulation, anticoagulants)',
  cm: 'Clinical Microscopy (urinalysis, casts, crystals, body fluids, semen analysis)',
  micro: 'Microbiology (bacteriology, stains, selective media, biochemical tests, mycology, virology)',
  ibb: 'Immunology & Blood Banking (ABO/Rh typing, crossmatching, antibodies, HDN, transfusion)',
  histo: 'Histopathologic Techniques (fixation, tissue processing, microtomy, routine & special stains)',
  para: 'Parasitology (protozoa, helminths, vectors, Philippine endemic parasites, diagnostic stages)',
  law: 'Laws, QC & Lab Management (RA 5527, RA 7719, Westgard rules, Levey-Jennings, DOH waste codes, biosafety)',
};

const app = express();
app.use(express.json({ limit: '64kb' }));

app.get('/api/offline-html', (_req, res) => {
  const candidates = [
    path.resolve(__dirname, 'Sidj-MedTech-Reviewer.html'),
    path.resolve(__dirname, 'public', 'Sidj-MedTech-Reviewer.html'),
    path.resolve(__dirname, 'dist', 'Sidj-MedTech-Reviewer.html'),
  ];
  const filePath = candidates.find((p) => fs.existsSync(p));
  if (!filePath) {
    res.status(404).json({ error: 'Offline HTML bundle not found on server.' });
    return;
  }
  try {
    const html = fs.readFileSync(filePath, 'utf8');
    res.setHeader('Cache-Control', 'no-store');
    res.json({ html });
  } catch {
    res.status(500).json({ error: 'Failed to read offline HTML bundle.' });
  }
});

app.post('/api/generate-questions', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    res.status(503).json({
      error: 'Fresh AI question generation requires GEMINI_API_KEY to be configured in Settings > Secrets.',
    });
    return;
  }

  const body = req.body as Record<string, unknown> | undefined;
  const subjectId = typeof body?.subjectId === 'string' ? body.subjectId.trim() : 'mock';
  const rawCount = typeof body?.count === 'number' ? Math.floor(body.count) : 8;
  const count = Math.min(20, Math.max(3, Number.isFinite(rawCount) ? rawCount : 8));
  const difficulty = body?.difficulty === 'challenging' ? 'challenging' : 'standard';
  const rawExclude = Array.isArray(body?.excludePrompts) ? body.excludePrompts : [];
  const excludePrompts = rawExclude
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, 200))
    .filter(Boolean)
    .slice(-40);

  if (subjectId !== 'mock' && !Object.prototype.hasOwnProperty.call(SUBJECT_NAMES, subjectId)) {
    res.status(400).json({ error: 'Invalid subject identifier.' });
    return;
  }

  const topicDescription =
    subjectId === 'mock'
      ? `all eight Philippine MedTech board exam subjects evenly: ${Object.values(SUBJECT_NAMES).join('; ')}`
      : SUBJECT_NAMES[subjectId];

  const difficultyInstruction =
    difficulty === 'challenging'
      ? 'Use higher-order clinical correlation, laboratory troubleshooting, and multi-step diagnostic reasoning at challenging PRC board-exam level.'
      : 'Use authentic Philippine Medical Technology PRC board-exam recall and clinical application difficulty.';

  const avoidClause =
    excludePrompts.length > 0
      ? `Do NOT repeat, closely rephrase, or reuse the exact stems of these recent questions: ${excludePrompts.join(' | ')}.`
      : '';

  const prompt = [
    `Write ${count} NEW, factually accurate multiple-choice questions for the Philippine Medical Technology (Medical Laboratory Science) PRC Board Exam.`,
    `Topic scope: ${topicDescription}.`,
    difficultyInstruction,
    'Rules: Exactly 4 distinct options per question, exactly one unambiguous correct answer, never use "all of the above" or "none of the above".',
    'Include a concise 1–2 sentence educational rationale explaining why the answer is correct.',
    avoidClause,
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are a senior Philippine Medical Technology (RMT) board review lecturer and PRC test item writer. Return strictly valid JSON matching the schema.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              q: {
                type: Type.STRING,
                description: 'The question stem.',
              },
              o: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Exactly 4 answer choices.',
              },
              a: {
                type: Type.INTEGER,
                description: '0-based index (0, 1, 2, or 3) of the correct option.',
              },
              e: {
                type: Type.STRING,
                description: 'Concise 1-2 sentence clinical/laboratory rationale.',
              },
              s: {
                type: Type.STRING,
                description: 'The subject name (e.g., Clinical Chemistry, Hematology).',
              },
            },
            required: ['q', 'o', 'a', 'e', 's'],
          },
        },
      },
    });

    const rawText = (response.text ?? '[]').trim();
    const parsed = JSON.parse(rawText) as unknown;

    if (!Array.isArray(parsed)) {
      res.status(502).json({ error: 'Unexpected response format from question generator.' });
      return;
    }

    const sanitized = parsed
      .filter((item): item is { q: string; o: string[]; a: number; e: string; s?: string } => {
        if (!item || typeof item !== 'object') return false;
        const candidate = item as Record<string, unknown>;
        return (
          typeof candidate.q === 'string' &&
          candidate.q.trim().length > 8 &&
          Array.isArray(candidate.o) &&
          candidate.o.length === 4 &&
          candidate.o.every((opt) => typeof opt === 'string' && opt.trim().length > 0) &&
          Number.isInteger(candidate.a) &&
          (candidate.a as number) >= 0 &&
          (candidate.a as number) < 4
        );
      })
      .map((item) => ({
        prompt: item.q.trim(),
        options: item.o.map((opt) => opt.trim()) as [string, string, string, string],
        correctIndex: item.a,
        rationale: typeof item.e === 'string' && item.e.trim() ? item.e.trim() : 'Review standard PRC board reference material for this item.',
        subjectName: typeof item.s === 'string' && item.s.trim() ? item.s.trim() : 'Board Review',
      }));

    if (sanitized.length === 0) {
      res.status(502).json({ error: 'No valid questions were produced. Please try again.' });
      return;
    }

    res.json({ questions: sanitized });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate questions.';
    const status = message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID') ? 403 : 502;
    res.status(status).json({
      error:
        status === 403
          ? 'Gemini API authentication failed. Please check GEMINI_API_KEY in Settings > Secrets.'
          : 'Fresh question generator is temporarily unavailable. You can continue using the offline question bank.',
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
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
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Sidj.org MedTech Reviewer running on http://localhost:${port}`);
  });
}

startServer();
