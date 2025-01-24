--- Highest priority - because interesting or new

10 Double check sessie en breathold tijden. Met name bij minimal recovery. Maybe time and timestamps get out of sync because "const newTime = time + TIMER_INCREMENT;" is not accurate!!

15 Got /kokoro working in the browser! Now see if we can get the webworker working. see: https://github.com/hexgrad/kokoro/tree/main/kokoro.js

20 (WIP) cronjobs testmail & filmladder

25 Store training phase as part of a training session? We do not it somewhere we can later show the correct training status (activity rings)

30 Maak accounts aan op YouTube, Instagram en X

35 Push notificaties

40 Val terug op simpel betaald taalmodel aan de serverkant als alternatief voor gratis taalmodel aan de client kant (die vaak niet werkt bij demonstraties) (transformers.js met 1.5B deepseek/qwn model?)

50 push notifications. https://nextjs.org/docs/app/building-your-application/configuring/progressive-web-apps and https://whatpwacando.today/ and https://serwist.pages.dev/

--- High priority

55 Add history for activity status to motivate with day/week 'streaks'

60 Add training phase to trainings-status target UI and algorithm

65 Add download page for all training data and maybe also subscription data etc..

--- Medium priority

90 Google OAuth login

100 Planner day-schedules (templates) page with basic editing functionality (see: use-calculator-store.ts) (dependency graph)

200 Planner page with basic notification functionality (see: use-calculator-store.ts)

400 Start supabase locally for development
500 Copy production database to local supabase
600 Create migrations locally and apply to production

800 Implement notification.include === ALL where ALL is changed into UPDATED after notify

900 When notifying about updated competitions also include unchanged competitions that match the filters
