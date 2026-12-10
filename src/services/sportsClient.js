const F1_RESOURCES = ['schedule', 'results', 'driver-standings', 'constructor-standings']

function hasProvenance(record, resource, payload) {
  return Boolean(record)
    && record.source === 'Jolpica F1 API'
    && record.dataMode === resource
    && record.fetchedAt === payload.fetchedAt
    && Object.hasOwn(record, 'providerUpdatedAt')
    && record.providerUpdatedAt === payload.providerUpdatedAt
    && record.isDemo === false
    && record.freshness === payload.freshness
}

export async function getF1Data({ fetchImpl = fetch, season = 'current' } = {}) {
  const responses = {}
  // Keep one page load from bursting four uncached requests at the provider at once.
  for (const resource of F1_RESOURCES) {
    const response = await fetchImpl(`/api/f1?resource=${resource}&season=${encodeURIComponent(season)}`)
    const payload = await response.json()
    if (!response.ok || payload.status === 'error') {
      const error = new Error(payload.error?.message || `Unable to load ${resource}.`)
      error.code = payload.error?.code || 'REQUEST_FAILED'
      throw error
    }
    if (payload.isDemo !== false || payload.source !== 'Jolpica F1 API' || !Array.isArray(payload.items)) {
      throw new Error('The F1 service returned data in an unexpected format.')
    }
    if (!Object.hasOwn(payload, 'providerUpdatedAt') || typeof payload.fetchedAt !== 'string'
      || !['fresh', 'stale'].includes(payload.freshness) || payload.stale !== (payload.freshness === 'stale')) {
      throw new Error('The F1 service returned an invalid freshness state.')
    }
    for (const item of payload.items) {
      if (!hasProvenance(item, resource, payload)) {
        throw new Error('An F1 record is missing its source or freshness details.')
      }
      if (Array.isArray(item.results) && item.results.some((result) => !hasProvenance(result, resource, payload))) {
        throw new Error('A race result is missing its source or freshness details.')
      }
    }
    responses[resource] = payload
  }
  return responses
}

export { F1_RESOURCES }
