const API_ROOT = 'https://api.jolpi.ca/ergast/f1'
const CACHE_TTL_MS = {
  schedule: 6 * 60 * 60 * 1000,
  results: 30 * 60 * 1000,
  'driver-standings': 30 * 60 * 1000,
  'constructor-standings': 30 * 60 * 1000,
}
// These maps reduce repeat work within one warm instance; they are not a global rate limiter.
const cache = new Map()
const inFlight = new Map()
const retryAfterByKey = new Map()
const PROVIDER_RETRY_COOLDOWN_MS = 60 * 1000

export const config = { path: '/api/f1' }

function envelope(resource, items, { fetchedAt, providerUpdatedAt = null, freshness = 'fresh' } = {}) {
  return {
    source: 'Jolpica F1 API',
    dataMode: resource,
    fetchedAt,
    providerUpdatedAt,
    isDemo: false,
    stale: freshness === 'stale',
    freshness,
    status: 'success',
    items,
  }
}

function formatIso(date, time) {
  if (!date) return null
  const value = time ? `${date}T${time.endsWith('Z') ? time : `${time}Z`}` : `${date}T00:00:00Z`
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString()
}

function normalizeRace(race) {
  const results = race.Results || []
  return {
    id: `jolpica-${race.season}-${race.round}`,
    season: Number(race.season),
    round: Number(race.round),
    name: race.raceName,
    date: race.date || null,
    startAt: formatIso(race.date, race.time),
    circuit: race.Circuit?.circuitName || 'Circuit not provided',
    location: [race.Circuit?.Location?.locality, race.Circuit?.Location?.country].filter(Boolean).join(', '),
    status: results.length ? 'completed' : race.date && race.date < new Date().toISOString().slice(0, 10) ? 'past' : 'scheduled',
    results: results.map((result) => ({
      position: Number(result.position),
      positionText: result.positionText,
      points: Number(result.points),
      driver: `${result.Driver?.givenName || ''} ${result.Driver?.familyName || ''}`.trim(),
      driverCode: result.Driver?.code || null,
      constructor: result.Constructor?.name || 'Unknown constructor',
      time: result.Time?.time || null,
      status: result.status || null,
      grid: result.grid ? Number(result.grid) : null,
      laps: result.laps ? Number(result.laps) : null,
    })),
  }
}

function addProvenance(resource, items, fetchedAt, providerUpdatedAt, freshness = 'fresh') {
  const provenance = {
    source: 'Jolpica F1 API',
    dataMode: resource,
    fetchedAt,
    providerUpdatedAt,
    isDemo: false,
    freshness,
  }
  return items.map((item) => ({
    ...item,
    ...provenance,
    ...(Array.isArray(item.results) ? { results: item.results.map((result) => ({ ...result, ...provenance })) } : {}),
  }))
}

function withFreshness(payload, freshness) {
  return {
    ...payload,
    stale: freshness === 'stale',
    freshness,
    items: addProvenance(payload.dataMode, payload.items, payload.fetchedAt, payload.providerUpdatedAt, freshness),
  }
}

function normalizeStandings(resource, list = []) {
  return list.map((row, index) => {
    const driver = row.Driver || row.Constructor || {}
    return {
      position: Number(row.position) || index + 1,
      points: Number(row.points) || 0,
      wins: Number(row.wins) || 0,
      name: resource === 'driver-standings'
        ? `${driver.givenName || ''} ${driver.familyName || ''}`.trim()
        : driver.name || 'Unknown constructor',
      code: driver.code || null,
      nationality: driver.nationality || null,
      constructors: (row.Constructors || []).map((constructor) => constructor.name),
    }
  })
}

function getItems(resource, json) {
  const mrData = json?.MRData || {}
  if (resource === 'schedule') return (mrData.RaceTable?.Races || []).map(normalizeRace)
  if (resource === 'results') return (mrData.RaceTable?.Races || []).map(normalizeRace)
  const list = resource === 'driver-standings'
    ? mrData.StandingsTable?.StandingsLists?.[0]?.DriverStandings
    : mrData.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings
  return normalizeStandings(resource, list || [])
}

function response(statusCode, payload, headers = {}) {
  return new Response(JSON.stringify(payload), {
    status: statusCode,
    headers: { 'content-type': 'application/json; charset=utf-8', ...headers },
  })
}

function cacheHeaders(expiresAt, now) {
  const remainingSeconds = Math.max(0, Math.floor((expiresAt - now) / 1000))
  return {
    'cache-control': `public, max-age=0, s-maxage=${remainingSeconds}, must-revalidate`,
    'netlify-cdn-cache-control': `public, durable, max-age=${remainingSeconds}, must-revalidate`,
  }
}

function providerError(message, code = 'INVALID_REQUEST', status = 400, headers = {}) {
  return response(status, {
    status: 'error', freshness: 'error',
    error: { code, message },
  }, { 'cache-control': 'no-store', 'netlify-cdn-cache-control': 'no-store', ...headers })
}

async function loadProvider(resource, season, endpoint, expiredEntry) {
  try {
    const upstream = await fetch(`${API_ROOT}/${endpoint}`, {
      headers: { accept: 'application/json', 'user-agent': 'ATHLIVO/0.0.0' },
      signal: AbortSignal.timeout(10000),
    })
    if (!upstream.ok) throw new Error(`Provider returned ${upstream.status}`)
    const json = await upstream.json()
    const fetchedAt = new Date().toISOString()
    const providerUpdatedAt = upstream.headers.get('last-modified') || null
    const items = addProvenance(resource, getItems(resource, json), fetchedAt, providerUpdatedAt)
    const payload = envelope(resource, items, { fetchedAt, providerUpdatedAt })
    const expiresAt = Date.now() + CACHE_TTL_MS[resource]
    const cacheKey = `${resource}:${season}`
    cache.set(cacheKey, { payload, expiresAt })
    retryAfterByKey.delete(cacheKey)
    return { status: 200, payload, expiresAt, cache: 'miss' }
  } catch {
    retryAfterByKey.set(`${resource}:${season}`, Date.now() + PROVIDER_RETRY_COOLDOWN_MS)
    if (expiredEntry) {
      return {
        status: 200,
        payload: withFreshness(expiredEntry.payload, 'stale'),
        cache: 'stale',
      }
    }
    return {
      status: 502,
      payload: {
        source: 'Jolpica F1 API', dataMode: resource, fetchedAt: new Date().toISOString(),
        providerUpdatedAt: null, isDemo: false, stale: false, freshness: 'error', status: 'error', items: [],
        error: { code: 'PROVIDER_UNAVAILABLE', message: 'F1 data is temporarily unavailable. Please try again later.' },
      },
      cache: 'error',
    }
  }
}

export default async function f1(request) {
  if (request.method !== 'GET') {
    return providerError('Only GET requests are supported.', 'METHOD_NOT_ALLOWED', 405, { allow: 'GET', 'cache-control': 'no-store' })
  }

  const url = new URL(request.url)
  const allowedParameters = new Set(['resource', 'season'])
  for (const key of url.searchParams.keys()) {
    if (!allowedParameters.has(key)) {
      return providerError(`Unknown query parameter: ${key}.`, 'UNKNOWN_PARAMETER')
    }
    if (url.searchParams.getAll(key).length > 1) {
      return providerError(`Query parameter ${key} must not be repeated.`, 'DUPLICATE_PARAMETER')
    }
  }

  const resourceValues = url.searchParams.getAll('resource')
  const seasonValues = url.searchParams.getAll('season')
  const resource = resourceValues[0] || ''
  const seasonValue = seasonValues.length ? seasonValues[0] : 'current'
  if (!Object.hasOwn(CACHE_TTL_MS, resource)) {
    return providerError('Choose a supported F1 data resource.', 'INVALID_RESOURCE')
  }
  const currentYear = new Date().getUTCFullYear()
  if (seasonValue !== 'current' && (!/^\d{4}$/.test(seasonValue) || Number(seasonValue) < 1950 || Number(seasonValue) > currentYear)) {
    return providerError(`Season must be current or a year from 1950 through ${currentYear}.`, 'INVALID_SEASON')
  }
  const season = seasonValue
  const endpoint = resource === 'schedule' ? `${season}/races.json?limit=100`
    : resource === 'results' ? `${season}/last/results.json?limit=100`
      : `${season}/${resource === 'driver-standings' ? 'driverstandings' : 'constructorstandings'}.json?limit=100`
  const urlKey = `${resource}:${season}`
  const cacheEntry = cache.get(urlKey)
  const now = Date.now()
  if (cacheEntry && cacheEntry.expiresAt > now) {
    return response(200, { ...cacheEntry.payload, cache: 'hit' }, cacheHeaders(cacheEntry.expiresAt, now))
  }
  const retryAfter = retryAfterByKey.get(urlKey) || 0
  if (retryAfter > now) {
    if (cacheEntry) {
      return response(200, { ...withFreshness(cacheEntry.payload, 'stale'), cache: 'stale-cooldown' }, { 'cache-control': 'no-store', 'netlify-cdn-cache-control': 'no-store' })
    }
    return response(502, {
      source: 'Jolpica F1 API', dataMode: resource, fetchedAt: new Date().toISOString(),
      providerUpdatedAt: null, isDemo: false, stale: false, freshness: 'error', status: 'error', items: [],
      error: { code: 'PROVIDER_UNAVAILABLE', message: 'F1 data is temporarily unavailable. Please try again later.' },
    }, { 'cache-control': 'no-store', 'netlify-cdn-cache-control': 'no-store' })
  }
  if (retryAfter) retryAfterByKey.delete(urlKey)

  // Coalescing and this Map are per warm function instance, not a global rate limiter.
  let requestInFlight = inFlight.get(urlKey)
  let isCoalesced = Boolean(requestInFlight)
  if (!requestInFlight) {
    isCoalesced = false
    requestInFlight = loadProvider(resource, season, endpoint, cacheEntry)
    inFlight.set(urlKey, requestInFlight)
  }
  let result
  try {
    result = await requestInFlight
  } finally {
    if (inFlight.get(urlKey) === requestInFlight) inFlight.delete(urlKey)
  }
  if (result.status !== 200 || result.cache === 'stale') {
    return response(result.status, { ...result.payload, cache: result.cache }, { 'cache-control': 'no-store', 'netlify-cdn-cache-control': 'no-store' })
  }
  return response(200, { ...result.payload, cache: isCoalesced ? 'coalesced' : result.cache }, cacheHeaders(result.expiresAt, Date.now()))
}

export const __test = { normalizeRace, normalizeStandings, getItems, cache, inFlight, retryAfterByKey }
