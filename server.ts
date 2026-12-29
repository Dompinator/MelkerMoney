import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();
const UPLOADS_DIR = path.resolve(ROOT_DIR, 'uploads');
const CONFIG_PATH = path.resolve(ROOT_DIR, 'firebase-applet-config.json');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

let firebaseApiKey = '';
try {
  const rawConfig = fs.readFileSync(CONFIG_PATH, 'utf8');
  const parsed = JSON.parse(rawConfig) as { apiKey?: string };
  firebaseApiKey = parsed.apiKey ?? '';
} catch {
  firebaseApiKey = '';
}

interface VerifiedUser {
  localId: string;
  emailVerified?: boolean;
}

async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedUser | null> {
  if (!firebaseApiKey || !idToken) {
    return null;
  }
  try {
    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!response.ok) {
      return null;
    }
    const payload = (await response.json()) as { users?: VerifiedUser[] };
    const user = payload.users?.[0];
    if (!user || !user.localId) {
      return null;
    }
    return user;
  } catch {
    return null;
  }
}

const DATA_URL_RE = /^data:image\/(webp|png|jpeg|jpg);base64,([A-Za-z0-9+/=]+)$/;
const SAFE_FILENAME_RE = /^[a-f0-9-]{36}\.(webp|png|jpg)$/;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/uploads', async (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verifiedUser = await verifyFirebaseIdToken(token);
    if (!verifiedUser) {
      res.status(401).json({ error: 'Authentication required to upload images.' });
      return;
    }

    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = DATA_URL_RE.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Invalid image payload. Supported formats: WebP, PNG, JPEG.' });
      return;
    }

    const rawExt = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.byteLength === 0 || buffer.byteLength > 600 * 1024) {
      res.status(400).json({ error: 'Image exceeds 600 KB limit after compression.' });
      return;
    }

    const fileId = crypto.randomUUID();
    const filename = `${fileId}.${rawExt}`;
    const filePath = path.join(UPLOADS_DIR, filename);
    fs.writeFileSync(filePath, buffer);

    res.status(201).json({ url: `/api/uploads/${filename}` });
  });

  app.get('/api/uploads/:filename', (req, res) => {
    const { filename } = req.params;
    if (!SAFE_FILENAME_RE.test(filename)) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }
    const filePath = path.join(UPLOADS_DIR, filename);
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Image not found.' });
      return;
    }
    const ext = path.extname(filename);
    const mime = ext === '.png' ? 'image/png' : ext === '.jpg' ? 'image/jpeg' : 'image/webp';
    res.setHeader('Content-Type', mime);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(filePath);
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MelkerMoney server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
