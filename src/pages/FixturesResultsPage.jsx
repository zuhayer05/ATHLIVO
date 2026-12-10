import { useMemo, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { fixtures, recentResults, sports } from '../data/sportsData.js'
import { PageIntro, DemoNotice, RouteMatchGrid } from '../components/PageComponents.jsx'

function FixturesResultsPage({ query = '' }) {
  const { pathname } = useLocation()
  const isResults = pathname === '/results'
  const [sportFilter, setSportFilter] = useState('All Sports')
  const [dateFilter, setDateFilter] = useState('All demo dates')
  const items = useMemo(() => (isResults ? recentResults : fixtures).filter((item) => {
    const text = `${item.sport} ${item.home.name} ${item.away.name} ${item.competition} ${item.detail}`.toLowerCase()
    const sportMatch = sportFilter === 'All Sports' || item.sport === sportFilter
    const dateText = `${item.status} ${item.detail}`.toLowerCase()
    const dateMatch = dateFilter === 'All demo dates'
      || (dateFilter === 'Today' && dateText.includes('today'))
      || (dateFilter === 'Tomorrow' && dateText.includes('tomorrow'))
      || (dateFilter === 'Yesterday' && dateText.includes('yesterday'))
      || dateFilter === 'This week'
    return sportMatch && dateMatch && text.includes(query.trim().toLowerCase())
  }), [isResults, sportFilter, dateFilter, query])
  const dates = isResults ? ['All demo dates', 'Yesterday', 'This week'] : ['All demo dates', 'Today', 'Tomorrow', 'This week']

  return <div className="page-container route-page">
    <PageIntro eyebrow="DEMO MATCH CENTRE" title={isResults ? 'Recent results' : 'Fixtures & scores'} detail={isResults ? 'Illustrative final scores from across the ATHLIVO demo sports desk.' : 'Explore upcoming demo fixtures across the ATHLIVO sports hub.'} />
    <DemoNotice />
    <nav className="score-tabs" aria-label="Fixtures and results"><NavLink to="/fixtures">Upcoming fixtures</NavLink><NavLink to="/results">Recent results</NavLink></nav>
    <div className="filter-bar"><label>Sport<select value={sportFilter} onChange={(event) => setSportFilter(event.target.value)}><option>All Sports</option>{sports.filter((sport) => sport.name !== 'All Sports').map((sport) => <option key={sport.name}>{sport.name}</option>)}</select></label><label>Date<select value={dateFilter} onChange={(event) => setDateFilter(event.target.value)}>{dates.map((date) => <option key={date}>{date}</option>)}</select></label><span className="filter-demo-label">FILTERS APPLY TO DEMO DATA</span></div>
    <section className="score-list-section" aria-live="polite"><h2>{isResults ? 'Demo results' : 'Upcoming demo fixtures'} <span>{items.length} shown</span></h2><RouteMatchGrid items={items} variant={isResults ? 'result' : 'fixture'} empty={query ? 'No demo entries match the current search and filters.' : 'No demo entries match the selected filters.'} /></section>
  </div>
}

export default FixturesResultsPage
