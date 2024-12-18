import { sendAllNotificationsAboutCompetitionChanges } from "@/lib/notify";
import { Task } from "@/types/ServiceQueueItem";

export const handleTaskScrape = async (
  task: Task,
  dry: boolean,
  limitToOwnerEmails: string[]
) => {
  // console.log("SCRAPE:", JSON.stringify(task));

  if (!task.params) {
    console.error("erorr: no params");
    return;
  }

  await sendAllNotificationsAboutCompetitionChanges(
    task.params,
    dry,
    limitToOwnerEmails
  );
};
