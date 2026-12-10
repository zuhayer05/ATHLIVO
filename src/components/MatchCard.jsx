import Icon from './Icon.jsx'
import { Link } from 'react-router-dom'

function TeamLine({ team, score, winner }) {
  return <div className={`team-line ${winner ? 'team-winner' : ''}`}><span className={`team-mark tone-${team.tone}`}>{team.short}</span><span className="team-name">{team.name}</span>{score !== undefined && <strong className="team-score">{score}</strong>}</div>
}

function MatchCard({ match, variant }) {
  const to = `/matches/${match.id}`
  if (variant === 'result') return <Link className="match-card-link result-link" to={to} aria-label={`Demo result: ${match.home.name} vs ${match.away.name}`}><article className="result-row"><div className="result-sport"><span className={`team-mark tone-${match.home.tone}`}>{match.home.short}</span><span>{match.sport}</span></div><div className="result-match"><TeamLine team={match.home} score={match.homeScore} winner={Number.parseInt(match.homeScore, 10) > Number.parseInt(match.awayScore, 10)} /><TeamLine team={match.away} score={match.awayScore} winner={Number.parseInt(match.awayScore, 10) > Number.parseInt(match.homeScore, 10)} /></div><div className="result-competition"><span>{match.competition}</span><small>{match.venue}</small></div><div className="result-status"><strong>{match.status}</strong><span>{match.detail}</span></div></article></Link>
  if (variant === 'fixture') return <Link className="match-card-link" to={to} aria-label={`Demo fixture: ${match.home.name} vs ${match.away.name}`}><article className="fixture-card"><div className="fixture-top"><span className="fixture-sport">{match.sport}</span><span className="fixture-demo">DEMO FIXTURE</span></div><div className="fixture-time"><Icon name="calendar" size={15} /> {match.status}</div><div className="fixture-teams"><TeamLine team={match.home} /><span className="versus">VS</span><TeamLine team={match.away} /></div><div className="fixture-bottom"><span>{match.competition}</span><span>{match.venue}</span></div></article></Link>
  return <Link className="match-card-link" to={to} aria-label={`Demo match: ${match.home.name} vs ${match.away.name}`}><article className="live-card"><div className="live-card-top"><span className="live-demo"><span className="demo-live-dot" /> DEMO · LIVE FORMAT</span><span className="live-sport">{match.sport}</span></div><div className="live-match-status"><span>{match.competition}</span><strong>{match.status}</strong></div><div className="live-teams"><TeamLine team={match.home} score={match.homeScore} winner={Number.parseInt(match.homeScore, 10) > Number.parseInt(match.awayScore, 10)} /><TeamLine team={match.away} score={match.awayScore} winner={Number.parseInt(match.awayScore, 10) > Number.parseInt(match.homeScore, 10)} /></div><div className="live-card-footer"><span><Icon name="globe" size={13} /> {match.venue}</span><span>{match.detail}</span></div></article></Link>
}

export default MatchCard
