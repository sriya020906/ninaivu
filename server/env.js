// Loads ../.env for local `npm start` if it exists (Docker passes env vars via compose instead).
// Imported first in index.js so every module sees the variables. A missing .env is fine.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

try {
  process.loadEnvFile(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env'));
} catch {
  /* no .env: run in offline mode */
}
