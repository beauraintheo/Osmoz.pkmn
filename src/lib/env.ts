import { z } from "zod";

const envSchema = z.object({
  VITE_APP_NAME: z.string().min(1),
  VITE_SITE_URL: z
    .union([
      z.literal(""),
      z.url({ protocol: /^https?$/ }).refine((url) => new URL(url).origin === url),
    ])
    .optional(),
});

export type Env = z.infer<typeof envSchema>;

export const parseEnv = (source: Record<string, unknown>): Env => envSchema.parse(source);

export const env = parseEnv(import.meta.env ?? process.env);
