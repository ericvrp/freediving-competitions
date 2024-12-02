1
Features

- Planner blueprints page with basic editing functionality
- Planner page with basic notification functionality
- 1-adem training/minimal recovery training toevoegen.

Enhancements

- Scrape in parallel
- Send mails in parallel
- Add a mail queue!!!

2
Login direct met redirect in store ipv link naar login pagina.
Automatische lock optie bij start training in settings?
Extra actions daar ipv in tabel.

5 use seperate details pages instead of dialogs.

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
