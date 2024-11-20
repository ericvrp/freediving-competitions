10 server component should provide competitions to the client

20 client should hsow a badge with the number of competitions over the icon

30 client should show a list/table of competitions instead of opening a page to the /api/competitions

40 remove /api/competitions

30 AIDA competitions need to be fetches per month (now only the current month is fetched)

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
