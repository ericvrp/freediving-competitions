export default function ContactPage() {
  const currentYear = new Date().getFullYear();

  return (
    <>
      <div className="flex space-x-2">
        <span>
          You can contact us (/me/Eric van Riet Paap) about this Freediving
          Competitions site at:
        </span>
        <a
          href="mailto:info@be-water.nl"
          className="hover:underline flex gap-2"
        >
          info@be-water.nl
        </a>
      </div>
      <br />
      <br /> © {currentYear} BeWater
    </>
  );
}
