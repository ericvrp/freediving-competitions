/**
 * Script to check for new freediving competitions and send notifications
 */

import { sendAllNotificationsAboutCompetitionChanges } from "@/lib/notify";

sendAllNotificationsAboutCompetitionChanges(process.argv[2] === "--dry");
