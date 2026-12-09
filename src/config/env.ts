import { z } from 'zod';

/**
 * Schema for every environment variable the framework depends on.
 */
const envSchema = z.object({
  API_BASE_URL: z.string().url(),
  UI_BASE_URL: z.string().url(),
  UI_LOGIN_URL: z.string().url().optional(),

  AUTH_USERNAME: z.string().min(1),
  AUTH_PASSWORD: z.string().min(1),

  API_REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().default(10000),
  DEFAULT_RETRY_COUNT: z.coerce.number().int().min(0).default(2),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),

  // ==========================================================
  // User Service API
  // ==========================================================

  CLIENT_ID: z.string().min(1),
  CHANNEL_ID: z.string().min(1),
  AGENT_ID: z.string().min(1),
  API_KEY: z.string().min(1),

  // ==========================================================
  // Query MNP Service API
  // ==========================================================

  MNP_API_BASE_URL: z.string().url(),
  MNP_API_KEY: z.string().min(1),
  MNP_COOKIE: z.string().default(''),
  DEMO_API_BASE_URL: z.string().url().default('http://127.0.0.1:4180'),

  // ==========================================================
  // Geocoding API (sample live contract, no authentication)
  // ==========================================================

  GEOCODING_API_BASE_URL: z.string().url().default('https://geocoding-api.open-meteo.com'),
});

export type Env = z.infer<typeof envSchema>;

interface ValidationIssue {
  path: PropertyKey[];
  message: string;
}

function loadConfig(): Env {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i: ValidationIssue) => `  - ${i.path.join('.')}: ${i.message}`)
      .join('\n');

    throw new Error(`Environment validation failed. Check your .env.<TEST_ENV> file:\n${issues}`);
  }

  return parsed.data;
}

/**
 * Singleton config object.
 */
export const config: Env = loadConfig();
