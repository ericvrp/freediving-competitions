10 add an /api/cron route that we want to call every minute from a vercel.js cronjob
15 UI should handle a list of notification triggers (that we currently store in the notifications db table). A filter is part of such a notification trigger.
20 Choosing a database in the cloud (for the deployed vesion)
30 Rewrite @/lib/db.ts to use the new database
40 Add authentication to the frontend
60 Implement notification.include === ALL where ALL is changed into UPDATED after notify
70 When notifying about updated competitions also include unchanged competitions that match the filters
