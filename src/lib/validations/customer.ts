import { z } from "zod";

export const customerSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string().nullable(),
  notes: z.string().nullable(),
  aliases: z.array(z.string()),
  photo_file_id: z.string().nullable(),
  outstanding_balance: z.string(),
  is_archived: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const customerFormSchema = z.object({
  name: z.string().trim().min(1, "Enter customer name").max(120, "Name is too long"),
  phone: z.string().trim().max(20, "Phone number is too long"),
  aliasesText: z.string().trim().max(300, "Aliases text is too long"),
  notes: z.string().trim().max(500, "Notes are too long"),
});

export const aliasFormSchema = z.object({
  alias: z.string().trim().min(1, "Enter an alias or landmark").max(120, "Alias is too long"),
});

export const entityResolutionStatusSchema = z.enum(["matched", "ambiguous", "not_found"]);

export const entityResolutionResultSchema = z.object({
  status: entityResolutionStatusSchema,
  customer: customerSchema.nullable(),
  candidates: z.array(customerSchema),
  matched_by: z.string().nullable(),
});

export type Customer = z.infer<typeof customerSchema>;
export type CustomerFormValues = z.infer<typeof customerFormSchema>;
export type AliasFormValues = z.infer<typeof aliasFormSchema>;
export type EntityResolutionResult = z.infer<typeof entityResolutionResultSchema>;

export interface CustomerCreatePayload {
  name: string;
  phone?: string | null;
  notes?: string | null;
  aliases?: string[];
  photo_file_id?: string | null;
}

export type CustomerUpdatePayload = Partial<CustomerCreatePayload>;
