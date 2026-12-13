type Props = { eyebrow: string; title: string; note?: string; number?: string };
export default function SectionHeading({ eyebrow, title, note, number }: Props) {
  return <div className="section-heading">
    <div><p className="eyebrow">{number ? `${number} / ` : ''}{eyebrow}</p><h2 className="display-font">{title}</h2></div>
    {note && <p className="section-note">{note}</p>}
  </div>;
}
