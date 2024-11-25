4 improve couch training page

- name it "Adaptive Training" or similar because we can also use it for apnea walk etc.
- add feature to set a quick initial comment for a training
- detect physical buttons on mobile (+desktop) and use them to finish a breathhold

5 on mobile the sidebar footer is below the screen

6 no horizontal scrolling! make the filter table compact compact on mobile

7 start supabase locally for development
8 copy production database to local supabase
9 create migrations locally and apply to production

10 add user_id to filtersubscriptions
12 enable RLS in Supabase competitions table
14 check of /api/cron can still access competitions (as service role)
16 add policy to select competitions when authenticated
18 get competitions directly from the client instead of using a Server Component data fetching layer

20 transition filtersubscriptions to using RLS policy and fetching from the client also
28 remove /api/filtersubscriptions

32 Page: Points/Meter/Distance/Depth conversion tool
33 Page: CompDay schedule (+notifications) to Official Top
34 Page: Help/Info for every page, especially for homepage

40 AIDA competitions need to be fetches per month (now only the current month is fetched)

or POST to https://www.aidainternational.org/Events/EventCalendar with this payload?
event_type_id:
country_id:
year:
month:
search_button:

But this gives a 302 not found status code. Is it done to set cookies in PHPSESSID? Followed by a GET?

50 UI for a calendar view of the competitions

60 Implement notification.include === ALL where ALL is changed into UPDATED after notify

70 When notifying about updated competitions also include unchanged competitions that match the filters
