import { z } from "zod";

export const SPEND_BANDS = {
  under_100: "Under $100 a month",
  "100_1k": "$100 to $1,000 a month",
  "1k_10k": "$1,000 to $10,000 a month",
  over_10k: "Over $10,000 a month",
} as const;

export const leadSchema = z.object({
  reportId: z.string().regex(/^[A-Za-z0-9_-]{8}$/),
  email: z.string().trim().toLowerCase().email().max(254),
  company: z.string().trim().max(100).optional(),
  role: z.string().trim().max(100).optional(),
  spendBand: z.enum(["under_100", "100_1k", "1k_10k", "over_10k"]).optional(),
  wantsCall: z.boolean().optional(),
  /** Honeypot: real users never see this field, so any value means a bot. */
  website: z.string().optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;