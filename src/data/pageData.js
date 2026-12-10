import { competitions, fixtures, liveMatches, recentResults, sports } from './sportsData.js'

export const sportPages = [
  { name: 'Football', slug: 'football', description: 'Club and international football across the global match calendar.', competition: 'Continental Cup' },
  { name: 'Cricket', slug: 'cricket', description: 'Follow demo fixtures and results across every format of cricket.', competition: 'Premier T20' },
  { name: 'Basketball', slug: 'basketball', description: 'Track the demo schedule, scores and teams across basketball.', competition: 'Pro League' },
  { name: 'Tennis', slug: 'tennis', description: 'Explore the demo tour, match draws and player profiles.', competition: 'Grand Slam Series' },
  { name: 'Formula 1', slug: 'formula-1', dataSport: 'F1', description: 'Explore real Formula 1 schedules, completed race results and championship standings.', competition: 'Grand Prix' },
  { name: 'Badminton', slug: 'badminton', description: 'Follow demo tour fixtures, results and player profiles.', competition: 'World Tour' },
  { name: 'Esports', slug: 'esports', description: 'Explore demo tournaments, teams and competitive gaming events.', competition: 'Champions Circuit' },
]

const teamRows = [
  ['Football', 'London Athletic', 'LA', 'coral'], ['Football', 'Madrid Royals', 'MR', 'gold'], ['Football', 'Paris Saint-Germain', 'PS', 'blue'], ['Football', 'Bayern Munich', 'BM', 'red'], ['Football', 'North London FC', 'NL', 'coral'], ['Football', 'West Ham United', 'WH', 'claret'],
  ['Cricket', 'Mumbai Falcons', 'MF', 'blue'], ['Cricket', 'Chennai Kings', 'CK', 'yellow'], ['Cricket', 'Australia', 'AU', 'gold'], ['Cricket', 'India', 'IN', 'blue'], ['Cricket', 'Lahore Lions', 'LL', 'green'], ['Cricket', 'Karachi Mariners', 'KM', 'blue'],
  ['Basketball', 'Bay City Waves', 'BW', 'teal'], ['Basketball', 'Chicago Bulls', 'CB', 'red'], ['Basketball', 'New York Liberty', 'NY', 'teal'], ['Basketball', 'Las Vegas Aces', 'LV', 'red'], ['Basketball', 'Boston Celtics', 'BC', 'green'], ['Basketball', 'Miami Heat', 'MH', 'red'],
  ['Tennis', 'A. Sinner', 'AS', 'orange'], ['Tennis', 'C. Alcaraz', 'CA', 'lime'], ['Tennis', 'C. Gauff', 'CG', 'lime'], ['Tennis', 'I. Świątek', 'IS', 'coral'], ['Tennis', 'E. Rybakina', 'ER', 'teal'], ['Tennis', 'J. Pegula', 'JP', 'blue'],
  ['F1', 'A. Antonelli', 'AA', 'silver'], ['F1', 'L. Norris', 'LN', 'papaya'], ['F1', 'Marina GP Team', 'MG', 'blue'], ['F1', 'Northstar Racing', 'NR', 'red'],
  ['Badminton', 'A. Sen', 'AS', 'blue'], ['Badminton', 'K. Nishimoto', 'KN', 'red'], ['Badminton', 'S. K. Gilmour', 'SG', 'red'], ['Badminton', 'T. Yamaguchi', 'TY', 'blue'], ['Badminton', 'P. V. Sindhu', 'PS', 'blue'], ['Badminton', 'H. Bing Jiao', 'HB', 'red'],
  ['Esports', 'Neon Vipers', 'NV', 'violet'], ['Esports', 'Atlas Core', 'AC', 'blue'], ['Esports', 'Crimson Byte', 'CB', 'red'], ['Esports', 'Pixel Union', 'PU', 'teal'],
]

export const teams = teamRows.map(([sport, name, short, tone]) => ({
  id: slugify(name), sport, name, short, tone, label: 'DEMO TEAM',
  source: 'ATHLIVO local demo', dataMode: 'demo', fetchedAt: null, providerUpdatedAt: null, isDemo: true,
}))

export function slugify(value) {
  return value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export function getSportPage(slug) {
  return sportPages.find((sport) => sport.slug === slug)
}

export function dataSportFor(sport) {
  return sport?.dataSport || sport?.name || sports.find((item) => item.slug === sport?.slug)?.name
}

export function matchesForSport(sport) {
  const dataSport = typeof sport === 'string' ? sport : dataSportFor(sport)
  return {
    live: liveMatches.filter((match) => match.sport === dataSport),
    fixtures: fixtures.filter((match) => match.sport === dataSport),
    results: recentResults.filter((match) => match.sport === dataSport),
    competitions: competitions.filter((item) => item.sport === dataSport),
    teams: teams.filter((team) => team.sport === dataSport),
  }
}

export function findMatch(id) {
  return [...liveMatches, ...fixtures, ...recentResults].find((match) => match.id === id)
}

export function findCompetition(idOrSlug) {
  return competitions.find((item) => item.id === idOrSlug || slugify(item.name) === idOrSlug)
}

export function findTeam(idOrName) {
  return teams.find((team) => team.id === idOrName || slugify(team.name) === idOrName)
}

export function linkForSport(sport) {
  const dataSport = sport === 'F1' ? 'Formula 1' : sport
  return `/sports/${sportPages.find((page) => page.name === dataSport)?.slug || slugify(dataSport)}`
}
