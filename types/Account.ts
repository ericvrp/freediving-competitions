import { z } from "zod";

export const AccountTypeSchema = z.enum(["CONSOLE", "WHATSAPP", "EMAIL"]);
export type AccountType = z.infer<typeof AccountTypeSchema>;

//
export const AccountSchema = z
  .object({
    enabled: z.boolean(),
    type: AccountTypeSchema,
    name: z.string(),
    id: z.string(),
  })
  .strict();
export type Account = z.infer<typeof AccountSchema>;
