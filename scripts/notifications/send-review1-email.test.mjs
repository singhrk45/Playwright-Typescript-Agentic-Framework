import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, readdir, rm, utimes, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import test from 'node:test';
import { fileURLToPath, URL } from 'node:url';
import { unzipSync, zipSync } from 'fflate';
import { prepareEmail, recipients, sendReview, validateRun } from '../../src/notifications/review1-email.mjs';

const env = {
  GRAPH_TENANT_ID: '11111111-1111-1111-1111-111111111111',
  GRAPH_CLIENT_ID: '22222222-2222-2222-2222-222222222222',
  GRAPH_CLIENT_SECRET: 'test-secret-not-a-real-credential',
  GRAPH_SENDER: 'sender@example.com',
  REVIEW1_EMAIL_TO: 'reviewer@example.com',
  REVIEW1_EMAIL_CC: 'reviewer@example.com',
};

function passingRun() {
  return {
    stats: {
      expected: 2,
      unexpected: 0,
      flaky: 0,
      skipped: 0,
      startTime: new Date(Date.now() - 10_000).toISOString(),
      duration: 1000,
    },
    errors: [],
  };
}

async function fixture(t) {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'review1-test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const reportDir = path.join(directory, 'report');
  await mkdir(path.join(reportDir, 'data'), { recursive: true });
  await writeFile(path.join(reportDir, 'index.html'), '<html>Passing run</html>');
  await writeFile(path.join(reportDir, 'data', 'result.txt'), 'report supporting data');
  const workbook = path.join(directory, 'DEMO-101.xlsx');
  await writeFile(workbook, zipSync({ '[Content_Types].xml': Buffer.from('<Types/>') }));
  const runResults = path.join(directory, 'run-results.json');
  await writeFile(runResults, JSON.stringify(passingRun()));
  return {
    manifest: {
      feature: 'Demo API',
      jiraKey: 'DEMO-101',
      jiraAttachmentUrl: 'https://example.atlassian.net/secure/attachment/123/DEMO-101.xlsx',
      workbook,
      reportDir,
      runResults,
      allStagesSucceeded: true,
      executionAuthorized: true,
      jiraUploadVerified: true,
    },
    stateDir: path.join(directory, 'receipts'),
  };
}

test('requires a passing nonempty run without failures, flaky cases, skips or global errors', () => {
  assert.equal(validateRun(passingRun()).expected, 2);
  for (const [field, value] of [
    ['expected', 0],
    ['unexpected', 1],
    ['flaky', 1],
    ['skipped', 1],
    ['duration', -1],
    ['startTime', 'invalid'],
  ]) {
    const report = passingRun();
    report.stats[field] = value;
    assert.throws(() => validateRun(report), /completed Playwright JSON/u);
  }
  assert.throws(() => validateRun({ ...passingRun(), errors: [{}] }), /completed Playwright JSON/u);
});

test('validates recipients and rejects malformed addresses or header injection', () => {
  assert.equal(recipients('one@example.com;two@example.com', 'To').length, 2);
  assert.throws(() => recipients('xv.ritesh.singh.singtel.com', 'To'), /invalid email/u);
  assert.throws(() => recipients('one@example.com\r\nBcc: other@example.com', 'To'), /single-line/u);
});

test('builds exact subject, workbook attachment and deterministic complete report ZIP', async (t) => {
  const { manifest } = await fixture(t);
  const first = await prepareEmail(manifest, env);
  const second = await prepareEmail(manifest, env);
  assert.equal(first.payload, second.payload);
  const { message, saveToSentItems } = JSON.parse(first.payload);
  assert.equal(message.subject, 'Review 1 - Test cases generated for Demo API and automated');
  assert.equal(saveToSentItems, true);
  assert.deepEqual(message.toRecipients, message.ccRecipients);
  assert.equal(message.attachments.length, 2);
  assert.equal(message.attachments[0].name, 'DEMO-101.xlsx');
  assert.deepEqual(
    Buffer.from(message.attachments[0].contentBytes, 'base64'),
    await readFile(manifest.workbook),
  );
  const files = unzipSync(Buffer.from(message.attachments[1].contentBytes, 'base64'));
  assert.deepEqual(Object.keys(files).sort(), ['data/result.txt', 'index.html']);
});

test('blocks unverified gates, stale artifacts, stale runs and invalid workbooks', async (t) => {
  const { manifest } = await fixture(t);
  for (const gate of ['allStagesSucceeded', 'executionAuthorized', 'jiraUploadVerified']) {
    await assert.rejects(prepareEmail({ ...manifest, [gate]: false }, env), /Notification blocked/u);
  }
  const stale = new Date(Date.now() - 48 * 60 * 60 * 1000);
  await utimes(path.join(manifest.reportDir, 'index.html'), stale, stale);
  await assert.rejects(prepareEmail(manifest, env), /stale artifacts/u);
  const now = new Date();
  await utimes(path.join(manifest.reportDir, 'index.html'), now, now);
  const oldRun = passingRun();
  oldRun.stats.startTime = stale.toISOString();
  await writeFile(manifest.runResults, JSON.stringify(oldRun));
  await assert.rejects(prepareEmail(manifest, env), /last 24 hours/u);
  await writeFile(manifest.runResults, JSON.stringify(passingRun()));
  await writeFile(manifest.workbook, 'not an Excel workbook');
  await assert.rejects(prepareEmail(manifest, env), /XLSX ZIP container/u);
});

test('dry run validates without credentials, network calls or persistent send state', async (t) => {
  const { manifest, stateDir } = await fixture(t);
  const result = await sendReview(
    manifest,
    { REVIEW1_EMAIL_TO: env.REVIEW1_EMAIL_TO },
    {
      dryRun: true,
      stateDir,
      fetchImpl: () => assert.fail('Dry run must not access the network'),
    },
  );
  assert.equal(result.status, 'validated-not-sent');
  await assert.rejects(readdir(stateDir), { code: 'ENOENT' });
});

test('framework CLI validates a manifest independently of the agent with either dry-run flag order', async (t) => {
  const { manifest, stateDir } = await fixture(t);
  const manifestPath = path.join(path.dirname(stateDir), 'manifest.json');
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const relativeManifest = {
    ...manifest,
    workbook: path.relative(root, manifest.workbook),
    reportDir: path.relative(root, manifest.reportDir),
    runResults: path.relative(root, manifest.runResults),
  };
  await writeFile(manifestPath, JSON.stringify(relativeManifest));
  const cli = fileURLToPath(new URL('./send-review1-email.mjs', import.meta.url));
  const commands = [
    ['--manifest', manifestPath, '--dry-run'],
    ['--dry-run', '--manifest', manifestPath],
  ];
  for (const args of commands) {
    const result = spawnSync(process.execPath, [cli, ...args], {
      cwd: path.dirname(stateDir),
      env: { ...process.env, ...env },
      encoding: 'utf8',
      timeout: 10_000,
    });
    assert.equal(result.error, undefined);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout).status, 'validated-not-sent');
  }
  await writeFile(manifestPath, JSON.stringify({ ...manifest, allStagesSucceeded: false }));
  const blocked = spawnSync(process.execPath, [cli, '--dry-run', '--manifest', manifestPath], {
    env: { ...process.env, ...env },
    encoding: 'utf8',
    timeout: 10_000,
  });
  assert.equal(blocked.status, 1);
  assert.match(blocked.stderr, /Notification blocked/u);
});

test('sends via client credentials, records Graph acceptance and prevents duplicate retries', async (t) => {
  const { manifest, stateDir } = await fixture(t);
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    return calls.length === 1
      ? { ok: true, json: async () => ({ access_token: 'mock-access-token' }) }
      : { status: 202 };
  };
  const result = await sendReview(manifest, env, { stateDir, fetchImpl });
  assert.equal(result.status, 'accepted-not-delivery-confirmed');
  assert.equal(calls.length, 2);
  assert.match(calls[0].url, /^https:\/\/login\.microsoftonline\.com\//u);
  assert.equal(calls[0].options.body.get('grant_type'), 'client_credentials');
  assert.match(calls[1].url, /^https:\/\/graph\.microsoft\.com\/v1\.0\/users\//u);
  assert.equal(calls[1].options.headers.Authorization, 'Bearer mock-access-token');
  assert.equal(calls[1].options.redirect, 'error');
  const receipt = JSON.parse(await readFile(result.receiptPath, 'utf8'));
  assert.equal(receipt.status, 'accepted');
  assert.equal(JSON.stringify(receipt).includes(env.GRAPH_CLIENT_SECRET), false);
  assert.ok((await readFile(result.zipPath)).length > 0);
  await assert.rejects(sendReview(manifest, env, { stateDir, fetchImpl }), { code: 'EEXIST' });
  assert.equal(calls.length, 2);
});

test('ambiguous send errors retain a durable receipt and never expose transport secrets', async (t) => {
  const { manifest, stateDir } = await fixture(t);
  let calls = 0;
  const fetchImpl = async () => {
    calls += 1;
    if (calls === 1) return { ok: true, json: async () => ({ access_token: 'mock' }) };
    throw new Error(`Network details including ${env.GRAPH_CLIENT_SECRET}`);
  };
  await assert.rejects(sendReview(manifest, env, { stateDir, fetchImpl }), (error) => {
    assert.match(error.message, /No automatic retry/u);
    assert.equal(error.message.includes(env.GRAPH_CLIENT_SECRET), false);
    return true;
  });
  const receiptName = (await readdir(stateDir)).find((name) => name.endsWith('.json'));
  const receipt = JSON.parse(await readFile(path.join(stateDir, receiptName), 'utf8'));
  assert.equal(receipt.status, 'unknown-verify-sent-items');
  await assert.rejects(sendReview(manifest, env, { stateDir, fetchImpl }), { code: 'EEXIST' });
  assert.equal(calls, 2);
});

test('authentication failures do not send mail and explicit Graph rejections fail closed', async (t) => {
  for (const authFailure of [true, false]) {
    const { manifest, stateDir } = await fixture(t);
    let calls = 0;
    const fetchImpl = async () => {
      calls += 1;
      if (calls === 1) {
        return authFailure
          ? { ok: false, status: 401 }
          : { ok: true, json: async () => ({ access_token: 'mock' }) };
      }
      return { status: 403 };
    };
    await assert.rejects(sendReview(manifest, env, { stateDir, fetchImpl }), /HTTP (401|403)/u);
    assert.equal(calls, authFailure ? 1 : 2);
  }
});

test('rejects individually oversized attachments and base64-expanded request overflow', async (t) => {
  const { manifest } = await fixture(t);
  await writeFile(path.join(manifest.reportDir, 'data', 'large.bin'), randomBytes(3 * 1024 * 1024));
  await assert.rejects(prepareEmail(manifest, env), /zipped report must be smaller/u);
  await writeFile(path.join(manifest.reportDir, 'data', 'large.bin'), randomBytes(1700 * 1024));
  const workbook = Buffer.concat([Buffer.from('PK'), randomBytes(1700 * 1024)]);
  await writeFile(manifest.workbook, workbook);
  await assert.rejects(prepareEmail(manifest, env), /4 MiB request limit/u);
  await writeFile(manifest.workbook, Buffer.alloc(3 * 1024 * 1024));
  await assert.rejects(prepareEmail(manifest, env), /workbook must be non-empty and smaller/u);
});
