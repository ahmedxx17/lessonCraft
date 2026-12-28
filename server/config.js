import 'dotenv/config';
import { z } from 'zod';

const configSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  HOST: z.string().default('127.0.0.1'),
  APP_ORIGIN: z.string().url().default('http://127.0.0.1:5173'),
  MONGODB_URI: z.string().min(1),
  SESSION_SECRET: z.string().min(32),
  GEMINI_API_KEY: z.string().default(''),
  GEMINI_MODEL: z.string().min(1).default('gemini-3.5-flash-lite'),
  TRUST_PROXY: z.enum(['true', 'false']).default('false'),
});

const result = configSchema.safeParse(process.env);
if (!result.success) {
  const fields = [...new Set(result.error.issues.map(({ path }) => path.join('.')))];
  console.error(`Invalid server configuration. Check these environment variables: ${fields.join(', ')}.`);
  process.exit(1);
}

export const config = {
  ...result.data,
  APP_ORIGIN: new URL(result.data.APP_ORIGIN).origin,
  isProduction: result.data.NODE_ENV === 'production',
  trustProxy: result.data.TRUST_PROXY === 'true',
};
