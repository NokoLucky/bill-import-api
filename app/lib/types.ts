import { z } from 'zod';

export const BillImportInputSchema = z.object({
  text: z.string().min(1, 'Text is required'),
});

export const ParsedBillSchema = z.object({
  name: z.string(),
  amount: z.number().positive(),
  dueDate: z.string(),
  category: z.string(),
  frequency: z.enum(['monthly', 'weekly', 'yearly', 'once']).default('monthly'),
});

export const BillImportOutputSchema = z.object({
  bills: z.array(ParsedBillSchema),
});

export type BillImportInput = z.infer<typeof BillImportInputSchema>;
export type ParsedBill = z.infer<typeof ParsedBillSchema>;
export type BillImportOutput = z.infer<typeof BillImportOutputSchema>;
