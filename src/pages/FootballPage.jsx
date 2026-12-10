import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getFootballData } from '../services/footballClient.js'
import { PageIntro, PageTabs, RouteSection } from '../components/PageComponents.jsx'

function dateTime(value) {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

function SourceLine({ payload }) {
  if (!payload) return null
  return <><p className="f1-source football-source">FOOTBALL-DATA.ORG · {payload.freshness === 'stale' ? 'STALE CACHED REAL DATA' : 'DELAYED REAL DATA'} · Fetched {dateTime(payload.fetchedAt)}{payload.providerUpdatedAt ? ` · Provider updated ${dateTime(payload.providerUpdatedAt)}` : ''}</p>{payload.warning?.retryAfterSeconds ? <p className="football-season-note" role="status">Provider rate limit reached. Showing stale data; retry after about {payload.warning.retryAfterSeconds} seconds.</p> : null}</>
}

function MatchCard({ match }) {
  const finished = match.status === 'FINISHED'
  const scoreAvailable = match.score.home !== null && match.score.away !== null
  return <article className="football-match-card">
    <div className="football-match-meta"><span>{match.competition.name} · {match.matchday ? `Matchday ${match.matchday}` : match.stage || 'Fixture'}</span><strong>{finished ? 'FINISHED · DELAYED DATA' : `${match.status} · DELAYED DATA`}</strong></div>
    <div className="football-match-score"><span>{match.home.name}</span><strong>{scoreAvailable ? `${match.score.home} – ${match.score.away}` : 'VS'}</strong><span>{match.away.name}</span></div>
    <div className="football-match-footer"><span>{dateTime(match.utcDate)}</span><span>{match.venue || 'Venue unavailable'}</span><span className="football-real-label">REAL DATA · NOT LIVE</span></div>
  </article>
}

function FootballStates({ state, retry }) {
  if (state.loading) return <p className="f1-state" role="status">Loading delayed Football data…</p>
  if (state.error) return <div className="f1-state f1-state-error" role="alert"><span>{state.error}{state.retryAfterSeconds ? ` Retry in about ${state.retryAfterSeconds} seconds.` : ''}</span><button type="button" disabled={Boolean(state.retryAfterSeconds)} onClick={retry}>Retry</button></div>
  return null
}

export default function FootballPage({ query = '' }) {
  const [competitionCode, setCompetitionCode] = useState('PL')
  const [state, setState] = useState({ loading: true, data: null, error: null, retryAfterSeconds: null })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!state.retryAfterSeconds) return undefined
    const timer = setTimeout(() => setState((current) => ({ ...current, retryAfterSeconds: Math.max(0, current.retryAfterSeconds - 1) })), 1000)
    return () => clearTimeout(timer)
  }, [state.retryAfterSeconds])
  useEffect(() => {
    let active = true
    setState({ loading: true, data: null, error: null, retryAfterSeconds: null })
    getFootballData({ competition: competitionCode }).then((data) => {
      if (active) setState({ loading: false, data, error: null, retryAfterSeconds: null })
    }).catch((error) => {
      if (active) setState({ loading: false, data: null, error: error.message, retryAfterSeconds: error.retryAfterSeconds })
    })
    return () => { active = false }
  }, [competitionCode, attempt])

  const data = state.data
  const text = query.trim().toLowerCase()
  const matches = useMemo(() => (data?.matches.items || []).filter((item) => !text || `${item.home.name} ${item.away.name} ${item.competition.name} ${item.status}`.toLowerCase().includes(text)), [data, text])
  const results = matches.filter((item) => item.status === 'FINISHED')
  const fixtures = matches.filter((item) => item.status !== 'FINISHED')

  return <div className="page-container route-page football-page">
    <div id="overview"><PageIntro eyebrow="FOOTBALL · FOOTBALL-DATA.ORG" title="Football" detail="Competition schedules, delayed scores, recent results and league tables from the provider’s free plan." /></div>
    <div className="f1-data-notice" role="note"><span>DELAYED DATA · NOT A LIVE SCORE SERVICE</span><p>Free-plan scores and schedules are delayed. Match status and score data are never presented as live. Other sports and homepage demo cards remain labeled demo data.</p></div>
    <PageTabs tabs={[{ id: 'overview', label: 'Overview' }, { id: 'football-competitions', label: 'Competitions' }, { id: 'football-fixtures', label: 'Fixtures' }, { id: 'football-results', label: 'Results' }, { id: 'football-standings', label: 'Standings' }]} />
    <RouteSection id="football-competitions" eyebrow="FREE PLAN · 12 COMPETITIONS" title="Available competitions" detail="Only competitions included in the football-data.org free plan are shown.">
      <FootballStates state={state} retry={() => setAttempt((value) => value + 1)} />
      {data && <><SourceLine payload={data.competitions} /><label className="football-select-label">Competition<select value={competitionCode} onChange={(event) => setCompetitionCode(event.target.value)}>{data.competitions.items.map((item) => <option key={item.code} value={item.code}>{item.name} · {item.area}</option>)}</select></label><p className="football-season-note">Scores and schedules are delayed under the free plan. No live match feed is available.</p></>}
    </RouteSection>
    {data && !state.loading && <>
      <RouteSection id="football-fixtures" eyebrow="FIXTURES · DELAYED DATA" title="Fixtures" detail={`Bounded match window: ${data.dateFrom} to ${data.dateTo}.`}>
        <SourceLine payload={data.matches} />
        {fixtures.length ? <div className="football-match-list">{fixtures.map((item) => <MatchCard key={item.id} match={item} />)}</div> : <p className="route-empty">No scheduled matches are available in this date window.</p>}
      </RouteSection>
      <RouteSection id="football-results" eyebrow="COMPLETED · DELAYED DATA" title="Recent results" detail="Completed scores are provider data and may be delayed; they are not live scores.">
        <SourceLine payload={data.matches} />
        {results.length ? <div className="football-match-list">{results.map((item) => <MatchCard key={item.id} match={item} />)}</div> : <p className="route-empty">No completed matches are available in this date window.</p>}
      </RouteSection>
      <RouteSection id="football-standings" eyebrow="LEAGUE TABLE · PROVIDER DATA" title="Standings" detail="Standings are requested only for supported league competitions.">
        {data.standings ? <><SourceLine payload={data.standings} />{data.standings.items.length ? <div className="f1-table-wrap"><table className="f1-table"><thead><tr><th>Pos</th><th>Team</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th></tr></thead><tbody>{data.standings.items.map((row) => <tr key={`${row.type}-${row.position}-${row.team.id}`}><td>{row.position}</td><td><strong>{row.team.name}</strong></td><td>{row.played ?? '—'}</td><td>{row.won ?? '—'}</td><td>{row.draw ?? '—'}</td><td>{row.lost ?? '—'}</td><td>{row.goalDifference ?? '—'}</td><td>{row.points ?? '—'}</td></tr>)}</tbody></table></div> : <p className="route-empty">No standings are available from this competition.</p>}</> : <p className="route-empty">This cup competition does not provide league standings.</p>}
      </RouteSection>
    </>}
    <div className="route-footer-link"><Link to="/scores">Browse demo scores from other sports →</Link></div>
  </div>
}
