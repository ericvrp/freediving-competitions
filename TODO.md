10 CRUD API for filtersubscriptions.

- CREATE new filtersubscription (ownerEmail should be come from the Supabase auth. id should be set on the serer side)
- GET all filtersubscriptions
- DELETE
- UPDATE

20 UI should handle a list of filtersubscription triggers (by owner)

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
