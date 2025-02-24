--- Eric

- fix training session copy to clipboard (we prepend sometimes the initial recovery) how to display this in text format

- (WIP) Store (Oximeter) measurements in the database. Make sure we can also collect samples after the breathhold is finished because we want to also keep track of recovery plus SpO2 values are often 30 seconds late because of averaging. Do we need timestamps? (maybe offset relative to start of breathhold?)

- Visualize measurements in breathhold details page.

- add include initial breathup & recovery times to the database training record.

- prefer the database fields for initial breathup & recovery times over the settings values.

- rename "minimal recovery" & minimalRecoveryDuration to "fixed recovery" and think about how this should be called when we use a table to set the recovery time

- make landingpage slideshow more compact by having the buttons and text over it
- add play/pause button instead of using mouseLeave/Enter in the slideshow

- confetti for uses that log in after registration or lost password (include a toast message)

- confetti for (within category) new highest minimum, average or maximum (personal best)

--- Jeroen's feedback

- help schermen worden niet meteen gevonden. Geef daarom elk scherm een goede uitleg zonder dat er extra knoppen hoeven te worden gevonden. Vertel duidelijk waar deze pagina voor bedoeld is en maak eventueel korte video's met duidelijk wat deze pagina doet als hij in gebruik is.

--- Sam's feedback 2

- Working on a slideshow/video right now for the landing page
  • On the homepage, I felt it wasn’t very clear what the app is all about. But I’m sure you have plans to make it clearer. A short video would be nice.

- Yeah - or maybe remove all these links or hide the sidebar links that require an account until signed in?

That’s what we did on our platform. Maybe just have a landing page with value proposition, testimonials, etc.

- Not sure what version you looked at but the phase you now select in the dropdown between "This week's training status" and the actual graph on https://freedivingcompetitions.be-water.nl/training/status .

Oh yes, I see it now.

Ok, for someone who likes to keep things as simple as possible, there are a lot of phases and I would be uncertain about which one to choose. Even for the easier-to-understand “competition phase”, I wouldn’t necessarily know when to start logging results in that phase: 2 months before competition? 2 weeks before?

When does “base phase” become “build phase”? When should I switch to “tapering phase”? How long should the “recovery/transition” phase be? Even with the "Training Status Help” pop-up (which is helpful up to a point), these are all questions I would ask myself if I was using the app exclusively for my training.

Have you considered some kind of “recommended training structure” that the app generates automatically based on a series of goals or targets that the user inputs? Perhaps experienced freedivers would know exactly what their training should consist of e.g. in the run-up to a competition and afterwards, but a newbie would need a lot more guidance.

- Thank you. I think it is 70% towards were I want it. The recovery times options are deliberately limited because in my arrogance I think what I offer now is better. But having people run away is not better at all. I better offer something they are looking for and then gently confince them that some other training is more effective.

Nice idea. I think this links to what I just mentioned about a "recommended training structure”.

A small step but last week I worked on 'minimal recovery' (that I will rename to 'fixed recovery duration' or something similar) where the user can select how many seconds they want for recovery (0 being a one breath (single exhale+inhale) table).

:)

Once I also add a feature to have a fixed breathhold period the path is open have a proper table where these constants will be editable per breathhold/recovery. Does this answer your question?

Yes. Sounds good!

- BTW I have a question to you. On some pages (mostly the training page) there are buttons for help, training status, progress reports, AI Coach, and "Start Training". From a UX point of view - do these have the right amount of visibility? I was thinking maybe these (except maybe for the help-icon) need to be seperate pages behind a tab bar.

They look good, but I think they’re not visible enough (it took me quite a while to find the training status graph initially; I was looking for a prominent link in the top menu). Good idea about the tab bar.

- Another question... With the app you created with you brother (did I understand that correctly?) did user perceive the app difference when it changed from a webapp to an app in the app/play stores? For me personally it makes no difference but people I talk to seem to have a different fealing with apps they install themselves.

Ours is an online platform. We customised it for mobile but there’s no app. Because most of the user activity involves uploading big PDFs and viewing illustrated books, most of the activity happens on computers not smartphones.

I think for what you’ve made, a downloadable app for smartphones would be a good idea. I also have a different feeling about apps I install. Indeed, I’ve done all the testing of your app on my MacBook and haven’t even opened it on my phone yet, whereas if it was a downloadable app you asked me to test, I would have gone straight to my phone and downloaded it.

--- Sam's feedback 1

- Working on a slideshow/video right now for the landing page
  • On the homepage, I felt it wasn’t very clear what the app is all about. But I’m sure you have plans to make it clearer. A short video would be nice.

- Yeah - or maybe remove all these links or hide the sidebar links that require an account until signed in?
  Freediving Competitions >> Be the first to know about upcoming competitions >> Take the guessing out of calculating points >> Train hard, dive easy >> Competition Countdown for Organizers

  • Each of these are separate links which take you to a login/signup page. I felt for a general user, it may not be particularly clear if each link is taking you to same place where you'll have access to all these features, or if each link is to a different app. This would create some tension in the sign-up process. I love simplicity, so showing all the features with one ’sign up’ button would be preferable to me.

- Good point
  • Clicking the verify link in the email takes you back to the initial signup page. It would be good to have an indication that you’ve successfully verified your email address.

- I received this feedback often. So now working on an improved landing page and better explaination on each page for new users. (now an empty table is often shown which helps no one)
  • No onboarding. When first logged in, I wasn’t sure where to start. I found the amount of options and links a bit overwhelming. Maybe an automated tour or “start here” would be a good idea. Perhaps a simple video with you talking us through the features and options.

- I removed the interval option and improved the help page. (see above) now working on having the high-level overview explanation on each page for new users. This could later be improved/augmented with slideshows or a video.
  • Select training type: adaptive recovery / minimal recovery — maybe have an explanation as to what these mean. “Interval training” is greyed out. Why?

- Not sure what version you looked at but the phase you now select in the dropdown between "This week's training status" and the actual graph on https://freedivingcompetitions.be-water.nl/training/status . BTW I intend to move this at some point to individual training sessions because this would allow to show the status graph of at any point in time. The program does not "know" where you are but this could be part of an experimental feature (day schedule) that I will continue working on when the basics and onboarding have improved.
  •. The training status graph you showed me in the bar looked cool. But where do you set the “phase” that you’re in? Or do you input your upcoming competitions and the app “knows” where you’re at?

- For this reason I added the lock icon on the training page. It disables all other buttons behind a semi-transparent screen. I think it would be better to just hide all non-working buttons here and have the screen automatically locked when training. But first I need to get to train in the first place so this is for me at the moment not the highest priority.
  • During breath hold training, I accidentally clicked another link and ended the session with no warning. Maybe have the “Are you sure? Breath hold won’t be saved” pop-up appear if you try to leave the page during a session.

- Good idea! I also think some settings should not be global but closer to where they are relevant.
  • Settings: It would be nice to have some tooltips to explain the different options. e.g. What’s autopilot?

- Thank you. I think it is 70% towards were I want it. The recovery times options are deliberately limited because in my arrogance I think what I offer now is better. But having people run away is not better at all. I better offer something they are looking for and then gently confince them that some other training is more effective. A small step but last week I worked on 'minimal recovery' (that I will rename to 'fixed recovery duration' or something similar) where the user can select how many seconds they want for recovery (0 being a one breath (single exhale+inhale) table). Once I also add a feature to have a fixed breathhold period the path is open have a proper table where these constants will be editable per breathhold/recovery. Does this answer your question?
  • I really like how the timer looks, behaves, and the way it works with the recovery period being the same as the previous breath hold. But is there an option to set different recovery times? And can you do different kinds of tables and make your own presets? Or is this just for doing max or target holds with the same recovery time?

- note: I also started adding comments to individual breathhold within a session. Soon available when you go to training sessions details by clicking on a training in the overview page. Manually adding training sessions should also become possible (for those in-water sessions users might want to log). This is also driven by reports my coach want from me.

- BTW I have a question to you. On some pages (mostly the training page) there are buttons for help, training status, progress reports, AI Coach, and "Start Training". From a UX point of view - do these have the right amount of visibility? I was thinking maybe these (except maybe for the help-icon) need to be seperate pages behind a tab bar.

- Another question... With the app you created with you brother (did I understand that correctly?) did user perceive the app difference when it changed from a webapp to an app in the app/play stores? For me personally it makes no difference but people I talk to seem to have a different fealing with apps they install themselves.

Thanks for your feedback! It was a busy week for me with Dive4life, 2 dry and 2 wet training sessions so a reply took a while.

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
