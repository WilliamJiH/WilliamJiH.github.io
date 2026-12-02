export function SectionHeading({ id, title, detail }: { id: string; title: string; detail?: string }) {
  return (
    <div className="portfolio-heading">
      <h2 id={id}>{title}</h2>
      {detail && <p>{detail}</p>}
    </div>
  );
}
