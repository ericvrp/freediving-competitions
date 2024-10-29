20 Choosing a database in the cloud (for the deployed vesion)
30 Rewrite @/lib/db.ts to use the new database
40 Add authentication to the frontend
50 Add UI component to set the filters with initialFilters and a saveFilters callback as inputs. The component should be a shadcn modal dialog with buttons to cancel, OK (save), remove all and reset (to initial filter values). The dialog implements NotificationFilterSchema from @/types/Nofication.ts . All shadcn components have already been added to this repository.
60 Implement notification.include === ALL where ALL is changed into UPDATED after notify
70 When notifying about updated competitions also include unchanged competitions that match the filters
80 Enable bun notify cronjob
