import * as cheerio from "cheerio";

import { CronjobFunctionParams } from "@/lib/task-handlers/cronjobs";
import { addToServiceQueue, type MailOptions } from "@/lib/notify";

export const CronjobFilmladder = async (params: CronjobFunctionParams) => {
  const [from, subject, city, minimumScore, earliestScreening, recipients] =
    params;

  const cinemas = await scrapeFilmladderCity(city as string);
  // console.log(JSON.stringify(cinemas, null, 2));

  const { html, text } = generateEmail(
    cinemas,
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

    await addToServiceQueue(mailOptions);
  }
};

//
interface Showtime {
  time: string;
  ticketUrl?: string;
}

interface MovieDay {
  name: string;
  shortName: string;
  showtimes: Showtime[];
}

interface Movie {
  title: string;
  posterUrl?: string;
  rating?: string;
  days: MovieDay[];
}

interface Cinema {
  name: string;
  movies: Movie[];
}

export const scrapeFilmladderHtml = (html: string): Cinema[] => {
  const $ = cheerio.load(html);

  const cinemas = $(".cinema")
    .map((_, cinemaEl) => {
      const name = $(cinemaEl).find(".cinema-name h3").text().trim();

      // Check if cinema has no movies
      const noMoviesMessage = $(cinemaEl).find(".movies h4").text().trim();
      if (
        noMoviesMessage === "Momenteel heeft deze bioscoop geen voorstellingen"
      ) {
        return {
          name,
          movies: [],
        };
      }

      const movies = $(cinemaEl)
        .find(".movies .hall")
        .map((_, movieEl) => {
          const title = $(movieEl).find("h4 .movie-link").text().trim();
          const posterUrl = $(movieEl).find("img.poster").attr("data-src");
          const rating = $(movieEl)
            .find(".star-rating .movie-link")
            .text()
            .trim()
            .replace("★", "");

          const days = $(movieEl)
            .find(".week .day")
            .map((_, dayEl) => {
              const name = $(dayEl).find(".name.full").text().trim();
              const shortName = $(dayEl).find(".name.short").text().trim();

              const showtimes = $(dayEl)
                .find("[itemprop='startDate']")
                .map((_, timeEl) => {
                  const time = $(timeEl).text().trim();
                  const ticketUrl = $(timeEl).find("a.ticket").attr("href");

                  return {
                    time,
                    ticketUrl,
                  };
                })
                .get();

              return {
                name,
                shortName,
                showtimes,
              };
            })
            .get();

          return {
            title,
            posterUrl,
            rating,
            days,
          };
        })
        .get();

      return {
        name,
        movies,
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
    `Summary of movies with minimum score of ${minimumScore} and earliest screening time of ${earliestScreening}\n\n` +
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
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
    <h1 style="color: #333; margin-bottom: 1rem;">
      Summary of movies with minimum score of ${minimumScore} and earliest screening time of ${earliestScreening}
    </h1>
    ${filteredCinemas
      .map(
        (cinema) => `
      <h2 style="color: #333; margin-bottom: 0.5rem;">${cinema.name}</h2>
      ${cinema.movies
        .map(
          (movie) => `
        <div style="margin-bottom: 1.5rem;">
          <h3 style="color: #555; margin: 0.5rem 0;">
            ${movie.title} <span style="color: #888;">(${movie.rating}★)</span>
          </h3>
          ${movie.days
            .map(
              (day) => `
            <div style="margin: 0.5rem 0;">
              <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                <strong style="margin-right: 0.5rem;">${day.name}:</strong>
                ${day.showtimes
                  .map(
                    (st) => `
                  <a href="${st.ticketUrl || "#"}" 
                     style="display: inline-block; 
                            padding: 0.25rem 0.5rem; 
                            background-color: #f0f0f0; 
                            border-radius: 4px; 
                            text-decoration: none; 
                            color: #333;">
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
