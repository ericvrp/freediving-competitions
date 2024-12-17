import fetchCookie from "fetch-cookie";

const fetchWithCookies = fetchCookie(
  fetch,
  new fetchCookie.toughCookie.CookieJar()
); // give each instance its own cookie jar

const BASE_URL = "https://www.aidainternational.org/Events/EventCalendar";

async function fetchCalendar(year: number) {
  // First load the page normally to get any initial cookies
  const initialResponse = await fetchWithCookies(BASE_URL);
  // await initialResponse.text(); // consume the response

  // Now make the POST request with minimal form data
  const postResponse = await fetchWithCookies(BASE_URL, {
    method: "POST",
    body: new URLSearchParams({
      eventType: "",
      country: "",
      year: year.toString(),
      month: "",
      search_button: "",
    }),
  });
  // Ensure POST request is fully complete
  // await postResponse.text();

  // Finally make the GET request to get the filtered data
  const getResponse = await fetchWithCookies(BASE_URL);

  return getResponse.text();
}

// Fetch and log the calendar
fetchCalendar(2024).then(console.log);
