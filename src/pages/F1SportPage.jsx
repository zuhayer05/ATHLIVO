import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getF1Data, F1_RESOURCES } from '../services/sportsClient.js'
import { PageIntro, PageTabs, RouteSection } from '../components/PageComponents.jsx'

const resourceDetails = {
  schedule: ['F1 CALENDAR · JOLPICA', 'Race schedule', 'Scheduled races from the current season. These are calendar entries, not live sessions.'],
  results: ['LATEST CLASSIFICATION · JOLPICA', 'Latest race results', 'Historical race classification from the latest completed event returned by the provider.'],
  'driver-standings': ['CHAMPIONSHIP · JOLPICA', 'Driver standings', 'Season points and wins reported by the provider.'],
  'constructor-standings': ['CHAMPIONSHIP · JOLPICA', 'Constructor standings', 'Season points and wins reported by the provider.'],
}

function DataStatus({ state, onRetry }) {
  if (state.loading) return <p className="f1-state" role="status">Loading Jolpica F1 data…</p>
  if (state.error) return <div className="f1-state f1-state-error" role="alert"><span>{state.error}</span><button type="button" onClick={onRetry}>Retry</button></div>
  if (state.payload?.stale) return <p className="f1-state f1-state-stale" role="status">Showing cached F1 data because the provider could not be reached. Fetched {formatDateTime(state.payload.fetchedAt)}.</p>
  return null
}

function SourceLine({ payload }) {
  if (!payload) return null
  const freshnessLabel = payload.freshness === 'stale' ? 'STALE CACHED REAL DATA' : 'FRESH REAL DATA'
  return <p className="f1-source">JOLPICA F1 API · {payload.isDemo ? 'DEMO' : freshnessLabel} · Fetched {formatDateTime(payload.fetchedAt)}{payload.providerUpdatedAt ? ` · Provider updated ${formatDateTime(payload.providerUpdatedAt)}` : ''}</p>
}

function formatDateTime(value) {
  if (!value) return 'time unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'time unavailable' : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

export function F1Section({ resource, data, query = '', onRetry = () => {} }) {
  const [eyebrow, title, detail] = resourceDetails[resource]
  const state = data[resource]
  const payload = state?.payload
  const normalizedQuery = query.trim().toLowerCase()
  const items = useMemo(() => (payload?.items || []).filter((item) => {
    if (!normalizedQuery) return true
    return JSON.stringify(item).toLowerCase().includes(normalizedQuery)
  }), [payload, normalizedQuery])
  const upcoming = resource === 'schedule'
    ? items.filter((item) => item.status === 'scheduled' && (!item.startAt || new Date(item.startAt).getTime() >= Date.now()))
    : items

  return <RouteSection id={`f1-${resource}`} eyebrow={eyebrow} title={title} detail={detail}>
    <DataStatus state={state || { loading: true }} onRetry={onRetry} />
    {!state?.loading && !state?.error && <>
      <SourceLine payload={payload} />
      {resource.includes('standings') && payload?.items?.length > 0
        ? <div className="f1-table-wrap"><table className="f1-table"><thead><tr><th>Pos</th><th>{resource.startsWith('driver') ? 'Driver' : 'Constructor'}</th><th>Points</th><th>Wins</th></tr></thead><tbody>{items.map((row) => <tr key={`${row.position}-${row.name}`}><td>{row.position}</td><td><strong>{row.name}</strong>{row.constructors?.length > 0 && <small>{row.constructors.join(', ')}</small>}</td><td>{row.points}</td><td>{row.wins}</td></tr>)}</tbody></table></div>
        : null}
      {resource === 'schedule' && upcoming.length > 0 && <div className="f1-race-grid">{upcoming.map((race) => <article className="f1-race-card" key={race.id}><span className="f1-race-round">ROUND {race.round} · SCHEDULED</span><h3>{race.name}</h3><p>{race.circuit}</p><p>{race.location || 'Location unavailable'}</p><strong>{race.startAt ? formatDateTime(race.startAt) : race.date}</strong></article>)}</div>}
      {resource === 'results' && items.map((race) => <article className="f1-result-card" key={race.id}><div><span className="f1-race-round">ROUND {race.round} · COMPLETED</span><h3>{race.name}</h3><p>{race.circuit} · {race.date || 'Date unavailable'}</p></div><ol>{race.results.slice(0, 10).map((result) => <li key={`${result.position}-${result.driver}`}><b>{result.position}</b><span>{result.driver}<small>{result.constructor}</small></span><strong>{result.time || result.status || '—'}</strong></li>)}</ol></article>)}
      {!payload?.items?.length && <p className="route-empty">No {resource === 'schedule' ? 'race schedule' : resource === 'results' ? 'race results' : 'standings'} are available from Jolpica for this selection.</p>}
      {payload?.items?.length > 0 && normalizedQuery && (resource === 'schedule' ? upcoming.length : items.length) === 0 && <p className="route-empty">No F1 data matches “{query}”.</p>}
      {resource === 'schedule' && payload?.items?.length > 0 && !normalizedQuery && upcoming.length === 0 && <p className="route-empty">No upcoming races are scheduled in the current season. Past calendar dates are not shown as live events.</p>}
    </>}
  </RouteSection>
}

export default function F1SportPage({ query = '' }) {
  const [data, setData] = useState(() => Object.fromEntries(F1_RESOURCES.map((resource) => [resource, { loading: true, payload: null, error: null }])))
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setData(Object.fromEntries(F1_RESOURCES.map((resource) => [resource, { loading: true, payload: null, error: null }])))
    getF1Data().then((payloads) => {
      if (!active) return
      setData(Object.fromEntries(F1_RESOURCES.map((resource) => [resource, { loading: false, payload: payloads[resource], error: null }])))
    }).catch((error) => {
      if (!active) return
      setData(Object.fromEntries(F1_RESOURCES.map((resource) => [resource, { loading: false, payload: null, error: error.message }])))
    })
    return () => { active = false }
  }, [attempt])

  return <div className="page-container route-page f1-page">
    <div id="overview"><PageIntro eyebrow="FORMULA 1 · JOLPICA DATA" title="Formula 1" detail="Explore the provider’s race calendar, completed race classification and championship standings. This public data feed does not provide live timing." /></div>
    <div className="f1-data-notice" role="note"><span>DATA SOURCE · JOLPICA F1 API</span><p>Each section shows its freshness and fetch time. Scheduled races and historical results are never presented as live.</p></div>
    <PageTabs tabs={[{ id: 'overview', label: 'Overview' }, ...F1_RESOURCES.map((resource) => ({ id: `f1-${resource}`, label: resource === 'driver-standings' ? 'Drivers' : resource === 'constructor-standings' ? 'Constructors' : resource === 'schedule' ? 'Schedule' : 'Results' }))]} />
    <RouteSection id="f1-live" eyebrow="LIVE TIMING · NOT CONNECTED" title="No live F1 timing feed" detail="Jolpica provides historical and scheduled data here. Scheduled races and historical results are never shown as live."><p className="route-empty">Live lap timing is not available in this integration stage.</p></RouteSection>
    {F1_RESOURCES.map((resource) => <F1Section key={resource} resource={resource} data={data} query={query} onRetry={() => setAttempt((value) => value + 1)} />)}
    <div className="route-footer-link"><Link to="/scores">Browse all fixtures and results →</Link></div>
  </div>
}
