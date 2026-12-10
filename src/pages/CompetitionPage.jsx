import { Link, useParams } from 'react-router-dom'
import { competitions, esportsTournaments } from '../data/sportsData.js'
import { findCompetition, matchesForSport, slugify, teams } from '../data/pageData.js'
import { CompetitionCards, DemoNotice, PageIntro, PageTabs, RouteMatchGrid, RouteSection, TeamCards } from '../components/PageComponents.jsx'
import NotFoundPage from './NotFoundPage.jsx'

function CompetitionIndexPage() {
  const bySport = competitions.reduce((groups, competition) => ({ ...groups, [competition.sport]: [...(groups[competition.sport] || []), competition] }), {})
  return <div className="page-container route-page"><PageIntro eyebrow="FOLLOW THE BIG STAGES" title="Competitions" detail="Browse the competitions represented in ATHLIVO’s local demo schedule." /><DemoNotice />{Object.entries(bySport).map(([sport, items]) => <RouteSection key={sport} eyebrow={`${sport.toUpperCase()} · DEMO`} title={`${sport} competitions`}><CompetitionCards items={items} /></RouteSection>)}</div>
}

function CompetitionPage() {
  const { competitionSlug } = useParams()
  const competition = findCompetition(competitionSlug)
  if (!competition) return <NotFoundPage />
  const sportData = matchesForSport(competition.sport)
  const hasText = (item) => `${item.competition} ${item.home?.name || ''} ${item.away?.name || ''}`.toLowerCase().includes(competition.name.toLowerCase())
  const live = sportData.live.filter(hasText)
  const fixtures = sportData.fixtures.filter(hasText)
  const results = sportData.results.filter(hasText)
  const competitionTeams = teams.filter((team) => team.sport === competition.sport)
  const esportsEvents = competition.sport === 'Esports' ? esportsTournaments : []

  return <div className="page-container route-page">
    <PageIntro eyebrow={`${competition.sport.toUpperCase()} COMPETITION · DEMO`} title={competition.name} detail={`${competition.subtitle}. A local, illustrative competition page with demo fixtures and profiles.`} action={<Link className="button button-secondary" to={`/sports/${slugify(competition.sport === 'F1' ? 'Formula 1' : competition.sport)}`}>View {competition.sport}</Link>} />
    <DemoNotice />
    <PageTabs tabs={[{ id: 'competition-overview', label: 'Overview' }, { id: 'competition-live', label: 'Live' }, { id: 'competition-fixtures', label: 'Fixtures' }, { id: 'competition-results', label: 'Results' }, { id: 'competition-teams', label: 'Teams' }]} />
    <section className="entity-overview" id="competition-overview"><span className="summary-demo">DEMO COMPETITION</span><p>This page contains illustrative entries only. Competition details, match states and results are not official data.</p>{esportsEvents.length > 0 && <div className="tournament-chip-list">{esportsEvents.map((event) => <Link key={event.id} to={`/matches/${event.id}`}>{event.title} · DEMO</Link>)}</div>}</section>
    <RouteSection id="competition-live" eyebrow="HAPPENING NOW · DEMO" title="Live format"> <RouteMatchGrid items={live} variant="live" /></RouteSection>
    <RouteSection id="competition-fixtures" eyebrow="UP NEXT · DEMO" title="Upcoming fixtures"><RouteMatchGrid items={fixtures} variant="fixture" /></RouteSection>
    <RouteSection id="competition-results" eyebrow="COMPLETED · DEMO" title="Recent results"><RouteMatchGrid items={results} variant="result" /></RouteSection>
    <RouteSection id="competition-teams" eyebrow="PARTICIPANTS · DEMO" title="Teams & athletes"><TeamCards items={competitionTeams} /></RouteSection>
  </div>
}

export { CompetitionIndexPage, CompetitionPage }
