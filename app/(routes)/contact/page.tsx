import { getDayType } from "@/lib/dayChecker";
import Image from "next/image";

export default function ContactPage() {
  const currentYear = new Date().getFullYear();

  return (
    <>
      You can contact us (/me/Eric van Riet Paap) about this Freediving
      Competitions site at:{" "}
      <a href="mailto:info@be-water.nl" className="hover:underline">
        info@be-water.nl
      </a>
      <br />
      <br />
      <Image
        className="rounded shadow-lg"
        src={`/avatars/author-${getDayType()}.png`}
        alt="Author's avatar"
        width={256}
        height={256}
      />
      <br />© {currentYear} BeWater
    </>
  );
}
