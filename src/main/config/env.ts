import { z } from 'zod'

const envSchema = z.object({
    MONGO_URL: z.string().url(),
    MONGO_DB: z.string().min(1),
    PORT: z.coerce.number().default(3333),
});

export const env = envSchema.parse(process.env)