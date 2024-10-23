import { scraper } from "../scrapers";

const main = async () => {
  const results = await scraper();
  console.log(results);
};
main();
