import { CronjobFunctionParams } from "@/lib/task-handlers/cronjobs";

export const CronjobLog = async (params: CronjobFunctionParams) => {
  console.log(...params);
};
