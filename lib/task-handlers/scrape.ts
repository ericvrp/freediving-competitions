import { addCompetitionChangeEmailsToTheServiceQueue } from "@/lib/notify";
import { Task } from "@/types/ServiceQueueItem";

export const handleTaskScrape = async (dataField: any, task: Task) => {
  // console.log(JSON.stringify(task));

  if (!task.params) {
    console.error("erorr: no params");
    return;
  }

  await addCompetitionChangeEmailsToTheServiceQueue(task.params);
};
