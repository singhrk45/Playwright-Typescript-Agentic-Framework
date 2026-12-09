import { randomUUID } from 'node:crypto';
import http from 'node:http';

const port = 4180;
const validToken = 'demo-mock-token';

const sendJson = (response, status, body) => {
  response.writeHead(status, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify(body));
};

const server = http.createServer((request, response) => {
  if (request.method === 'GET' && request.url === '/') {
    sendJson(response, 200, { status: 'ok' });
    return;
  }

  if (request.method !== 'POST' || request.url !== '/demo/v1/members') {
    sendJson(response, 404, { code: 'NOT_FOUND', message: 'Route not found' });
    return;
  }

  if (request.headers['content-type']?.split(';')[0] !== 'application/json') {
    sendJson(response, 415, {
      code: 'UNSUPPORTED_MEDIA_TYPE',
      message: 'Content type must be application/json',
    });
    return;
  }

  const authorization = request.headers.authorization;
  if (!authorization) {
    sendJson(response, 401, { code: 'AUTH_REQUIRED', message: 'Bearer authentication is required' });
    return;
  }
  if (authorization !== `Bearer ${validToken}`) {
    sendJson(response, 401, { code: 'INVALID_TOKEN', message: 'Bearer token is invalid' });
    return;
  }

  let rawBody = '';
  request.setEncoding('utf8');
  request.on('data', (chunk) => {
    rawBody += chunk;
  });
  request.on('end', () => {
    let body;
    try {
      body = rawBody ? JSON.parse(rawBody) : {};
    } catch {
      sendJson(response, 400, {
        code: 'INVALID_REQUEST',
        message: 'Request body is invalid',
        fields: [{ field: 'body', code: 'INVALID_VALUE' }],
      });
      return;
    }

    const fields = [];
    const unknownFields = Object.keys(body).filter(
      (key) => !['fullName', 'email', 'phone', 'marketingOptIn'].includes(key),
    );

    for (const field of unknownFields) {
      fields.push({ field, code: 'UNKNOWN_FIELD' });
    }
    if (!Object.hasOwn(body, 'fullName')) {
      fields.push({ field: 'fullName', code: 'REQUIRED' });
    } else if (typeof body.fullName !== 'string' || body.fullName.trim().length === 0) {
      fields.push({ field: 'fullName', code: 'INVALID_VALUE' });
    } else if (body.fullName.length > 80) {
      fields.push({ field: 'fullName', code: 'TOO_LONG' });
    }

    if (!Object.hasOwn(body, 'email')) {
      fields.push({ field: 'email', code: 'REQUIRED' });
    } else if (typeof body.email !== 'string' || body.email.length > 254) {
      if (typeof body.email === 'string' && body.email.length > 254) {
        fields.push({ field: 'email', code: 'TOO_LONG' });
      } else {
        fields.push({ field: 'email', code: 'INVALID_FORMAT' });
      }
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
      fields.push({ field: 'email', code: 'INVALID_FORMAT' });
    }

    if (
      Object.hasOwn(body, 'phone') &&
      (typeof body.phone !== 'string' || !/^\+[1-9]\d{1,14}$/.test(body.phone))
    ) {
      fields.push({ field: 'phone', code: 'INVALID_FORMAT' });
    }

    if (fields.length > 0) {
      sendJson(response, 400, { code: 'INVALID_REQUEST', message: 'Request validation failed', fields });
      return;
    }

    const result = {
      memberId: randomUUID(),
      fullName: body.fullName,
      email: body.email,
      marketingOptIn: body.marketingOptIn ?? false,
      createdAt: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
    };
    if (Object.hasOwn(body, 'phone')) result.phone = body.phone;

    sendJson(response, 201, result);
  });
});

server.listen(port, '127.0.0.1');
