import { Link, useParams } from 'react-router-dom'
import { fixtures, liveMatches, recentResults } from '../data/sportsData.js'
import { findTeam, linkForSport, slugify } from '../data/pageData.js'
import { DemoNotice, EntityMeta, PageIntro, RouteMatchGrid, RouteSection } from '../components/PageComponents.jsx'
import NotFoundPage from './NotFoundPage.jsx'

function TeamPage() {
  const { teamSlug } = useParams()
  const team = findTeam(teamSlug)
  if (!team) return <NotFoundPage />
  const includesTeam = (match) => match.home.name === team.name || match.away.name === team.name
  const relatedLive = liveMatches.filter(includesTeam)
  const relatedFixtures = fixtures.filter(includesTeam)
  const relatedResults = recentResults.filter(includesTeam)
  const totalRelated = relatedLive.length + relatedFixtures.length + relatedResults.length
  const sportLabel = team.sport === 'F1' ? 'Formula 1' : team.sport

  return <div className="page-container route-page">
    <PageIntro eyebrow={`${sportLabel.toUpperCase()} PROFILE`} title={team.name} detail="A local demo profile. ATHLIVO does not claim this is an official team or athlete page." action={<Link className="button button-secondary" to={linkForSport(team.sport)}>Back to {sportLabel}</Link>} />
    <DemoNotice />
    <section className="profile-panel"><div className={`team-mark profile-mark tone-${team.tone}`}>{team.short}</div><div><span className="summary-demo">DEMO PROFILE</span><h2>{team.name}</h2><p>Illustrative {sportLabel} profile and match listing. No official roster, standings or statistics are included.</p></div></section>
    <EntityMeta items={[["Sport", sportLabel], ["Profile", "Demo entry"], ["Match entries", `${totalRelated} illustrative`]]} />
    <RouteSection eyebrow="HAPPENING NOW · DEMO" title="Live format"><RouteMatchGrid items={relatedLive} variant="live" /></RouteSection>
    <RouteSection eyebrow="UP NEXT · DEMO" title="Upcoming fixtures"><RouteMatchGrid items={relatedFixtures} variant="fixture" /></RouteSection>
    <RouteSection eyebrow="COMPLETED · DEMO" title="Recent results"><RouteMatchGrid items={relatedResults} variant="result" /></RouteSection>
    <div className="route-footer-link"><Link to={`/sports/${slugify(sportLabel)}`}>Explore more {sportLabel} teams →</Link></div>
  </div>
}

export default TeamPage
