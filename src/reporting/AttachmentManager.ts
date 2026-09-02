import { allure } from 'allure-playwright';
import { ContentType } from 'allure-js-commons';

export class AttachmentManager {
  /**
   * Attach JSON
   */
  static async attachJson(name: string, data: unknown): Promise<void> {
    await allure.attachment(name, JSON.stringify(data, null, 2), ContentType.JSON);
  }

  /**
   * Attach Text
   */
  static async attachText(name: string, text: string): Promise<void> {
    await allure.attachment(name, text, ContentType.TEXT);
  }

  /**
   * Attach HTML
   */
  static async attachHtml(name: string, html: string): Promise<void> {
    await allure.attachment(name, html, ContentType.HTML);
  }

  /**
   * Attach XML
   */
  static async attachXml(name: string, xml: string): Promise<void> {
    await allure.attachment(name, xml, ContentType.XML);
  }

  /**
   * Attach CSV
   */
  static async attachCsv(name: string, csv: string): Promise<void> {
    await allure.attachment(name, csv, 'text/csv');
  }

  /**
   * Attach Screenshot
   */
  static async attachScreenshot(name: string, buffer: Buffer): Promise<void> {
    await allure.attachment(name, buffer, ContentType.PNG);
  }

  /**
   * Attach Video
   */
  static async attachVideo(name: string, video: Buffer): Promise<void> {
    await allure.attachment(name, video, 'video/webm');
  }

  /**
   * Attach HAR
   */
  static async attachHar(name: string, har: string): Promise<void> {
    await allure.attachment(name, har, 'application/json');
  }

  /**
   * Attach ZIP
   */
  static async attachZip(name: string, zip: Buffer): Promise<void> {
    await allure.attachment(name, zip, 'application/zip');
  }

  /**
   * Attach Request
   */
  static async attachRequest(method: string, url: string, headers: unknown, body: unknown): Promise<void> {
    await this.attachJson('📤 API Request', {
      method,
      url,
      headers,
      body,
    });
  }

  /**
   * Attach Response
   */
  static async attachResponse(
    status: number,
    headers: unknown,
    body: unknown,
    duration: number,
  ): Promise<void> {
    await this.attachJson('📥 API Response', {
      status,
      duration: `${duration} ms`,
      headers,
      body,
    });
  }

  /**
   * Attach Exception
   */
  static async attachError(error: Error): Promise<void> {
    await this.attachText('❌ Exception', error.stack ?? error.message);
  }

  /**
   * Attach Console
   */
  static async attachConsole(logs: string[]): Promise<void> {
    await this.attachText('🖥 Browser Console', logs.join('\n'));
  }

  /**
   * Attach Network
   */
  static async attachNetwork(logs: string[]): Promise<void> {
    await this.attachText('🌐 Network', logs.join('\n'));
  }

  /**
   * Attach Environment
   */
  static async attachEnvironment(env: Record<string, unknown>): Promise<void> {
    await this.attachJson('⚙ Environment', env);
  }

  /**
   * Add Severity
   */
  static severity(severity: 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial'): void {
    allure.severity(severity);
  }

  /**
   * Add Feature
   */
  static feature(name: string): void {
    allure.feature(name);
  }

  /**
   * Add Story
   */
  static story(name: string): void {
    allure.story(name);
  }

  /**
   * Add Epic
   */
  static epic(name: string): void {
    allure.epic(name);
  }

  /**
   * Add Owner
   */
  static owner(owner: string): void {
    allure.owner(owner);
  }

  /**
   * Add Tag
   */
  static tag(...tags: string[]): void {
    allure.tags(...tags);
  }

  /**
   * Add Description
   */
  static description(description: string): void {
    allure.description(description);
  }
}
