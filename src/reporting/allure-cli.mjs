import childProcess from 'node:child_process';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';

export const frameworkRoot = fileURLToPath(new URL('../../', import.meta.url));

export function runAllure(args) {
  const java = process.env.JAVA_HOME
    ? path.join(process.env.JAVA_HOME, 'bin', process.platform === 'win32' ? 'java.exe' : 'java')
    : 'java';
  const distribution = path.join(frameworkRoot, 'node_modules', 'allure-commandline', 'dist');
  const classpath = [path.join(distribution, 'lib', '*'), path.join(distribution, 'lib', 'config')].join(
    path.delimiter,
  );
  const result = childProcess.spawnSync(
    java,
    ['-classpath', classpath, 'io.qameta.allure.CommandLine', ...args],
    { cwd: frameworkRoot, stdio: 'inherit', shell: false },
  );

  if (result.error) {
    throw new Error(
      `Could not launch Allure with Java. Check JAVA_HOME or Java on PATH: ${result.error.message}`,
      { cause: result.error },
    );
  }
  if (result.status !== 0) {
    throw new Error(
      `Allure Java CLI failed (${result.signal ? `signal ${result.signal}` : `exit code ${result.status}`}).`,
    );
  }
}
