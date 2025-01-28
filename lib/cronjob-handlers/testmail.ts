import { CronjobFunctionParams } from "@/lib/task-handlers/cronjobs";
import { addToServiceQueue, type MailOptions } from "@/lib/notify";

export const CronjobTestMail = async (params: CronjobFunctionParams) => {
  const [from, subject, text, recipients] = params;

  // console.log(`CronjobTestMail ${JSON.stringify(params)}`);

  for (const recipient of recipients) {
    const mailOptions: MailOptions = {
      from: `${from} <${process.env.EMAIL_FROM}>`,
      to: recipient,
      subject: subject as string,
      text: text as string,
      html: text as string,
    };

    await addToServiceQueue(mailOptions);
  }
};
