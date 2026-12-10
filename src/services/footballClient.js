const SOURCE = 'football-data.org'
const MAX_MATCH_RANGE_DAYS = 90

function validDateRange(dateFrom, dateTo) {
  const validDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
    && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value
  if (!validDate(dateFrom) || !validDate(dateTo) || dateFrom > dateTo) return false
  const inclusiveDays = (Date.parse(`${dateTo}T00:00:00Z`) - Date.parse(`${dateFrom}T00:00:00Z`)) / 86_400_000 + 1
  return inclusiveDays <= MAX_MATCH_RANGE_DAYS
}

function verifyProvenance(record, payload) {
  return Boolean(record)
    && record.source === SOURCE
    && record.dataMode === payload.dataMode
    && record.fetchedAt === payload.fetchedAt
    && Object.hasOwn(record, 'providerUpdatedAt')
    && record.isDemo === false
    && record.freshness === payload.freshness
}

function verifyTree(record, payload) {
  if (Array.isArray(record)) return record.every((item) => verifyTree(item, payload))
  if (!record || typeof record !== 'object') return true
  if (Object.hasOwn(record, 'source') && !verifyProvenance(record, payload)) return false
  return Object.values(record).every((value) => value && typeof value === 'object' ? verifyTree(value, payload) : true)
}

async function request(resource, { competition, dateFrom, dateTo, fetchImpl }) {
  const params = new URLSearchParams({ resource })
  if (competition) params.set('competition', competition)
  if (dateFrom) params.set('dateFrom', dateFrom)
  if (dateTo) params.set('dateTo', dateTo)
  const response = await fetchImpl(`/api/football?${params}`)
  const payload = await response.json()
  if (!response.ok || payload.status === 'error') {
    const error = new Error(payload.error?.message || 'Unable to load football data.')
    error.code = payload.error?.code || 'REQUEST_FAILED'
    error.retryAfterSeconds = payload.error?.retryAfterSeconds || Number(response.headers.get('retry-after')) || null
    throw error
  }
  if (payload.source !== SOURCE || payload.isDemo !== false || !Array.isArray(payload.items)
    || !['fresh', 'stale'].includes(payload.freshness) || payload.stale !== (payload.freshness === 'stale')
    || typeof payload.fetchedAt !== 'string' || !Object.hasOwn(payload, 'providerUpdatedAt')
    || !payload.items.every((item) => verifyTree(item, payload))) {
    throw new Error('The Football API returned data with invalid provenance or freshness metadata.')
  }
  return payload
}

function dateWindow(now = new Date()) {
  const from = new Date(now)
  from.setUTCDate(from.getUTCDate() - 30)
  const to = new Date(now)
  to.setUTCDate(to.getUTCDate() + 59)
  const dateFrom = from.toISOString().slice(0, 10)
  const dateTo = to.toISOString().slice(0, 10)
  if (!validDateRange(dateFrom, dateTo)) throw new Error('The Football match date range exceeds 90 inclusive calendar dates.')
  return { dateFrom, dateTo }
}

export async function getFootballData({ competition = 'PL', fetchImpl = fetch, now = new Date() } = {}) {
  const competitions = await request('competitions', { fetchImpl })
  const selected = competitions.items.find((item) => item.code === competition)
  if (!selected) throw new Error('That competition is not available on the configured free plan.')
  const { dateFrom, dateTo } = dateWindow(now)
  const matches = await request('matches', { competition, dateFrom, dateTo, fetchImpl })
  const standings = ['CUP', 'PLAYOFFS'].includes(selected.type)
    ? null
    : await request('standings', { competition, fetchImpl })
  return { competitions, selected, matches, standings, dateFrom, dateTo }
}

export { dateWindow, validDateRange, verifyProvenance, verifyTree }
