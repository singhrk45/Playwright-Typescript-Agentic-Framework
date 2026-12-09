import assert from 'node:assert/strict';
import childProcess from 'node:child_process';
import console from 'node:console';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import test from 'node:test';
import { frameworkRoot, runAllure } from '../src/reporting/allure-cli.mjs';
import AllureHtmlReporter from '../src/reporting/allure-html-reporter.mjs';

const require = createRequire(import.meta.url);

test('Java is invoked directly with the platform classpath and unmodified arguments', (t) => {
  const spawn = t.mock.method(childProcess, 'spawnSync', () => ({ status: 0 }));
  const args = ['generate', 'results with spaces', '--clean', '-o', 'report with spaces'];
  runAllure(args);
  const [java, actualArgs, options] = spawn.mock.calls[0].arguments;
  assert.equal(
    java,
    process.env.JAVA_HOME
      ? path.join(process.env.JAVA_HOME, 'bin', process.platform === 'win32' ? 'java.exe' : 'java')
      : 'java',
  );
  assert.deepEqual(actualArgs, [
    '-classpath',
    [
      path.join(frameworkRoot, 'node_modules', 'allure-commandline', 'dist', 'lib', '*'),
      path.join(frameworkRoot, 'node_modules', 'allure-commandline', 'dist', 'lib', 'config'),
    ].join(path.delimiter),
    'io.qameta.allure.CommandLine',
    ...args,
  ]);
  assert.deepEqual(options, { cwd: frameworkRoot, stdio: 'inherit', shell: false });
});

test('Java launch errors, nonzero exits and signals are explicit failures', (t) => {
  const spawn = t.mock.method(childProcess, 'spawnSync');
  spawn.mock.mockImplementation(() => ({ error: new Error('Java not found') }));
  assert.throws(() => runAllure(['generate']), /Check JAVA_HOME or Java on PATH: Java not found/);
  spawn.mock.mockImplementation(() => ({ status: 2 }));
  assert.throws(() => runAllure(['generate']), /exit code 2/);
  spawn.mock.mockImplementation(() => ({ status: null, signal: 'SIGTERM' }));
  assert.throws(() => runAllure(['generate']), /signal SIGTERM/);
});

test('reporter generates HTML for passed and failed runs without overriding test status', (t) => {
  const spawn = t.mock.method(childProcess, 'spawnSync', () => ({ status: 0 }));
  for (const status of ['passed', 'failed', 'timedout', 'interrupted']) {
    const reporter = new AllureHtmlReporter({ resultsDir: 'input', reportDir: 'output' });
    reporter.onBegin({}, { allTests: () => [{}] });
    assert.equal(reporter.onEnd({ status }), undefined);
  }
  assert.equal(spawn.mock.callCount(), 4);
  assert.deepEqual(spawn.mock.calls[0].arguments[1].slice(3), [
    'generate',
    'input',
    '--clean',
    '-o',
    'output',
  ]);
});

test('reporter logs generation failures and never changes failed tests to passing', (t) => {
  t.mock.method(childProcess, 'spawnSync', () => ({ status: 1 }));
  const errors = t.mock.method(console, 'error', () => {});
  const reporter = new AllureHtmlReporter();
  reporter.onBegin({}, { allTests: () => [{}] });
  for (const status of ['passed', 'failed', 'timedout', 'interrupted']) {
    assert.deepEqual(reporter.onEnd({ status }), {
      status: status === 'passed' ? 'failed' : status,
    });
  }
  assert.equal(errors.mock.callCount(), 4);
});

test('discovery and empty suites do not invoke Java', (t) => {
  const spawn = t.mock.method(childProcess, 'spawnSync', () => ({ status: 0 }));
  const reporter = new AllureHtmlReporter();
  reporter.onEnd({ status: 'passed' });
  reporter.onBegin({}, { allTests: () => [] });
  reporter.onEnd({ status: 'failed' });
  reporter.onExit();
  assert.equal(spawn.mock.callCount(), 0);
});

test('reporter serves successfully generated reports only when enabled', (t) => {
  const spawn = t.mock.method(childProcess, 'spawnSync', () => ({ status: 0 }));
  const log = t.mock.method(console, 'log', () => {});
  const reporter = new AllureHtmlReporter({ reportDir: 'output', serve: true });
  reporter.onBegin({}, { allTests: () => [{}] });
  reporter.onEnd({ status: 'failed' });
  reporter.onExit();
  assert.match(log.mock.calls[0].arguments[0], /npm run allure:open/);
  assert.deepEqual(spawn.mock.calls[1].arguments[1].slice(3), ['open', 'output', '--host', '127.0.0.1']);
  const nonInteractive = new AllureHtmlReporter({ serve: false });
  nonInteractive.onBegin({}, { allTests: () => [{}] });
  nonInteractive.onEnd({ status: 'passed' });
  nonInteractive.onExit();
  assert.equal(spawn.mock.callCount(), 3);
});

test('reporter does not serve a report when generation fails', (t) => {
  const spawn = t.mock.method(childProcess, 'spawnSync', () => ({ status: 1 }));
  t.mock.method(console, 'error', () => {});
  const reporter = new AllureHtmlReporter({ serve: true });
  reporter.onBegin({}, { allTests: () => [{}] });
  reporter.onEnd({ status: 'passed' });
  reporter.onExit();
  assert.equal(spawn.mock.callCount(), 1);
});

test('real Playwright runs generate current Allure HTML with Java in isolated directories', async (t) => {
  const cli = path.join(path.dirname(require.resolve('@playwright/test/package.json')), 'cli.js');
  const reporterPath = path.join(frameworkRoot, 'src', 'reporting', 'allure-html-reporter.mjs');
  for (const shouldFail of [false, true]) {
    await t.test(shouldFail ? 'failed run retains exit 1' : 'passing run retains exit 0', async (t) => {
      const directory = await mkdtemp(path.join(os.tmpdir(), 'allure-framework-test-'));
      t.after(() => rm(directory, { recursive: true, force: true }));
      const resultsDir = path.join(directory, 'results with spaces');
      const reportDir = path.join(directory, 'report with spaces');
      const configFile = path.join(directory, 'playwright.config.cjs');
      await writeFile(
        configFile,
        `module.exports = ${JSON.stringify({
          testDir: directory,
          outputDir: path.join(directory, 'test-output'),
          workers: 1,
          reporter: [
            ['list'],
            [require.resolve('allure-playwright'), { resultsDir }],
            [reporterPath, { resultsDir, reportDir }],
          ],
        })};`,
      );
      await writeFile(
        path.join(directory, 'synthetic.spec.cjs'),
        `
        const { test, expect } = require(${JSON.stringify(require.resolve('@playwright/test'))});
        test('synthetic offline test', () => expect(1).toBe(${shouldFail ? 2 : 1}));
      `,
      );
      const run = childProcess.spawnSync(process.execPath, [cli, 'test', '--config', configFile], {
        cwd: frameworkRoot,
        encoding: 'utf8',
        timeout: 120_000,
        env: { ...process.env, CI: '1', FORCE_COLOR: '0' },
      });
      assert.ifError(run.error);
      const output = `${run.stdout}\n${run.stderr}`;
      assert.equal(run.status, shouldFail ? 1 : 0, output);
      assert.match(output, /Report successfully generated/);
      assert.ok((await readFile(path.join(reportDir, 'index.html'), 'utf8')).includes('<html'));
      const summary = JSON.parse(await readFile(path.join(reportDir, 'widgets', 'summary.json'), 'utf8'));
      assert.equal(summary.statistic.total, 1);
      assert.equal(summary.statistic[shouldFail ? 'failed' : 'passed'], 1);
      assert.equal((await readdir(resultsDir)).filter((file) => file.endsWith('-result.json')).length, 1);

      const before = await readFile(path.join(reportDir, 'widgets', 'summary.json'), 'utf8');
      const discovery = childProcess.spawnSync(
        process.execPath,
        [cli, 'test', '--config', configFile, '--list'],
        { cwd: frameworkRoot, encoding: 'utf8', timeout: 30_000 },
      );
      assert.ifError(discovery.error);
      assert.equal(discovery.status, 0, discovery.stderr);
      assert.equal(await readFile(path.join(reportDir, 'widgets', 'summary.json'), 'utf8'), before);

      if (!shouldFail) {
        const missingJava = childProcess.spawnSync(process.execPath, [cli, 'test', '--config', configFile], {
          cwd: frameworkRoot,
          encoding: 'utf8',
          timeout: 30_000,
          env: { ...process.env, JAVA_HOME: path.join(directory, 'missing-java'), CI: '1' },
        });
        assert.ifError(missingJava.error);
        assert.equal(missingJava.status, 1, missingJava.stdout);
        assert.match(missingJava.stderr, /\[Allure HTML generation\]/);
        assert.match(missingJava.stderr, /Check JAVA_HOME or Java on PATH/);
      }
    });
  }
});

test('CLI reports invalid usage without invoking Java', () => {
  const run = childProcess.spawnSync(process.execPath, [path.join(frameworkRoot, 'scripts', 'allure.mjs')], {
    encoding: 'utf8',
    timeout: 30_000,
  });
  assert.ifError(run.error);
  assert.equal(run.status, 1);
  assert.match(run.stderr, /Usage:/);
});
