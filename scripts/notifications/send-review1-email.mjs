import { readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';
import { sendReview } from '../../src/notifications/review1-email.mjs';

async function main() {
  const { values } = parseArgs({
    options: {
      manifest: { type: 'string' },
      'dry-run': { type: 'boolean', default: false },
    },
    allowPositionals: false,
  });
  if (!values.manifest) {
    throw new Error('Usage: npm run notify:review1 -- --manifest <path.json> [--dry-run]');
  }
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
  config({ path: path.join(root, '.env'), quiet: true });
  const manifest = JSON.parse(await readFile(path.resolve(values.manifest), 'utf8'));
  const result = await sendReview(manifest, process.env, { dryRun: values['dry-run'] });
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
