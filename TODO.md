--- High priority

20 training overview page should have a filter selection based on when is available in the table below
25 training details page should also have the option to change the training category
30 ask for category on the trainings page so we don't have to go back to the comments after a training anymore

40 fall back to localStorage instead of Supabase when offline (always store in localStorage as backup) see: zustand-keyvalue-storage.ts
45 convert to PWA so we can refresh the app even when offline

50 further improve trainings-status target algorithm

60 why did I have multiple (5000+) service_queue items with type='state'

--- Medium priority

90 Google OAuth login

100 Planner day-schedules (templates) page with basic editing functionality (see: use-calculator-store.ts)

200 Planner page with basic notification functionality (see: use-calculator-store.ts)

300 1-adem training/minimal recovery training toevoegen.

400 start supabase locally for development
500 copy production database to local supabase
600 create migrations locally and apply to production

800 Implement notification.include === ALL where ALL is changed into UPDATED after notify

900 When notifying about updated competitions also include unchanged competitions that match the filters

--- Low priority

2000 AI Coach Select placeholder, why don't I see it?
