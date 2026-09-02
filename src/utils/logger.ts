import { createLogger, format, transports } from 'winston';

const { combine, timestamp, printf, colorize, errors } = format;

const logFormat = printf(({ level, message, timestamp, stack }) => {
  if (stack) {
    return `${timestamp} [${level}] ${stack}`;
  }

  return `${timestamp} [${level}] ${message}`;
});

export const logger = createLogger({
  level: process.env.LOG_LEVEL ?? 'info',

  format: combine(
    errors({ stack: true }),
    timestamp({
      format: 'YYYY-MM-DD HH:mm:ss',
    }),
    logFormat,
  ),

  transports: [
    new transports.Console({
      format: combine(
        colorize(),
        timestamp({
          format: 'HH:mm:ss',
        }),
        logFormat,
      ),
    }),

    new transports.File({
      filename: 'logs/framework.log',
    }),

    new transports.File({
      filename: 'logs/error.log',
      level: 'error',
    }),
  ],
});

export class FrameworkLogger {
  static apiRequest(
    method: string,
    url: string,
    payload?: unknown,
    params?: Record<string, string | number>,
    headers?: Record<string, string>,
  ): void {
    logger.info(
      [
        '➡ API REQUEST',
        `Method : ${method}`,
        `URL    : ${url}`,

        params
          ? `Query Params:\n${JSON.stringify(params, null, 2)}`
          : '',

        headers
          ? `Headers:\n${JSON.stringify(headers, null, 2)}`
          : '',

        payload !== undefined
          ? `Payload:\n${JSON.stringify(payload, null, 2)}`
          : '',
      ]
        .filter(Boolean)
        .join('\n'),
    );
  }

  static apiResponse(
    status: number,
    duration: number,
    body?: unknown,
  ): void {
    logger.info(
      [
        '⬅ API RESPONSE',
        `Status   : ${status}`,
        `Duration : ${duration} ms`,

        body !== undefined
          ? `Body:\n${JSON.stringify(body, null, 2)}`
          : '',
      ]
        .filter(Boolean)
        .join('\n'),
    );
  }

  static ui(message: string): void {
    logger.info(`🖥 UI | ${message}`);
  }

  static performance(
    operation: string,
    duration: number,
  ): void {
    logger.info(
      `⚡ PERFORMANCE | ${operation} | ${duration} ms`,
    );
  }

  static step(message: string): void {
    logger.info(`▶ STEP | ${message}`);
  }

  static warn(message: string): void {
    logger.warn(`⚠ ${message}`);
  }

  static error(
    message: string,
    error?: unknown,
  ): void {
    if (error instanceof Error) {
      logger.error(`${message}\n${error.stack}`);
      return;
    }

    logger.error(
      `${message}\n${JSON.stringify(error, null, 2)}`,
    );
  }

  static debug(
    message: string,
    data?: unknown,
  ): void {
    logger.debug(
      [
        '🐞 DEBUG',
        message,

        data !== undefined
          ? JSON.stringify(data, null, 2)
          : '',
      ]
        .filter(Boolean)
        .join('\n'),
    );
  }
}