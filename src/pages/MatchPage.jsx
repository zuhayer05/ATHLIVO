import { Link, useParams } from 'react-router-dom'
import { competitions, esportsTournaments } from '../data/sportsData.js'
import { findCompetition, findMatch, findTeam, linkForSport, matchesForSport, slugify } from '../data/pageData.js'
import { DemoNotice, PageIntro, RouteMatchGrid } from '../components/PageComponents.jsx'
import NotFoundPage from './NotFoundPage.jsx'

function MatchPage() {
  const { matchId } = useParams()
  const match = findMatch(matchId)
  const tournament = esportsTournaments.find((event) => event.id === matchId)
  if (!match && !tournament) return <NotFoundPage />
  const eventSport = match?.sport || 'Esports'
  const displaySport = eventSport === 'F1' ? 'Formula 1' : eventSport
  const related = matchesForSport(eventSport)
  const competition = findCompetition(match?.competition || (eventSport === 'Esports' ? 'Champions Circuit' : '')) || competitions.find((item) => item.sport === eventSport)
  const matchedTeams = match ? [match.home, match.away].map((team) => ({ ...team, profile: findTeam(slugify(team.name)) })) : []

  return <div className="page-container route-page">
    <PageIntro eyebrow={`${displaySport.toUpperCase()} MATCH CENTRE · DEMO`} title={tournament?.title || `${match.home.name} vs ${match.away.name}`} detail="Match and tournament details use local illustrative data. This page is not connected to live results." action={<Link className="button button-secondary" to={linkForSport(eventSport)}>Explore {displaySport}</Link>} />
    <DemoNotice />
    <section className="match-detail-panel"><div className="match-detail-status"><span>DEMO MATCH DETAILS</span><strong>{tournament ? `${tournament.status} · ${tournament.date}` : match.status}</strong></div>{tournament ? <><h2>{tournament.game}</h2><p>{tournament.teams} demo teams · {tournament.prize}</p></> : <div className="match-scoreboard"><Link to={matchedTeams[0].profile ? `/teams/${matchedTeams[0].profile.id}` : linkForSport(eventSport)}><span className={`team-mark tone-${match.home.tone}`}>{match.home.short}</span><strong>{match.home.name}</strong></Link><div><span>DEMO</span>{match.homeScore !== undefined ? <strong>{match.homeScore} <i>–</i> {match.awayScore}</strong> : <strong>VS</strong>}<small>{match.detail}</small></div><Link to={matchedTeams[1].profile ? `/teams/${matchedTeams[1].profile.id}` : linkForSport(eventSport)}><span className={`team-mark tone-${match.away.tone}`}>{match.away.short}</span><strong>{match.away.name}</strong></Link></div>}
      <dl className="match-meta-list"><div><dt>Sport</dt><dd>{displaySport}</dd></div><div><dt>Competition</dt><dd>{competition ? <Link to={`/competitions/${competition.id}`}>{competition.name} · DEMO</Link> : tournament?.title || match.competition}</dd></div><div><dt>Venue</dt><dd>{match?.venue || 'Demo tournament venue'}</dd></div><div><dt>Data status</dt><dd>Illustrative local demo</dd></div></dl>
    </section>
    {matchedTeams.length > 0 && <section className="content-section"><h2 className="route-subtitle">Team & athlete profiles</h2><div className="team-directory">{matchedTeams.map((team) => <Link className="team-directory-card" key={team.name} to={team.profile ? `/teams/${team.profile.id}` : linkForSport(eventSport)}><span className={`team-mark tone-${team.tone}`}>{team.short}</span><span><small>{team.profile ? 'DEMO PROFILE' : 'SPORT PAGE'}</small><strong>{team.name}</strong></span></Link>)}</div></section>}
    <section className="content-section"><h2 className="route-subtitle">More {displaySport} demo entries</h2><RouteMatchGrid items={related.live.filter((item) => item.id !== matchId).slice(0, 3)} variant="live" /></section>
  </div>
}

export default MatchPage
