export function SectionHeading({
  eyebrow,
  title,
  note,
  className = '',
}: {
  eyebrow?: string;
  title: string;
  note?: string;
  className?: string;
}) {
  return (
    <div className={`section-head ${className}`.trim()}>
      <div>
        {eyebrow && <span>{eyebrow}</span>}
        <h2>{title}</h2>
      </div>
      {note && <em>{note}</em>}
    </div>
  );
}
