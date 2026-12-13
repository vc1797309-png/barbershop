export default function RouteIntro({ eyebrow, title, copy }: { eyebrow: string; title: string; copy: string }) {
  return <header className="route-intro reveal"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><div className="gold-rule" /><p>{copy}</p></header>;
}
