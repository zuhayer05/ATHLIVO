export const sports = [
  { name: 'All Sports', short: 'ALL', icon: '✳' }, { name: 'Football', short: 'FB', icon: '◉' },
  { name: 'Cricket', short: 'CR', icon: '⌁' }, { name: 'Basketball', short: 'BK', icon: '◍' },
  { name: 'Tennis', short: 'TN', icon: '●' }, { name: 'F1', short: 'F1', icon: '↗' },
  { name: 'Badminton', short: 'BD', icon: '✳' }, { name: 'Esports', short: 'ES', icon: '⌘' },
]

function withDemoProvenance(items) {
  return items.map((item) => ({
    ...item,
    source: 'ATHLIVO local demo',
    dataMode: 'demo',
    fetchedAt: null,
    providerUpdatedAt: null,
    isDemo: true,
  }))
}

const demoLiveMatches = [
  { id: 'live-1', sport: 'Football', competition: 'EUROPEAN NIGHT · DEMO', home: { name: 'London Athletic', short: 'LA', tone: 'coral' }, away: { name: 'Madrid Royals', short: 'MR', tone: 'gold' }, homeScore: '2', awayScore: '1', status: "67'", detail: '2nd half', venue: 'Northbank Stadium' },
  { id: 'live-2', sport: 'Cricket', competition: 'PREMIER T20 · DEMO', home: { name: 'Mumbai Falcons', short: 'MF', tone: 'blue' }, away: { name: 'Chennai Kings', short: 'CK', tone: 'yellow' }, homeScore: '145/4', awayScore: '—', status: '17.2 ov', detail: 'Mumbai batting', venue: 'Harbour Oval' },
  { id: 'live-3', sport: 'Basketball', competition: 'PRO LEAGUE · DEMO', home: { name: 'Bay City Waves', short: 'BW', tone: 'teal' }, away: { name: 'Chicago Bulls', short: 'CB', tone: 'red' }, homeScore: '84', awayScore: '79', status: 'Q3 · 04:12', detail: '3rd quarter', venue: 'Bay Arena' },
  { id: 'live-4', sport: 'Tennis', competition: 'GRAND SLAM · DEMO', home: { name: 'A. Sinner', short: 'AS', tone: 'orange' }, away: { name: 'C. Alcaraz', short: 'CA', tone: 'lime' }, homeScore: '6  3  2', awayScore: '4  6  1', status: 'Set 3', detail: '30–15', venue: 'Centre Court' },
  { id: 'live-5', sport: 'F1', competition: 'GRAND PRIX · DEMO', home: { name: 'A. Antonelli', short: 'AA', tone: 'silver' }, away: { name: 'L. Norris', short: 'LN', tone: 'papaya' }, homeScore: 'P1', awayScore: 'P2', status: 'Lap 42/58', detail: '+1.84 sec', venue: 'Marina Circuit' },
  { id: 'live-6', sport: 'Badminton', competition: 'WORLD TOUR · DEMO', home: { name: 'A. Sen', short: 'AS', tone: 'blue' }, away: { name: 'K. Nishimoto', short: 'KN', tone: 'red' }, homeScore: '18', awayScore: '15', status: 'Game 2', detail: '21 point game', venue: 'Central Arena' },
]

const demoFixtures = [
  { id: 'fix-1', sport: 'Football', competition: 'CONTINENTAL CUP · DEMO', home: { name: 'Paris Saint-Germain', short: 'PS', tone: 'blue' }, away: { name: 'Bayern Munich', short: 'BM', tone: 'red' }, status: 'Today · 20:00', detail: 'Continental Cup', venue: 'Parc Lumière' },
  { id: 'fix-2', sport: 'Cricket', competition: 'TEST SERIES · DEMO', home: { name: 'Australia', short: 'AU', tone: 'gold' }, away: { name: 'India', short: 'IN', tone: 'blue' }, status: 'Tomorrow · 09:30', detail: 'Day 1 of 5', venue: 'Southern Ground' },
  { id: 'fix-3', sport: 'Basketball', competition: 'PRO LEAGUE · DEMO', home: { name: 'New York Liberty', short: 'NY', tone: 'teal' }, away: { name: 'Las Vegas Aces', short: 'LV', tone: 'red' }, status: 'Today · 21:30', detail: 'Regular season', venue: 'Liberty Arena' },
  { id: 'fix-4', sport: 'Tennis', competition: 'OPEN SERIES · DEMO', home: { name: 'C. Gauff', short: 'CG', tone: 'lime' }, away: { name: 'I. Świątek', short: 'IS', tone: 'coral' }, status: 'Today · 18:15', detail: 'Quarter-final', venue: 'Court 1' },
  { id: 'fix-5', sport: 'F1', competition: 'GRAND PRIX · DEMO', home: { name: 'Qualifying', short: 'Q', tone: 'silver' }, away: { name: 'Race weekend', short: 'GP', tone: 'papaya' }, status: 'Sat · 15:00', detail: 'Qualifying', venue: 'Marina Circuit' },
  { id: 'fix-6', sport: 'Badminton', competition: 'WORLD TOUR · DEMO', home: { name: 'S. K. Gilmour', short: 'SG', tone: 'red' }, away: { name: 'T. Yamaguchi', short: 'TY', tone: 'blue' }, status: 'Today · 16:45', detail: 'Women’s singles', venue: 'Central Arena' },
]

const demoRecentResults = [
  { id: 'res-1', sport: 'Football', competition: 'LEAGUE ONE · DEMO', home: { name: 'North London FC', short: 'NL', tone: 'coral' }, away: { name: 'West Ham United', short: 'WH', tone: 'claret' }, homeScore: '3', awayScore: '1', status: 'FULL TIME', detail: 'Yesterday', venue: 'Northbank Stadium' },
  { id: 'res-2', sport: 'Basketball', competition: 'PRO LEAGUE · DEMO', home: { name: 'Boston Celtics', short: 'BC', tone: 'green' }, away: { name: 'Miami Heat', short: 'MH', tone: 'red' }, homeScore: '108', awayScore: '102', status: 'FINAL', detail: 'Yesterday', venue: 'Garden Court' },
  { id: 'res-3', sport: 'Cricket', competition: 'PREMIER T20 · DEMO', home: { name: 'Lahore Lions', short: 'LL', tone: 'green' }, away: { name: 'Karachi Mariners', short: 'KM', tone: 'blue' }, homeScore: '176/6', awayScore: '169/9', status: 'FINAL', detail: 'Lahore won by 7 runs', venue: 'City Oval' },
  { id: 'res-4', sport: 'Tennis', competition: 'OPEN SERIES · DEMO', home: { name: 'E. Rybakina', short: 'ER', tone: 'teal' }, away: { name: 'J. Pegula', short: 'JP', tone: 'blue' }, homeScore: '6  7', awayScore: '4  5', status: 'FINAL', detail: '1h 42m', venue: 'Centre Court' },
  { id: 'res-5', sport: 'Badminton', competition: 'WORLD TOUR · DEMO', home: { name: 'P. V. Sindhu', short: 'PS', tone: 'blue' }, away: { name: 'H. Bing Jiao', short: 'HB', tone: 'red' }, homeScore: '21  19', awayScore: '17  21', status: 'FINAL', detail: 'Game 3 · 21–18', venue: 'Central Arena' },
]

const demoCompetitions = [
  { id: 'comp-1', name: 'Continental Cup', sport: 'Football', short: 'CC', mark: 'blue', subtitle: 'Club football' },
  { id: 'comp-2', name: 'Premier T20', sport: 'Cricket', short: 'T20', mark: 'gold', subtitle: 'T20 cricket' },
  { id: 'comp-3', name: 'Pro League', sport: 'Basketball', short: 'PL', mark: 'red', subtitle: 'Basketball' },
  { id: 'comp-4', name: 'Grand Slam Series', sport: 'Tennis', short: 'GS', mark: 'green', subtitle: 'Tennis' },
  { id: 'comp-5', name: 'Grand Prix', sport: 'F1', short: 'GP', mark: 'silver', subtitle: 'Motorsport' },
  { id: 'comp-6', name: 'World Tour', sport: 'Badminton', short: 'WT', mark: 'teal', subtitle: 'Badminton' },
  { id: 'comp-7', name: 'Champions Circuit', sport: 'Esports', short: 'CC', mark: 'violet', subtitle: 'Esports' },
]

const demoEsportsTournaments = [
  { id: 'es-1', title: 'Champions Circuit Finals', game: 'VALORANT', teams: 16, prize: '$1.2M prize pool · demo', status: 'UPCOMING · DEMO', date: '12–18 JUN', edition: 'SEASON 04', symbol: 'V', theme: 'violet' },
  { id: 'es-2', title: 'World Invitational', game: 'LEAGUE OF LEGENDS', teams: 12, prize: '$850K prize pool · demo', status: 'GROUP STAGE · DEMO', date: '20–29 JUN', edition: '2026', symbol: 'L', theme: 'gold' },
  { id: 'es-3', title: 'Global Masters', game: 'COUNTER-STRIKE 2', teams: 24, prize: '$500K prize pool · demo', status: 'REGISTRATION · DEMO', date: '02–10 JUL', edition: 'MAJOR', symbol: 'G', theme: 'blue' },
]

export const liveMatches = withDemoProvenance(demoLiveMatches)
export const fixtures = withDemoProvenance(demoFixtures)
export const recentResults = withDemoProvenance(demoRecentResults)
export const competitions = withDemoProvenance(demoCompetitions)
export const esportsTournaments = withDemoProvenance(demoEsportsTournaments)
