import { z } from "zod";

export const TRANSACTION_TYPES = ["credit_given", "payment_received"] as const;

export const transactionTypeSchema = z.enum(TRANSACTION_TYPES);

export const transactionSchema = z.object({
  id: z.string(),
  customer_id: z.string(),
  type: transactionTypeSchema,
  amount: z.string(),
  note: z.string().nullable(),
  audio_file_id: z.string().nullable(),
  idempotency_key: z.string(),
  balance_after: z.string(),
  created_at: z.string(),
});

export const transactionFormSchema = z.object({
  type: transactionTypeSchema,
  amount: z
    .string()
    .trim()
    .min(1, "Enter an amount")
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid amount")
    .refine((val) => Number.parseFloat(val) > 0, {
      message: "Amount must be greater than zero",
    }),
  note: z.string().trim().max(500, "Note is too long"),
});

export type TransactionType = z.infer<typeof transactionTypeSchema>;
export type Transaction = z.infer<typeof transactionSchema>;
export type TransactionFormValues = z.infer<typeof transactionFormSchema>;

export interface TransactionCreatePayload {
  customer_id: string;
  type: TransactionType;
  amount: string;
  note?: string | null;
  audio_file_id?: string | null;
  idempotency_key: string;
}
