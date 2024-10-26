import { Competition } from "@/types/Competition";
import { scraper as aidaScraper } from "../scrapers/aida";
import { scraper as cmasScraper } from "../scrapers/cmas";

const ALLOWED_ORGANIZATIONS = ["aida", "cmas", "all"];

const main = async (organization: string) => {
  if (!ALLOWED_ORGANIZATIONS.includes(organization))
    return console.error(
      `error: organization ${organization} not in ${ALLOWED_ORGANIZATIONS.join(
        "/"
      )}`
    );

  const competitions: Competition[] = [];

  if (["aida", "all"].includes(organization)) await aidaScraper(competitions);
  if (["cmas", "all"].includes(organization)) await aidaScraper(competitions);

  console.log(JSON.stringify(competitions, null, 2));
};

const organization = process.argv[2] || "all";
main(organization);
