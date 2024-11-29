import { Mail } from "lucide-react";

export default function ContactPage() {
  const currentYear = new Date().getFullYear();

  return (
    <>
      You can contact me about this Freediving Competitions site at{" "}
      <a href="mailto:info@be-water.nl" className="hover:underline">
        info@be-water.nl
      </a>
      <br />
      <br /> © {currentYear} by Eric van Riet Paap. All rights reserved.
    </>
  );
}
