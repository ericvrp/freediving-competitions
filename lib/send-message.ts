import { type Account, AccountSchema } from "@/types/Account";

export const SendMessage = async (account: Account, message: string) => {
  AccountSchema.parse(account);
  console.log(`TODO: SendMessage "${message}" to ${JSON.stringify(account)}`);
};
