import { z } from "zod";

// Query schema: optional limit coerced to positive integer with max 100
export const listCommentaryQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(100).optional(),
});

// Create commentary schema
export const createCommentarySchema = z.object({
  minutes: z.coerce.number().int().min(0),
  sequence: z.coerce.number().int().positive(),
  period: z.string().min(1).trim(),
  eventType: z.string().min(1).trim(),
  actor: z.string().min(1).trim(),
  team: z.string().min(1).trim(),
  message: z.string().min(1, { message: "message is required" }).trim(),
  metadata: z.record(z.string(), z.any()).optional(),
  tags: z.array(z.string()).optional(),
});
