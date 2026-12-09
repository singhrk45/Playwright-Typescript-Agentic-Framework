const sensitiveKey =
  /(?:authorization|cookie|password|passwd|secret|token|api[-_]?key|email|phone|mobile|full[-_]?name|first[-_]?name|last[-_]?name|address|username|user[-_]?id|memberid|uid)/i;

export function redactSensitiveData(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redactSensitiveData);
  }

  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [
        key,
        sensitiveKey.test(key) ? '<redacted>' : redactSensitiveData(entry),
      ]),
    );
  }

  return value;
}

export function redactUrl(value: string): string {
  const isRelative = !/^[a-z][a-z\d+.-]*:/i.test(value) && !value.startsWith('//');
  const url = new URL(value, 'http://redaction.invalid');

  url.username = '';
  url.password = '';
  url.searchParams.forEach((_, key) => {
    url.searchParams.set(key, '<redacted>');
  });

  return isRelative ? `${url.pathname}${url.search}${url.hash}` : url.toString();
}

export function redactQueryParams(
  params: Record<string, string | number> | undefined,
): Record<string, string> | undefined {
  if (!params) {
    return undefined;
  }

  return Object.fromEntries(Object.keys(params).map((key) => [key, '<redacted>']));
}
