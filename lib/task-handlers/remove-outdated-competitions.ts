import { Task } from "@/types/ServiceQueueItem";
import { serviceClient } from "@/lib/supabase/service-client";

//
const MINIMUM_NEW_COMPETITIONS = 25;
const OUTDATED_THRESHOLD_IN_DAYS = 7;

//
export const handleRemoveOutdatedCompetitions = async (
  dataField: any,
  task: Task
) => {
  // console.log(JSON.stringify(task));

  try {
    const someTimeAgoAgo = new Date();
    someTimeAgoAgo.setDate(
      someTimeAgoAgo.getDate() - OUTDATED_THRESHOLD_IN_DAYS
    );

    // there must be a number of new competitions to make sure the cron job is still running and we are not by accident deleting all competitions if not
    const { data: newCompetitions, error: newCompetitionsError } =
      await serviceClient
        .from("competitions")
        .select("*")
        .gte("updated_at", someTimeAgoAgo.toISOString());

    if (newCompetitionsError) {
      throw newCompetitionsError;
    }

    if (newCompetitions.length < MINIMUM_NEW_COMPETITIONS) {
      throw new Error(
        `Did not find enough new competitions (${newCompetitions.length} instead of minumum of ${MINIMUM_NEW_COMPETITIONS})`
      );
    }

    // console.log(`newCompetitions ${newCompetitions.length}x`);
    // console.log(`newCompetitions: ${JSON.stringify(newCompetitions, null, 2)}`);

    // Delete outdated competitions
    const { error: outdatedCompetitionsError } = await serviceClient
      .from("competitions")
      .delete()
      .lt("updated_at", someTimeAgoAgo.toISOString());

    if (outdatedCompetitionsError) {
      throw outdatedCompetitionsError;
    }
  } catch (error) {
    console.error("Error in handleRemoveOutdatedCompetitions:", error);
    throw error; // Let the service queue system handle the error
  }
};
