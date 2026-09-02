import * as allure from 'allure-js-commons';
import { AttachmentManager } from './AttachmentManager';

export class ApiReporter {
  static async startStep(method: string, url: string): Promise<void> {
    await allure.step(`🌐 ${method} ${url}`, async () => {});
  }

  static async attachRequest(
    method: string,
    url: string,
    headers?: Record<string, string>,
    params?: Record<string, string | number>,
    body?: unknown,
  ): Promise<void> {
    await AttachmentManager.attachJson('📤 Request', {
      method,
      url,
      headers: headers ?? {},
      queryParams: params ?? {},
      body: body ?? {},
    });
  }

  static async attachResponse(
    status: number,
    headers: Record<string, string>,
    body: unknown,
    duration: number,
  ): Promise<void> {
    await AttachmentManager.attachJson('📥 Response', {
      status,
      duration: `${duration} ms`,
      headers,
      body,
    });
  }

  static async attachFailure(error: unknown): Promise<void> {
    if (error instanceof Error) {
      await AttachmentManager.attachError(error);
    } else {
      await AttachmentManager.attachText('Unknown Error', JSON.stringify(error, null, 2));
    }
  }

  static async attachBusinessCode(code: string): Promise<void> {
    await AttachmentManager.attachText('Business Code', code);
  }

  static async attachResponseTime(duration: number): Promise<void> {
    await AttachmentManager.attachText('Response Time', `${duration} ms`);
  }

  static async attachHeaders(headers: Record<string, string>): Promise<void> {
    await AttachmentManager.attachJson('Headers', headers);
  }

  static async attachPayload(payload: unknown): Promise<void> {
    await AttachmentManager.attachJson('Payload', payload);
  }

  static async attachCorrelationId(correlationId: string): Promise<void> {
    await AttachmentManager.attachText('Correlation ID', correlationId);
  }
}
