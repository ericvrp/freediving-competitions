import { fetchAidaCalendar } from "@/scrapers/aida";

const year = process.argv[2] || "";
const month = process.argv[3] || "";
fetchAidaCalendar(year, month).then(console.log);
