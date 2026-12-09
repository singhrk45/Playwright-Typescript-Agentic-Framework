import console from 'node:console';
import path from 'node:path';
import process from 'node:process';
import { frameworkRoot, runAllure } from './allure-cli.mjs';

export default class AllureHtmlReporter {
  constructor(options = {}) {
    this.resultsDir = options.resultsDir ?? path.join(frameworkRoot, 'allure-results');
    this.reportDir = options.reportDir ?? path.join(frameworkRoot, 'allure-report');
    this.hasTests = false;
    this.generated = false;
    this.serve = options.serve ?? (!process.env.CI && !!process.stdin.isTTY);
  }

  onBegin(_config, suite) {
    this.hasTests = !process.argv.includes('--list') && suite.allTests().length > 0;
    this.generated = false;
  }

  onEnd(result) {
    if (!this.hasTests) return;

    try {
      runAllure(['generate', this.resultsDir, '--clean', '-o', this.reportDir]);
      this.generated = true;
    } catch (error) {
      console.error('[Allure HTML generation]', error);
      return { status: result.status === 'passed' ? 'failed' : result.status };
    }
  }

  onExit() {
    if (!this.generated || !this.serve) return;

    console.log(
      '\nTo reopen the Allure report later, run:\n\n  npm run allure:open\n\n' +
        'Opening the Allure report locally. Press Ctrl+C to stop the server.',
    );
    try {
      runAllure(['open', this.reportDir, '--host', '127.0.0.1']);
    } catch (error) {
      console.error('[Allure report server]', error);
      throw error;
    }
  }

  printsToStdio() {
    return true;
  }
}
