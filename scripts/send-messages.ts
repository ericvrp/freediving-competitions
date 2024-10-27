import { SendMessage } from "@/lib/send-message";
import { accounts } from "@/mock/accounts";

const main = async (dry: boolean) => {
  //   console.log(`dry: ${dry}, account: ${JSON.stringify(accounts, null, 2)}`);

  for (const account of accounts) {
    if (!account.enabled) continue; // skip disabled accounts
    await SendMessage(account, `Hello World at ${new Date().toISOString()}`);
  }
};

main(process.argv[2] === "--dry");
