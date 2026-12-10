function SectionHeading({ eyebrow, title, detail, action }) {
  return <div className="section-heading"><div><span className="section-eyebrow">{eyebrow}</span><h2>{title}</h2><p>{detail}</p></div>{action && <div className="section-action">{action}</div>}</div>
}

export default SectionHeading
