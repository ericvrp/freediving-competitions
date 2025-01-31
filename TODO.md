--- Jeroen feedback

- (DONE) minimal recovery tijd moet instelbaar worden

- (DONE) training help pagina heeft nu een tabel met 6 items. Dat moeten er twee zijn en een lijstje met dingen die er niet zijn.

- Beginscherm moet niet het menu nogmaals tonen maar moet (met video?) duidelijk maken wat het doel van deze site is.

- help schermen worden niet meteen gevonden. Geef daarom elk scherm een goede uitleg zonder dat er extra knoppen hoeven te worden gevonden. Vertel duidelijk waar deze pagina voor bedoeld is en maak eventueel korte video's met duidelijk wat deze pagina doet als hij in gebruik is.

- (DONE) ik heb een transcript gemaakt van deze videocall. AI heeft hier met mijn hulp een stappenplan uit gehaald en in @/data/feedback/jeroen.roadmap.md gezet

--- Highest priority - because interesting or new

10 Provide links (in email) to IMDB, cinemas and movies in CronjobFilmladder and fix the date names (shold not be today, tomorrow, actual day of week + date)

20 push notifications. https://nextjs.org/docs/app/building-your-application/configuring/progressive-web-apps and https://whatpwacando.today/ and https://serwist.pages.dev/

25 Store training phase as part of a training session? We do not it somewhere we can later show the correct training status (activity rings)

30 Maak accounts aan op YouTube, Instagram en X

40 Val terug op simpel betaald taalmodel aan de serverkant als alternatief voor gratis taalmodel aan de client kant (die vaak niet werkt bij demonstraties) (transformers.js met 1.5B deepseek/qwn model?)

--- High priority

55 Add history for activity status to motivate with day/week 'streaks'

65 Add download page for all training data and maybe also subscription data etc..

70 Augment data to AI Coach with training help page and min, avg and max

--- Medium priority

80 Got /kokoro working in the browser! Now see if we can get the webworker working. see: https://github.com/hexgrad/kokoro/tree/main/kokoro.js or create a script so we can split text files and create audiobook out of them

90 Google OAuth login

100 Planner day-schedules (templates) page with basic editing functionality (see: use-calculator-store.ts) (dependency graph)

200 Planner page with basic notification functionality (see: use-calculator-store.ts)

400 Start supabase locally for development
500 Copy production database to local supabase
600 Create migrations locally and apply to production

800 Implement notification.include === ALL where ALL is changed into UPDATED after notify

900 When notifying about updated competitions also include unchanged competitions that match the filters
