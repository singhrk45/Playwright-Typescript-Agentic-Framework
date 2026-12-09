import { createHash } from 'node:crypto';
import { Buffer } from 'node:buffer';
import { lstat, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, URL, URLSearchParams } from 'node:url';
import { zipSync } from 'fflate';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const maxAttachmentBytes = 3 * 1024 * 1024;
const maxRequestBytes = 4 * 1024 * 1024;

function requireValue(value, label) {
  if (typeof value !== 'string' || !value.trim() || /[\r\n]/u.test(value)) {
    throw new Error(`${label} must be a non-empty, single-line string.`);
  }
  return value.trim();
}

export function recipients(value, label) {
  const addresses = requireValue(value, label)
    .split(/[;,]/u)
    .map((entry) => entry.trim());
  if (addresses.some((address) => !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/u.test(address))) {
    throw new Error(`${label} contains an invalid email address.`);
  }
  return [...new Set(addresses)].map((address) => ({ emailAddress: { address } }));
}

export function validateRun(report) {
  const stats = report.stats;
  if (
    !stats ||
    !Number.isInteger(stats.expected) ||
    stats.expected < 1 ||
    stats.unexpected !== 0 ||
    stats.flaky !== 0 ||
    stats.skipped !== 0 ||
    !Array.isArray(report.errors) ||
    report.errors.length !== 0 ||
    !Number.isFinite(Date.parse(stats.startTime)) ||
    !Number.isFinite(stats.duration) ||
    stats.duration < 0
  ) {
    throw new Error(
      'Review 1 requires a completed Playwright JSON run with passing tests and no errors, failures, flaky or skipped tests.',
    );
  }
  return stats;
}

async function regularFile(file) {
  const info = await lstat(file);
  if (!info.isFile() || info.isSymbolicLink()) {
    throw new Error('Attachments and run results must be regular files, not symbolic links.');
  }
  return info;
}

async function reportFiles(directory, prefix = '', entries = {}, state = { bytes: 0 }) {
  const info = await lstat(directory);
  if (!info.isDirectory() || info.isSymbolicLink()) {
    throw new Error('The report must be a directory without symbolic links.');
  }
  const children = await readdir(directory, { withFileTypes: true });
  for (const entry of children.sort((left, right) => left.name.localeCompare(right.name))) {
    const absolute = path.join(directory, entry.name);
    const name = `${prefix}${entry.name}`;
    if (entry.isDirectory()) {
      await reportFiles(absolute, `${name}/`, entries, state);
    } else {
      const fileInfo = await regularFile(absolute);
      state.bytes += fileInfo.size;
      if (state.bytes > 32 * 1024 * 1024) {
        throw new Error('Report exceeds the 32 MiB uncompressed safety limit. No email was sent.');
      }
      entries[name] = new Uint8Array(await readFile(absolute));
    }
  }
  return entries;
}

export async function prepareEmail(manifest, env) {
  for (const gate of ['allStagesSucceeded', 'executionAuthorized', 'jiraUploadVerified']) {
    if (manifest[gate] !== true) {
      throw new Error(`Notification blocked: ${gate} must be explicitly verified as true.`);
    }
  }
  const feature = requireValue(manifest.feature, 'Feature/module');
  const jiraKey = requireValue(manifest.jiraKey, 'Jira key');
  const attachmentUrl = new URL(requireValue(manifest.jiraAttachmentUrl, 'Verified Jira attachment URL'));
  if (attachmentUrl.protocol !== 'https:' || attachmentUrl.username || attachmentUrl.password) {
    throw new Error('The verified Jira attachment URL must use HTTPS without embedded credentials.');
  }
  const workbook = path.resolve(root, requireValue(manifest.workbook, 'Workbook path'));
  const reportDir = path.resolve(root, requireValue(manifest.reportDir, 'Report directory'));
  const runResults = path.resolve(root, requireValue(manifest.runResults, 'Run results path'));
  if (path.extname(workbook).toLowerCase() !== '.xlsx') {
    throw new Error('The updated workbook must be an .xlsx file.');
  }
  const workbookInfo = await regularFile(workbook);
  await regularFile(runResults);
  const stats = validateRun(JSON.parse(await readFile(runResults, 'utf8')));
  const start = Date.parse(stats.startTime);
  const end = start + stats.duration;
  if (end > Date.now() + 5000 || Date.now() - end > 24 * 60 * 60 * 1000) {
    throw new Error('The passing run must have completed within the last 24 hours.');
  }
  const index = await regularFile(path.join(reportDir, 'index.html'));
  if (index.mtimeMs < start - 2000 || workbookInfo.mtimeMs < start - 2000) {
    throw new Error(
      'The HTML report and updated workbook must belong to the current run, not stale artifacts.',
    );
  }
  if (workbookInfo.size === 0 || workbookInfo.size >= maxAttachmentBytes) {
    throw new Error('The workbook must be non-empty and smaller than 3 MiB.');
  }
  const workbookBytes = await readFile(workbook);
  if (workbookBytes[0] !== 0x50 || workbookBytes[1] !== 0x4b) {
    throw new Error('The workbook is not an XLSX ZIP container.');
  }
  const zip = Buffer.from(zipSync(await reportFiles(reportDir), { mtime: new Date(1980, 0, 1) }));
  if (zip.length >= maxAttachmentBytes) {
    throw new Error('The zipped report must be smaller than 3 MiB. No email was sent.');
  }
  const subject = `Review 1 - Test cases generated for ${feature} and automated`;
  const message = {
    subject,
    body: {
      contentType: 'Text',
      content: [
        `Test cases for ${feature} (${jiraKey}) have been generated and automated.`,
        `The authorized automation run completed successfully: ${stats.expected} passed; 0 failed, flaky or skipped.`,
        `Run started: ${stats.startTime}`,
        `Updated workbook uploaded and verified: ${attachmentUrl.href}`,
        'Please review the attached updated Excel workbook and zipped Playwright HTML automation run report.',
      ].join('\n\n'),
    },
    toRecipients: recipients(env.REVIEW1_EMAIL_TO, 'REVIEW1_EMAIL_TO'),
    ccRecipients: env.REVIEW1_EMAIL_CC?.trim() ? recipients(env.REVIEW1_EMAIL_CC, 'REVIEW1_EMAIL_CC') : [],
    attachments: [
      {
        '@odata.type': '#microsoft.graph.fileAttachment',
        name: path.basename(workbook),
        contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        contentBytes: workbookBytes.toString('base64'),
      },
      {
        '@odata.type': '#microsoft.graph.fileAttachment',
        name: `${jiraKey.replace(/[^a-zA-Z0-9_-]/gu, '_')}-automation-report.zip`,
        contentType: 'application/zip',
        contentBytes: zip.toString('base64'),
      },
    ],
  };
  const payload = JSON.stringify({ message, saveToSentItems: true });
  if (Buffer.byteLength(payload) >= maxRequestBytes) {
    throw new Error('Email exceeds the Graph 4 MiB request limit after base64 encoding. No email was sent.');
  }
  return { payload, zip };
}

export async function sendReview(
  manifest,
  env,
  { dryRun = false, fetchImpl = globalThis.fetch, stateDir } = {},
) {
  const prepared = await prepareEmail(manifest, env);
  if (dryRun) {
    return { status: 'validated-not-sent' };
  }
  const tenant = requireValue(env.GRAPH_TENANT_ID, 'GRAPH_TENANT_ID');
  const client = requireValue(env.GRAPH_CLIENT_ID, 'GRAPH_CLIENT_ID');
  const secret = requireValue(env.GRAPH_CLIENT_SECRET, 'GRAPH_CLIENT_SECRET');
  const sender = recipients(env.GRAPH_SENDER, 'GRAPH_SENDER');
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
  if (!uuid.test(tenant) || !uuid.test(client) || sender.length !== 1) {
    throw new Error('Graph tenant/client IDs must be UUIDs and GRAPH_SENDER must be one mailbox.');
  }
  const id = createHash('sha256')
    .update(sender[0].emailAddress.address)
    .update(prepared.payload)
    .digest('hex');
  const directory = stateDir ?? path.join(root, '.review1-notifications');
  await mkdir(directory, { recursive: true });
  const receiptPath = path.join(directory, `${id}.json`);
  const zipPath = path.join(directory, `${id}.zip`);
  const receipt = { id, status: 'pending', attemptedAt: new Date().toISOString() };
  // An exclusive durable attempt record prevents blind retries after ambiguous network failures.
  await writeFile(receiptPath, JSON.stringify(receipt, null, 2), { flag: 'wx', mode: 0o600 });
  try {
    await writeFile(zipPath, prepared.zip, { mode: 0o600 });
    const tokenResponse = await fetchImpl(`https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`, {
      method: 'POST',
      redirect: 'error',
      signal: globalThis.AbortSignal.timeout(30_000),
      body: new URLSearchParams({
        client_id: client,
        client_secret: secret,
        scope: 'https://graph.microsoft.com/.default',
        grant_type: 'client_credentials',
      }),
    });
    if (!tokenResponse.ok) {
      throw new Error(
        `Graph authentication failed (HTTP ${tokenResponse.status}). Check local configuration and admin consent.`,
      );
    }
    const token = await tokenResponse.json();
    if (typeof token.access_token !== 'string' || !token.access_token) {
      throw new Error('Graph authentication returned no access token.');
    }
    receipt.status = 'sending';
    await writeFile(receiptPath, JSON.stringify(receipt, null, 2), { mode: 0o600 });
    const response = await fetchImpl(
      `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(sender[0].emailAddress.address)}/sendMail`,
      {
        method: 'POST',
        redirect: 'error',
        signal: globalThis.AbortSignal.timeout(30_000),
        headers: { Authorization: `Bearer ${token.access_token}`, 'Content-Type': 'application/json' },
        body: prepared.payload,
      },
    );
    if (response.status !== 202) {
      throw new Error(
        `Graph sendMail was not accepted (HTTP ${response.status}). Verify Sent Items before any retry.`,
      );
    }
    receipt.status = 'accepted';
    receipt.acceptedAt = new Date().toISOString();
    await writeFile(receiptPath, JSON.stringify(receipt, null, 2), { mode: 0o600 });
    return { status: 'accepted-not-delivery-confirmed', receiptPath, zipPath };
  } catch (error) {
    const ambiguous = receipt.status === 'sending' || receipt.status === 'accepted';
    receipt.status = ambiguous ? 'unknown-verify-sent-items' : 'failed-before-send';
    await writeFile(receiptPath, JSON.stringify(receipt, null, 2), { mode: 0o600 });
    // Transport errors can contain request details; only expose our controlled errors.
    const detail =
      error instanceof Error && error.message.startsWith('Graph ')
        ? error.message
        : 'Notification failed. Check connectivity/configuration and the local attempt receipt.';
    // eslint-disable-next-line preserve-caught-error -- Transport causes may contain tokens or request bodies.
    throw new Error(`${detail} No automatic retry. Receipt: ${receiptPath}`);
  }
}
