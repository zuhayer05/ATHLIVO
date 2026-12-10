const API_ROOT = 'https://api.football-data.org/v4'
const COMPETITIONS = {
  CL: { code: 'CL', name: 'Champions League', area: 'Europe', type: 'CUP' },
  PPL: { code: 'PPL', name: 'Primeira Liga', area: 'Portugal', type: 'LEAGUE' },
  PL: { code: 'PL', name: 'Premier League', area: 'England', type: 'LEAGUE' },
  DED: { code: 'DED', name: 'Eredivisie', area: 'Netherlands', type: 'LEAGUE' },
  BL1: { code: 'BL1', name: 'Bundesliga', area: 'Germany', type: 'LEAGUE' },
  FL1: { code: 'FL1', name: 'Ligue 1', area: 'France', type: 'LEAGUE' },
  SA: { code: 'SA', name: 'Serie A', area: 'Italy', type: 'LEAGUE' },
  PD: { code: 'PD', name: 'La Liga', area: 'Spain', type: 'LEAGUE' },
  ELC: { code: 'ELC', name: 'Championship', area: 'England', type: 'LEAGUE' },
  BSA: { code: 'BSA', name: 'Serie A', area: 'Brazil', type: 'LEAGUE' },
  WC: { code: 'WC', name: 'World Cup', area: 'World', type: 'CUP' },
  EC: { code: 'EC', name: 'European Championship', area: 'Europe', type: 'CUP' },
}
const TTL_MS = { competitions: 12 * 60 * 60_000, matches: 10 * 60_000, standings: 20 * 60_000 }
const MAX_WINDOW_DAYS = 90
const MAX_CALLS_PER_MINUTE = 9 // Leave one request of headroom under the provider's 10/minute quota.
const cache = new Map()
const inFlight = new Map()
// This in-memory nine-call counter applies only to one warm function instance; separate Netlify instances do not share it.
// It is not a global guarantee of football-data.org's 10-calls-per-minute quota, so provider HTTP 429 and Retry-After handling remain necessary.
const requestTimes = []
const providerCooldownUntil = new Map()

export const config = { path: '/api/football' }

function errorResponse(statusCode, code, message, extras = {}) {
  return new Response(JSON.stringify({
    status: 'error', freshness: 'error', source: 'football-data.org', dataMode: 'football',
    fetchedAt: new Date().toISOString(), providerUpdatedAt: null, isDemo: false,
    error: { code, message, ...extras },
  }), { status: statusCode, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'netlify-cdn-cache-control': 'no-store', ...(extras.retryAfterSeconds ? { 'retry-after': String(extras.retryAfterSeconds) } : {}) } })
}

function validDate(value) { return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value }
function validDateRange(from, to) {
  if (!validDate(from) || !validDate(to) || from > to) return false
  const inclusiveDays = (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000 + 1
  return inclusiveDays <= MAX_WINDOW_DAYS
}
function parseRetryAfter(value, now = Date.now()) {
  if (!value) return 60
  const seconds = Number(value)
  if (Number.isFinite(seconds) && seconds >= 0) return Math.max(1, Math.ceil(seconds))
  const date = Date.parse(value)
  return Number.isNaN(date) ? 60 : Math.max(1, Math.ceil((date - now) / 1000))
}
function provenance(dataMode, fetchedAt, providerUpdatedAt, freshness = 'fresh') {
  return { source: 'football-data.org', dataMode, fetchedAt, providerUpdatedAt: providerUpdatedAt || null, isDemo: false, freshness }
}
function withProvenance(record, meta) { return { ...record, ...meta } }
function cacheHeaders(expiresAt, now) {
  const seconds = Math.max(0, Math.floor((expiresAt - now) / 1000))
  return { 'cache-control': `public, max-age=0, s-maxage=${seconds}, must-revalidate`, 'netlify-cdn-cache-control': `public, durable, max-age=${seconds}, must-revalidate` }
}
function response(statusCode, payload, headers = {}) {
  return new Response(JSON.stringify(payload), { status: statusCode, headers: { 'content-type': 'application/json; charset=utf-8', ...headers } })
}
function normalizeCompetition(row, fetchedAt) {
  const allowed = COMPETITIONS[row.code]
  if (!allowed) return null
  const providerUpdatedAt = row.lastUpdated || null
  return withProvenance({
    id: row.code, code: row.code, name: row.name || allowed.name,
    area: row.area?.name || allowed.area, type: row.type || allowed.type,
    emblem: row.emblem || null,
    currentSeason: row.currentSeason ? { id: row.currentSeason.id ?? null, startDate: row.currentSeason.startDate || null, endDate: row.currentSeason.endDate || null, currentMatchday: row.currentSeason.currentMatchday ?? null } : null,
  }, provenance('competitions', fetchedAt, providerUpdatedAt))
}
function normalizeMatch(match, fetchedAt) {
  const providerUpdatedAt = match.lastUpdated || null
  const meta = provenance('matches', fetchedAt, providerUpdatedAt)
  return withProvenance({
    id: String(match.id), competition: { code: match.competition?.code || null, name: match.competition?.name || 'Competition unavailable', ...meta },
    season: match.season?.startDate?.slice(0, 4) || null, matchday: match.matchday ?? null,
    stage: match.stage || null, utcDate: match.utcDate || null, status: match.status || 'UNKNOWN',
    home: { id: match.homeTeam?.id ?? null, name: match.homeTeam?.name || 'Home team unavailable', shortName: match.homeTeam?.shortName || null, crest: match.homeTeam?.crest || null, ...meta },
    away: { id: match.awayTeam?.id ?? null, name: match.awayTeam?.name || 'Away team unavailable', shortName: match.awayTeam?.shortName || null, crest: match.awayTeam?.crest || null, ...meta },
    score: { home: match.score?.fullTime?.home ?? null, away: match.score?.fullTime?.away ?? null, ...meta },
    venue: match.venue || null,
  }, meta)
}
function normalizeStandings(payload, fetchedAt) {
  const updated = payload.lastUpdated || null
  const parent = provenance('standings', fetchedAt, updated)
  return (payload.standings || []).flatMap((group) => (group.table || []).map((row) => {
    const rowUpdated = row.lastUpdated || updated
    const rowMeta = provenance('standings', fetchedAt, rowUpdated)
    return withProvenance({ type: group.type || 'TOTAL', group: group.group || null, position: row.position,
      team: { id: row.team?.id ?? null, name: row.team?.name || 'Team unavailable', shortName: row.team?.shortName || null, crest: row.team?.crest || null, ...rowMeta },
      played: row.playedGames ?? null, won: row.won ?? null, draw: row.draw ?? null, lost: row.lost ?? null,
      goalsFor: row.goalsFor ?? null, goalsAgainst: row.goalsAgainst ?? null, goalDifference: row.goalDifference ?? null, points: row.points ?? null,
    }, rowMeta)
  }))
}
function stalePayload(entry) {
  const markStale = (value) => {
    if (Array.isArray(value)) return value.map(markStale)
    if (!value || typeof value !== 'object') return value
    const next = Object.fromEntries(Object.entries(value).map(([key, child]) => [key, markStale(child)]))
    if (Object.hasOwn(value, 'source')) next.freshness = 'stale'
    return next
  }
  return { ...entry.payload, stale: true, freshness: 'stale', items: markStale(entry.payload.items) }
}
function takeLocalSlot(now) {
  while (requestTimes.length && requestTimes[0] <= now - 60_000) requestTimes.shift()
  if (requestTimes.length >= MAX_CALLS_PER_MINUTE) return Math.max(1, Math.ceil((requestTimes[0] + 60_000 - now) / 1000))
  requestTimes.push(now)
  return 0
}
function makeEndpoint(resource, params) {
  if (resource === 'competitions') return '/competitions'
  const code = params.get('competition')
  if (!Object.hasOwn(COMPETITIONS, code || '')) throw new Error('Choose a competition included in the free plan.')
  if (resource === 'standings' && ['CUP', 'PLAYOFFS'].includes(COMPETITIONS[code].type)) throw new Error('Standings are not available for cup or playoff competitions.')
  if (resource === 'matches') {
    const from = params.get('dateFrom')
    const to = params.get('dateTo')
    if (!validDateRange(from, to)) throw new Error(`Provide valid dateFrom and dateTo values covering no more than ${MAX_WINDOW_DAYS} inclusive calendar dates.`)
    const query = new URLSearchParams({ dateFrom: from, dateTo: to })
    return `/competitions/${code}/matches?${query}`
  }
  return `/competitions/${code}/standings`
}
async function load(resource, endpoint, key, expiredEntry, { fetchImpl = fetch, token = process.env.FOOTBALL_DATA_TOKEN, now = Date.now() } = {}) {
  if (!token) return { status: 503, payload: { status: 'error', source: 'football-data.org', dataMode: resource, fetchedAt: new Date(now).toISOString(), providerUpdatedAt: null, isDemo: false, freshness: 'error', error: { code: 'MISSING_TOKEN', message: 'Football data is not configured on the server.' }, items: [] } }
  const cooldown = providerCooldownUntil.get('provider') || 0
  if (cooldown > now) {
    const retryAfterSeconds = Math.ceil((cooldown - now) / 1000)
    if (expiredEntry) return { status: 200, payload: { ...stalePayload(expiredEntry), warning: { code: 'PROVIDER_RATE_LIMITED', retryAfterSeconds } }, cache: 'stale', retryAfterSeconds }
    return { status: 429, payload: null, retryAfterSeconds }
  }
  const localRetry = takeLocalSlot(now)
  if (localRetry) {
    if (expiredEntry) return { status: 200, payload: { ...stalePayload(expiredEntry), warning: { code: 'LOCAL_RATE_LIMIT', retryAfterSeconds: localRetry } }, cache: 'stale', retryAfterSeconds: localRetry }
    return { status: 429, payload: null, retryAfterSeconds: localRetry }
  }
  try {
    const upstream = await fetchImpl(`${API_ROOT}${endpoint}`, { headers: { accept: 'application/json', 'X-Auth-Token': token, 'User-Agent': 'ATHLIVO/0.0.0' }, signal: AbortSignal.timeout(10000) })
    if (upstream.status === 429) {
      const retryAfterSeconds = parseRetryAfter(upstream.headers.get('retry-after'), now)
      providerCooldownUntil.set('provider', now + retryAfterSeconds * 1000)
      if (expiredEntry) return { status: 200, payload: { ...stalePayload(expiredEntry), warning: { code: 'PROVIDER_RATE_LIMITED', retryAfterSeconds } }, cache: 'stale', retryAfterSeconds }
      return { status: 429, retryAfterSeconds }
    }
    if (!upstream.ok) {
      const error = new Error(`Provider returned ${upstream.status}`)
      error.status = upstream.status
      throw error
    }
    const json = await upstream.json()
    const fetchedAt = new Date(now).toISOString()
    const providerUpdatedAt = json.lastUpdated || null
    let items
    if (resource === 'competitions') items = (json.competitions || []).map((row) => normalizeCompetition(row, fetchedAt)).filter(Boolean)
    else if (resource === 'matches') items = (json.matches || []).map((row) => normalizeMatch(row, fetchedAt))
    else items = normalizeStandings(json, fetchedAt)
    const meta = provenance(resource, fetchedAt, providerUpdatedAt)
    const payload = { ...meta, status: 'success', stale: false, freshness: 'fresh', items }
    const entry = { payload, expiresAt: now + TTL_MS[resource] }
    cache.set(key, entry)
    providerCooldownUntil.delete('provider')
    return { status: 200, payload, expiresAt: entry.expiresAt, cache: 'miss' }
  } catch (error) {
    const status = error.status || 502
    if (expiredEntry) return { status: 200, payload: { ...stalePayload(expiredEntry), warning: { code: 'PROVIDER_UNAVAILABLE', message: 'Showing previously fetched football data because the provider request failed.' } }, cache: 'stale' }
    const code = status === 401 ? 'AUTHENTICATION_FAILED' : status === 403 ? 'PLAN_RESTRICTED' : 'PROVIDER_UNAVAILABLE'
    const message = status === 401 ? 'The server Football API credential was rejected.' : status === 403 ? 'This football data is not available on the configured plan.' : 'Football data is temporarily unavailable.'
    return { status, payload: { status: 'error', source: 'football-data.org', dataMode: resource, fetchedAt: new Date(now).toISOString(), providerUpdatedAt: null, isDemo: false, freshness: 'error', stale: false, items: [], error: { code, message } } }
  }
}

export default async function football(request, options = {}) {
  if (request.method !== 'GET') return errorResponse(405, 'METHOD_NOT_ALLOWED', 'Only GET requests are supported.', { allow: 'GET' })
  const url = new URL(request.url)
  const params = url.searchParams
  const allowed = new Set(['resource', 'competition', 'dateFrom', 'dateTo'])
  const seen = new Set()
  for (const [key] of params) {
    if (!allowed.has(key)) return errorResponse(400, 'UNKNOWN_PARAMETER', `Unknown query parameter: ${key}.`)
    if (seen.has(key)) return errorResponse(400, 'DUPLICATE_PARAMETER', `Query parameter ${key} must not be repeated.`)
    seen.add(key)
  }
  const resource = params.get('resource') || ''
  if (!Object.hasOwn(TTL_MS, resource)) return errorResponse(400, 'INVALID_RESOURCE', 'Choose competitions, matches, or standings.')
  if (resource === 'competitions' && (params.has('competition') || params.has('dateFrom') || params.has('dateTo'))) return errorResponse(400, 'INVALID_PARAMETERS', 'The competitions resource does not accept competition or date filters.')
  if (resource !== 'competitions' && !Object.hasOwn(COMPETITIONS, params.get('competition') || '')) return errorResponse(400, 'INVALID_COMPETITION', 'Choose a competition included in the current free plan.')
  if (resource === 'standings' && (params.has('dateFrom') || params.has('dateTo'))) return errorResponse(400, 'INVALID_PARAMETERS', 'The standings resource does not accept date filters.')
  let endpoint
  try { endpoint = makeEndpoint(resource, params) } catch (error) { return errorResponse(400, 'INVALID_PARAMETERS', error.message) }
  const key = resource === 'competitions' ? 'competitions' : `${resource}:${params.get('competition')}:${params.get('dateFrom') || ''}:${params.get('dateTo') || ''}`
  const now = options.now ?? Date.now()
  const entry = cache.get(key)
  if (entry && entry.expiresAt > now) return response(200, { ...entry.payload, cache: 'hit' }, cacheHeaders(entry.expiresAt, now))
  let pending = inFlight.get(key)
  const coalesced = Boolean(pending)
  if (!pending) {
    pending = load(resource, endpoint, key, entry, options)
    inFlight.set(key, pending)
  }
  let result
  try { result = await pending } finally { if (inFlight.get(key) === pending) inFlight.delete(key) }
  if (result.status === 429) return errorResponse(429, 'RATE_LIMITED', 'The Football API request limit was reached. Please retry after the indicated delay.', { retryAfterSeconds: result.retryAfterSeconds })
  const headers = result.status !== 200 || result.cache === 'stale'
    ? { 'cache-control': 'no-store', 'netlify-cdn-cache-control': 'no-store', ...(result.retryAfterSeconds ? { 'retry-after': String(result.retryAfterSeconds) } : {}) }
    : cacheHeaders(result.expiresAt || now, now)
  return response(result.status, { ...result.payload, cache: coalesced ? 'coalesced' : result.cache }, headers)
}

export const __test = { COMPETITIONS, cache, inFlight, requestTimes, providerCooldownUntil, normalizeCompetition, normalizeMatch, normalizeStandings, parseRetryAfter, makeEndpoint, MAX_WINDOW_DAYS, reset() { cache.clear(); inFlight.clear(); requestTimes.length = 0; providerCooldownUntil.clear() } }
