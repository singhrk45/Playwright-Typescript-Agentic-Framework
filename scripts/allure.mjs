import console from 'node:console';
import path from 'node:path';
import process from 'node:process';
import { frameworkRoot, runAllure } from '../src/reporting/allure-cli.mjs';

try {
  const [command, ...args] = process.argv.slice(2);
  if (command === 'generate') {
    runAllure([
      'generate',
      path.join(frameworkRoot, 'allure-results'),
      '--clean',
      '-o',
      path.join(frameworkRoot, 'allure-report'),
      ...args,
    ]);
  } else if (command === 'open') {
    runAllure(['open', path.join(frameworkRoot, 'allure-report'), ...args]);
  } else {
    throw new Error('Usage: node scripts\\allure.mjs <generate|open>');
  }
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
