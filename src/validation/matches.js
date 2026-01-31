import { z } from "zod";

// Key/value map for match statuses (values are lowercase as requested)
export const MATCH_STATUS = {
  SCHEDULED: "scheduled",
  LIVE: "live",
  FINISHED: "finished",
};

// Helper to validate ISO date strings (strict ISO format)
const isIsoDateString = (value) => {
  try {
    const d = new Date(value);
    return !Number.isNaN(d.getTime()) && d.toISOString() === value;
  } catch (e) {
    return false;
  }
};

// Query schema: optional limit coerced to positive integer with max 100
export const listMatchesQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(100).optional(),
});

// Params schema: required id coerced to positive integer
export const matchIdParamSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
});

// Create match schema
export const createMatchSchema = z
  .object({
    sport: z.string().min(1, { message: "sport is required" }).trim(),
    homeTeam: z.string().min(1, { message: "homeTeam is required" }).trim(),
    awayTeam: z.string().min(1, { message: "awayTeam is required" }).trim(),
    startTime: z
      .string()
      .refine(isIsoDateString, {
        message: "startTime must be a valid ISO date string",
      }),
    endTime: z
      .string()
      .refine(isIsoDateString, {
        message: "endTime must be a valid ISO date string",
      }),
    homeScore: z.coerce.number().int().min(0).optional(),
    awayScore: z.coerce.number().int().min(0).optional(),
  })
  .superRefine((data, ctx) => {
    // Only run chronological check if both are valid ISO strings
    if (!isIsoDateString(data.startTime) || !isIsoDateString(data.endTime))
      return;

    const start = new Date(data.startTime);
    const end = new Date(data.endTime);

    if (end <= start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "endTime must be chronologically after startTime",
        path: ["endTime"],
      });
    }
  });

// Update score schema: requires both scores as coerced non-negative integers
export const updateScoreSchema = z.object({
  homeScore: z.coerce.number().int().min(0),
  awayScore: z.coerce.number().int().min(0),
});
