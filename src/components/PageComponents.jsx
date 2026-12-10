import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import MatchCard from './MatchCard.jsx'
import SectionHeading from './SectionHeading.jsx'
import { linkForSport, sportPages } from '../data/pageData.js'

export function PageIntro({ eyebrow = 'ATHLIVO SPORTS HUB · DEMO', title, detail, action }) {
  return <section className="route-intro"><div><span className="section-eyebrow">{eyebrow}</span><h1>{title}</h1><p>{detail}</p></div>{action}</section>
}

export function DemoNotice() {
  return <div className="demo-notice route-demo-notice" role="note"><span className="demo-tag">DEMO DATA</span><span>Schedules, profiles and scores are illustrative examples — they are not live or official results.</span></div>
}

export function PageTabs({ tabs }) {
  return <nav className="page-tabs" aria-label="Page sections">{tabs.map((tab) => <a key={tab.id} href={`#${tab.id}`}>{tab.label}</a>)}</nav>
}

export function RouteSection({ id, eyebrow, title, detail, action, children }) {
  return <section className="content-section route-section" id={id}><SectionHeading eyebrow={eyebrow} title={title} detail={detail} action={action} />{children}</section>
}

export function RouteMatchGrid({ items, variant, empty = 'No demo entries are available for this selection.' }) {
  if (!items.length) return <p className="route-empty">{empty}</p>
  if (variant === 'result') return <div className="results-list">{items.map((match) => <MatchCard key={match.id} match={match} variant={variant} />)}</div>
  return <div className={variant === 'fixture' ? 'fixture-grid' : 'match-grid'}>{items.map((match) => <MatchCard key={match.id} match={match} variant={variant} />)}</div>
}

export function CompetitionCards({ items }) {
  if (!items.length) return <p className="route-empty">No demo competitions are listed for this sport yet.</p>
  return <div className="competition-grid">{items.map((item) => <Link className="competition-card" key={item.id} to={`/competitions/${item.id}`}><span className={`competition-mark mark-${item.mark}`}>{item.short}</span><span className="competition-copy"><strong>{item.name}</strong><small>{item.sport} <i /> {item.subtitle}</small></span><span className="competition-arrow"><Icon name="arrow" size={16} /></span></Link>)}</div>
}

export function TeamCards({ items }) {
  if (!items.length) return <p className="route-empty">No demo teams are listed for this sport yet.</p>
  return <div className="team-directory">{items.map((team) => <Link className="team-directory-card" key={team.id} to={`/teams/${team.id}`}><span className={`team-mark tone-${team.tone}`}>{team.short}</span><span><small>{team.label} · {team.sport.toUpperCase()}</small><strong>{team.name}</strong></span><Icon name="arrow" size={15} /></Link>)}</div>
}

export function SportLinks({ current }) {
  return <nav className="sport-links" aria-label="Browse sport pages">{sportPages.filter((sport) => sport.slug !== current).map((sport) => <Link key={sport.slug} to={linkForSport(sport.name)}>{sport.name}</Link>)}</nav>
}

export function EntityMeta({ items }) {
  return <div className="entity-meta">{items.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
}

export function LinkPill({ to, children }) {
  return <Link className="button button-secondary" to={to}>{children}</Link>
}
