import { config } from '@config/env';

export const LoginTestData = Object.freeze({
  username: config.AUTH_USERNAME,
  password: config.AUTH_PASSWORD,
  otp: '000000',
});
