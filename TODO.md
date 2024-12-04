10 Planner day-schedules (templates) page with basic editing functionality (see: use-calculator-store.ts)

20 Planner page with basic notification functionality (see: use-calculator-store.ts)

30 1-adem training/minimal recovery training toevoegen.

50 Add a mail queue so we don't have to send all emails at once

100 start supabase locally for development
200 copy production database to local supabase
300 create migrations locally and apply to production

400 AIDA competitions need to be fetches per month (now only the current month is fetched)

or POST to https://www.aidainternational.org/Events/EventCalendar with this payload?
event_type_id:
country_id:
year:
month:
search_button:

But this gives a 302 not found status code. Is it done to set cookies in PHPSESSID? Followed by a GET?

500 UI for a calendar view of the competitions

600 Implement notification.include === ALL where ALL is changed into UPDATED after notify

700 When notifying about updated competitions also include unchanged competitions that match the filters
