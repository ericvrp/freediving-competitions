20 Add authentication (next-auth.js @vercel/postgres)

30 AIDA competitions need to be fetches per month (now only the current month is fetched)

or POST to https://www.aidainternational.org/Events/EventCalendar with this payload?
event_type_id:
country_id:
year:
month:
search_button:

But this gives a 302 not found status code. Is it done to set cookies in PHPSESSID? Followed by a GET?

40 UI should handle a list of notification triggers (that we currently store in the notifications db table). A filter is part of such a notification trigger.

50 UI for a calendar view of the competitions

60 Implement notification.include === ALL where ALL is changed into UPDATED after notify

70 When notifying about updated competitions also include unchanged competitions that match the filters
