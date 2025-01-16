import { Task } from "@/types/ServiceQueueItem";

type Cronjob = {
  id: string;
  functionName: string;
  functionParams: string[];
  when: string;
  recipients: string[]; // email addresses
};

const CRONJOBS: Cronjob[] = [
  {
    id: "filmladder-id",
    functionName: "filmladder",
    functionParams: ["utrecht"],
    when: "* * * * * *", // need a library to parse this
    recipients: ["ericvrp@gmail.com"],
  },
];

//
export const handleTaskCronjobs = async (dataField: any, task: Task) => {
  console.log(
    JSON.stringify(dataField, null, 2),
    JSON.stringify(task, null, 2),
    JSON.stringify(CRONJOBS, null, 2)
  );
};
