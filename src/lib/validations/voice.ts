import { z } from "zod";
import {
  customerResolutionResultSchema,
  supplierResolutionResultSchema,
} from "@/lib/validations/customer";
import {
  customerTransactionTypeSchema,
  supplierTransactionTypeSchema,
} from "@/lib/validations/transaction";

export const voiceActionSchema = z.enum([
  "customer_transaction",
  "supplier_transaction",
  "unknown",
]);

export const voiceCustomerTransactionDataSchema = z.object({
  type: customerTransactionTypeSchema.nullable(),
  amount: z.string().nullable(),
});

export const voiceSupplierTransactionDataSchema = z.object({
  type: supplierTransactionTypeSchema.nullable(),
  amount: z.string().nullable(),
});

export const voiceCustomerExtractionSchema = z.object({
  action: voiceActionSchema,
  transaction: voiceCustomerTransactionDataSchema.nullable(),
  error_message: z.string().nullable(),
});

export const voiceSupplierExtractionSchema = z.object({
  action: voiceActionSchema,
  transaction: voiceSupplierTransactionDataSchema.nullable(),
  error_message: z.string().nullable(),
});

export const voiceResponseSchema = z.object({
  action: voiceActionSchema,
  party_query: z.string().nullable(),
  customer_transaction: voiceCustomerTransactionDataSchema.nullable(),
  supplier_transaction: voiceSupplierTransactionDataSchema.nullable(),
  customer_resolution: customerResolutionResultSchema.nullable(),
  supplier_resolution: supplierResolutionResultSchema.nullable(),
  error_message: z.string().nullable(),
});

export type VoiceAction = z.infer<typeof voiceActionSchema>;
export type VoiceCustomerExtraction = z.infer<typeof voiceCustomerExtractionSchema>;
export type VoiceSupplierExtraction = z.infer<typeof voiceSupplierExtractionSchema>;
export type VoiceResponse = z.infer<typeof voiceResponseSchema>;
