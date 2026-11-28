import { z } from "zod";
import { entityResolutionResultSchema } from "@/lib/validations/customer";
import { transactionTypeSchema } from "@/lib/validations/transaction";

export const voiceActionSchema = z.enum(["transaction", "unknown"]);

export const voiceTransactionDataSchema = z.object({
  type: transactionTypeSchema.nullable(),
  amount: z.string().nullable(),
});

export const voiceCustomerExtractionSchema = z.object({
  action: voiceActionSchema,
  transaction: voiceTransactionDataSchema.nullable(),
});

export const voiceHomeResponseSchema = voiceCustomerExtractionSchema.extend({
  customer_query: z.string().nullable(),
  resolution: entityResolutionResultSchema,
});

export type VoiceAction = z.infer<typeof voiceActionSchema>;
export type VoiceTransactionData = z.infer<typeof voiceTransactionDataSchema>;
export type VoiceCustomerExtraction = z.infer<typeof voiceCustomerExtractionSchema>;
export type VoiceHomeResponse = z.infer<typeof voiceHomeResponseSchema>;
