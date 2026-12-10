import { Link, useParams } from 'react-router-dom'
import { competitions as allCompetitions, esportsTournaments } from '../data/sportsData.js'
import { getSportPage, matchesForSport, teams as allTeams } from '../data/pageData.js'
import { CompetitionCards, DemoNotice, PageIntro, PageTabs, RouteMatchGrid, RouteSection, SportLinks, TeamCards } from '../components/PageComponents.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import F1SportPage from './F1SportPage.jsx'
import FootballPage from './FootballPage.jsx'

const sectionTabs = [
  { id: 'overview', label: 'Overview' }, { id: 'sport-live', label: 'Live' }, { id: 'sport-fixtures', label: 'Fixtures' },
  { id: 'sport-results', label: 'Results' }, { id: 'sport-competitions', label: 'Competitions' }, { id: 'sport-teams', label: 'Teams' },
]

function matchesQuery(item, query) {
  return `${item.home?.name || ''} ${item.away?.name || ''} ${item.competition || ''} ${item.title || ''}`.toLowerCase().includes(query.trim().toLowerCase())
}

function SportPage({ query = '' }) {
  const { sportSlug } = useParams()
  const sport = getSportPage(sportSlug)
  if (!sport) return <NotFoundPage />
  if (sport.name === 'Formula 1') return <F1SportPage query={query} />
  if (sport.name === 'Football') return <FootballPage query={query} />
  const data = matchesForSport(sport)
  const tournaments = sport.name === 'Esports' ? esportsTournaments.map((event, index) => ({
    id: event.id,
    sport: 'Esports',
    competition: `${event.title.toUpperCase()} · DEMO`,
    home: allTeams.filter((team) => team.sport === 'Esports')[index % 4],
    away: allTeams.filter((team) => team.sport === 'Esports')[(index + 1) % 4],
    status: `${event.date} · DEMO`,
    detail: `${event.teams} demo teams`,
    venue: 'Demo tournament',
  })) : []
  const live = data.live.filter((item) => matchesQuery(item, query))
  const fixtures = [...data.fixtures, ...tournaments].filter((item) => matchesQuery(item, query))
  const results = data.results.filter((item) => matchesQuery(item, query))
  const competitionItems = allCompetitions.filter((item) => item.sport === (sport.dataSport || sport.name) && item.name.toLowerCase().includes(query.trim().toLowerCase()))
  const sportTeams = data.teams.filter((team) => `${team.name} ${team.sport}`.toLowerCase().includes(query.trim().toLowerCase()))
  const counts = `${live.length} live format · ${fixtures.length} upcoming demo ${fixtures.length === 1 ? 'fixture' : 'fixtures'}`

  return <div className="page-container route-page">
    <div id="overview" className="sport-page-intro"><PageIntro eyebrow={`${sport.name.toUpperCase()} · ATHLIVO DEMO HUB`} title={sport.name} detail={sport.description} /><div className="sport-summary"><span className="summary-demo">DEMO OVERVIEW</span><strong>{counts}</strong><span>Illustrative schedules and profiles</span></div></div>
    <DemoNotice />
    <PageTabs tabs={sectionTabs} />
    <RouteSection id="sport-live" eyebrow="HAPPENING NOW · DEMO" title={`${sport.name} live matches`} detail="Illustrative match states only; this page is not connected to a live feed.">
      <RouteMatchGrid items={live} variant="live" empty={query ? 'No live demo matches match this search.' : 'No live demo matches are listed for this sport right now.'} />
    </RouteSection>
    <RouteSection id="sport-fixtures" eyebrow="PLAN AHEAD" title={`${sport.name} upcoming fixtures`} detail="All dates and fixtures on this page are local demo data.">
      <RouteMatchGrid items={fixtures} variant="fixture" empty={query ? 'No upcoming demo fixtures match this search.' : 'No upcoming demo fixtures are listed for this sport yet.'} />
    </RouteSection>
    <RouteSection id="sport-results" eyebrow="THE FINAL WHISTLE · DEMO" title={`${sport.name} recent results`} detail="Fictional example results, clearly marked for demonstration.">
      <RouteMatchGrid items={results} variant="result" empty={query ? 'No demo results match this search.' : 'No demo results are listed for this sport yet.'} />
    </RouteSection>
    <RouteSection id="sport-competitions" eyebrow="FOLLOW THE BIG STAGES" title={`${sport.name} competitions`} detail="Explore competition pages and their demo schedules.">
      <CompetitionCards items={competitionItems} />
    </RouteSection>
    <RouteSection id="sport-teams" eyebrow="MEET THE LINEUPS" title={`${sport.name} teams & athletes`} detail="Profiles here are illustrative, not official team pages.">
      <TeamCards items={sportTeams} />
    </RouteSection>
    <div className="route-footer-link"><Link to="/scores">Browse all fixtures and results →</Link></div>
    <div className="route-sport-links"><span>MORE SPORTS</span><SportLinks current={sport.slug} /></div>
  </div>
}

export default SportPage
