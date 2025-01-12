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
      <br /> © {currentYear} BeWater
    </>
  );
}
