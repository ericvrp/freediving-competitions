--- Highest priority

10 Stop sending during scraping (only populate the service_queue)
20 While sending email from the service_queue remove the check for my email address ("TEST - ..." emails)

30 view calendar -> copy calendar .ics link

40 AI Coach Select placehold, why don't I see it?

--- High priority

50 AIDA competitions need to be fetches per month (now only the current month is fetched)

or POST to https://www.aidainternational.org/Events/EventCalendar with this payload?
event_type_id:
country_id:
year:
month:
search_button:

But this gives a 302 not found status code. Is it done to set cookies in PHPSESSID? Followed by a GET?

--- Medium priority

100 Planner day-schedules (templates) page with basic editing functionality (see: use-calculator-store.ts)

200 Planner page with basic notification functionality (see: use-calculator-store.ts)

300 1-adem training/minimal recovery training toevoegen.

400 start supabase locally for development
500 copy production database to local supabase
600 create migrations locally and apply to production

700 UI for a calendar view of the competitions

800 Implement notification.include === ALL where ALL is changed into UPDATED after notify

900 When notifying about updated competitions also include unchanged competitions that match the filters
