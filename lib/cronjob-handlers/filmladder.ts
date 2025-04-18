import * as cheerio from "cheerio";

import { CronjobFunctionParams } from "@/lib/task-handlers/cronjobs";
import {
  addToServiceQueue,
  getPushServiceQueueItem, // Import push queue helper
  type MailOptions,
  type PushPayload, // Import PushPayload type
} from "@/lib/notify";
import { serviceClient } from "@/lib/supabase/service-client"; // Import serviceClient

export const CronjobFilmladder = async (params: CronjobFunctionParams) => {
  const [from, subject, city, minimumScore, earliestScreening, recipients] =
    params;

  const cinemas = await scrapeFilmladderCity(city as string);
  // console.log(JSON.stringify(cinemas, null, 2));

  const { html, text } = generateEmail(
    cinemas,
    city as string,
    Number(minimumScore),
    earliestScreening as string
  );

  for (const recipient of recipients) {
    const mailOptions: MailOptions = {
      from: `${from} <${process.env.EMAIL_FROM}>`,
      to: recipient,
      subject: subject as string,
      text,
      html,
    };

    // Queue Email
    await addToServiceQueue(mailOptions);

    // Queue Push for ADMIN_ONLY (assuming this cron is ADMIN_ONLY)
    const adminEmail = process.env.ADMIN_EMAIL;
    if (recipient === adminEmail) {
      // Find admin user ID using auth.admin method
      let adminUserId: string | null = null;
      let adminUserError: any = null;

      try {
        const { data: listUserData, error: listUserError } =
          await serviceClient.auth.admin.listUsers({
            page: 1,
            perPage: 100000,
          }); // FIXME! Fetch first 100000, adjust if needed

        if (listUserError) throw listUserError;

        const foundUser = listUserData.users.find(
          (user) => user.email === adminEmail
        );
        if (foundUser) {
          adminUserId = foundUser.id;
        } else {
          adminUserError = new Error("Admin user not found in list");
        }
      } catch (err) {
        adminUserError = err;
      }

      if (adminUserError || !adminUserId) {
        console.error(
          `Could not find admin user ID for email ${adminEmail}:`,
          adminUserError?.message || "Admin user not found"
        );
      } else {
        // adminUserId is valid here
        // Use a concise text version for push body
        const pushPayload: PushPayload = {
          title: subject as string,
          body: text.substring(0, 150) + (text.length > 150 ? "..." : ""), // Limit body length
          // url: Optional URL if relevant, maybe link to filmladder.nl?
        };
        // Use serviceClient directly to insert push item
        await serviceClient
          .from("service_queue")
          .insert(getPushServiceQueueItem(adminUserId, pushPayload));
        console.log(`Queued ADMIN_ONLY push notification for ${adminEmail}`);
      }
    }
  }
};

//
interface Showtime {
  time: string;
  ticketUrl?: string;
}

interface MovieDay {
  name: string;
  // shortName: string;
  showtimes: Showtime[];
}

interface Movie {
  title: string;
  posterUrl?: string;
  rating?: string;
  days: MovieDay[];
  movieUrl?: string;
  imdbUrl?: string;
}

interface Cinema {
  name: string;
  movies: Movie[];
  cinemaUrl?: string;
}

export const scrapeFilmladderHtml = (html: string): Cinema[] => {
  const $ = cheerio.load(html);

  const cinemas = $(".cinema")
    .map((_, cinemaEl) => {
      const cinemaNameEl = $(cinemaEl).find(".cinema-name");
      const name = cinemaNameEl.find("h3").text().trim();
      let cinemaUrl = cinemaNameEl.find("a").attr("href");
      if (cinemaUrl && !cinemaUrl.startsWith("http")) {
        cinemaUrl = `https://www.filmladder.nl${cinemaUrl}`;
      }

      // Check if cinema has no movies
      const noMoviesMessage = $(cinemaEl).find(".movies h4").text().trim();
      if (
        noMoviesMessage === "Momenteel heeft deze bioscoop geen voorstellingen"
      ) {
        return {
          name,
          movies: [],
          cinemaUrl,
        };
      }

      const movies = $(cinemaEl)
        .find(".movies .hall")
        .map((_, movieEl) => {
          const movieLinkEl = $(movieEl).find("h4 a.movie-link");
          const title = movieLinkEl.text().trim();
          let movieUrl = movieLinkEl.attr("href");
          if (movieUrl && !movieUrl.startsWith("http")) {
            movieUrl = `https://www.filmladder.nl${movieUrl}`;
          }
          const posterUrl = $(movieEl).find("img.poster").attr("data-src");
          const rating = $(movieEl)
            .find(".star-rating .movie-link")
            .text()
            .trim()
            .replace("★", "");
          const imdbUrl = $(movieEl).find("a[href*='imdb.com']").attr("href");

          const days = $(movieEl)
            .find(".week .day")
            .map((_, dayEl) => {
              const name = $(dayEl).find(".name.full").text().trim();
              // const shortName = $(dayEl).find(".name.short").text().trim();

              const showtimes = $(dayEl)
                .find("[itemprop='startDate']")
                .map((_, timeEl) => {
                  const time = $(timeEl).text().trim();
                  let ticketUrl = $(timeEl).find("a.ticket").attr("href");
                  if (ticketUrl && !ticketUrl.startsWith("http")) {
                    ticketUrl = `https://www.filmladder.nl${ticketUrl}`;
                  }

                  return {
                    time,
                    ticketUrl,
                  };
                })
                .get();

              return {
                name,
                // shortName,
                showtimes,
              };
            })
            .get();

          // TODO: name convert: vandaag -> Thursday, January 29th 2025

          return {
            title,
            posterUrl,
            rating,
            days,
            movieUrl,
            imdbUrl,
          };
        })
        .get();

      return {
        name,
        movies,
        cinemaUrl,
      };
    })
    .get();

  return cinemas;
};

export const scrapeFilmladderCity = async (city: string) => {
  const url = `https://www.filmladder.nl/${city.toLowerCase()}/bioscopen`;

  try {
    const response = await fetch(url);
    const html = await response.text();
    return scrapeFilmladderHtml(html);
  } catch (error) {
    console.error(`Error scraping ${city}:`, error);
    return [];
  }
};

// earliestScreening in format "hh:mm"
const generateEmail = (
  cinemas: Cinema[],
  city: string,
  minimumScore: number,
  earliestScreening: string
) => {
  const [earliestHour, earliestMinute] = earliestScreening
    .split(":")
    .map(Number);
  const filteredCinemas = cinemas
    .map((cinema) => ({
      ...cinema,
      movies: cinema.movies.filter((movie) => {
        const rating = parseFloat(movie.rating || "0");
        return rating >= minimumScore;
      }),
    }))
    .map((cinema) => ({
      ...cinema,
      movies: cinema.movies
        .map((movie) => ({
          ...movie,
          days: movie.days
            .map((day) => ({
              ...day,
              showtimes: day.showtimes.filter((showtime) => {
                const [hour, minute] = showtime.time.split(":").map(Number);
                return hour * 60 + minute >= earliestHour * 60 + earliestMinute;
              }),
            }))
            .filter((day) => day.showtimes.length > 0),
        }))
        .filter((movie) => movie.days.length > 0),
    }))
    .filter((cinema) =>
      cinema.movies.some((movie) =>
        movie.days.some((day) => day.showtimes.length > 0)
      )
    );

  if (filteredCinemas.length === 0) {
    const text = `No movies found with a minimum score of ${minimumScore}.`;
    return {
      html: `<p>${text}</p>`,
      text,
    };
  }

  // Generate text version
  const text =
    ` Movies in ${city} with score >= ${minimumScore} and start >= ${earliestScreening}\n\n` +
    filteredCinemas
      .map(
        (cinema) =>
          `${cinema.name}:\n` +
          cinema.movies
            .map(
              (movie) =>
                `  ${movie.title} (${movie.rating}★)\n    ` +
                movie.days
                  .map(
                    (day) =>
                      `${day.name}: ${day.showtimes
                        .map((st) => st.time)
                        .join(", ")}`
                  )
                  .join("\n    ")
            )
            .join("\n")
      )
      .join("\n\n");

  // Generate HTML version
  const html = `
  <div style="font-family: Arial, sans-serif; margin: 0 auto;">
    <h1 style="color: #333; margin-bottom: 1rem;">
       Movies in ${city} with score >= ${minimumScore} and start >= ${earliestScreening}
    </h1>
    ${filteredCinemas
      .map(
        (cinema) => `
      <h2 style="color: #333; margin-bottom: 0.5rem;">
        ${
          cinema.cinemaUrl
            ? `<a href="${cinema.cinemaUrl}" style="color: inherit; text-decoration: none;">`
            : ""
        }
        ${cinema.name}
        ${cinema.cinemaUrl ? `</a>` : ""}
      </h2>
      ${cinema.movies
        .map(
          (movie) => `
        <div style="margin-bottom: 1.5rem;">
          <h3 style="color: #555; margin: 0.5rem 0; padding-left: 1.0rem;">
            ${
              movie.movieUrl
                ? `<a href="${movie.movieUrl}" style="color: inherit; text-decoration: none;">`
                : ""
            }
            ${movie.title}
            ${movie.movieUrl ? `</a>` : ""}
            <span style="color: #888;">(${
              movie.imdbUrl || movie.movieUrl
                ? `<a href="${
                    movie.imdbUrl || movie.movieUrl
                  }" style="color: inherit;">`
                : ""
            }${movie.rating}★${
            movie.imdbUrl || movie.movieUrl ? `</a>` : ""
          })</span>
          </h3>
          ${movie.days
            .map(
              (day) => `
            <div style="margin: 0.5rem 0;">
              <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; padding-left: 2.0rem;">
                <strong style="margin-right: 0.5rem;">${day.name}:</strong>
                ${day.showtimes
                  .map(
                    (st) => `
                  <a href="${st.ticketUrl || "#"}">
                    ${st.time}
                  </a>
                `
                  )
                  .join("")}
              </div>
            </div>
          `
            )
            .join("")}
        </div>
      `
        )
        .join("")}
      `
      )
      .join("")}
  </div>
`;

  return { html, text };
};

//
