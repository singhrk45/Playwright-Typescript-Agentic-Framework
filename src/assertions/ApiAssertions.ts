import { expect } from '@playwright/test';

export class ApiAssertions {
  static equals<T>(
    actual: T,
    expected: T,
    message?: string,
  ): void {
    expect(actual, message).toBe(expected);
  }

  static notEquals<T>(
    actual: T,
    expected: T,
    message?: string,
  ): void {
    expect(actual, message).not.toBe(expected);
  }

  static exists(
    value: unknown,
    message?: string,
  ): void {
    expect(value, message).toBeDefined();
  }

  static isNull(
    value: unknown,
    message?: string,
  ): void {
    expect(value, message).toBeNull();
  }

  static isNotNull(
    value: unknown,
    message?: string,
  ): void {
    expect(value, message).not.toBeNull();
  }

  static isTrue(
    value: boolean,
    message?: string,
  ): void {
    expect(value, message).toBeTruthy();
  }

  static isFalse(
    value: boolean,
    message?: string,
  ): void {
    expect(value, message).toBeFalsy();
  }

  static contains(
    actual: string,
    expected: string,
    message?: string,
  ): void {
    expect(actual, message).toContain(expected);
  }

  static hasLength<T>(
    array: T[],
    expected: number,
    message?: string,
  ): void {
    expect(array, message).toHaveLength(expected);
  }

  static hasProperty(
    object: object,
    property: string,
    message?: string,
  ): void {
    expect(object, message).toHaveProperty(property);
  }

  static businessCode(
    response: {
      metadata?: {
        code?: string;
      };
    },
    expectedCode: string,
  ): void {
    expect(response.metadata?.code).toBe(expectedCode);
  }

  static status(
    actualStatus: number,
    expectedStatus: number,
  ): void {
    expect(actualStatus).toBe(expectedStatus);
  }

  static responseTimeLessThan(
    duration: number,
    maxDuration: number,
  ): void {
    expect(duration).toBeLessThan(maxDuration);
  }

  static header(
    headers: Record<string, string>,
    headerName: string,
    expectedValue: string,
  ): void {
    expect(headers[headerName]).toBe(expectedValue);
  }
}