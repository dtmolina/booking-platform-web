import 'server-only';
import { z } from 'zod';

/** Server-only configuration. Nothing here is sent to the browser. */
const schema = z.object({
  API_ORIGIN: z.url().default('http://localhost:4000'),
});

export const serverEnv = schema.parse({ API_ORIGIN: process.env.API_ORIGIN });
