import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from './components/Icon.jsx'
import MatchCard from './components/MatchCard.jsx'
import SectionHeading from './components/SectionHeading.jsx'
import SportsNav from './components/SportsNav.jsx'
import { competitions, esportsTournaments, fixtures, liveMatches, recentResults, sports } from './data/sportsData.js'
import './App.css'

function HomePage({ query, setQuery }) {
  const navigate = useNavigate()
  const [activeSport, setActiveSport] = useState('All Sports')
  const [following, setFollowing] = useState([])

  useEffect(() => {
    if (activeSport === 'Esports') document.getElementById('esports')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [activeSport])

  const filterItems = (items) => items.filter((item) => {
    const matchesSport = activeSport === 'All Sports' || item.sport === activeSport
    const text = `${item.home?.name || ''} ${item.away?.name || ''} ${item.name || ''} ${item.competition || ''} ${item.title || ''} ${item.game || ''}`
    return matchesSport && text.toLowerCase().includes(query.trim().toLowerCase())
  })
  const visibleLive = useMemo(() => filterItems(liveMatches), [activeSport, query])
  const visibleFixtures = useMemo(() => filterItems(fixtures), [activeSport, query])
  const visibleResults = useMemo(() => filterItems(recentResults), [activeSport, query])
  const visibleCompetitions = useMemo(() => filterItems(competitions), [activeSport, query])
  const visibleTournaments = esportsTournaments.filter((item) => `${item.title} ${item.game} ${item.teams}`.toLowerCase().includes(query.trim().toLowerCase()))
  const showEsports = activeSport === 'All Sports' || activeSport === 'Esports'
  const dateLabel = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())

  const handleSportSelect = (sport) => {
    if (sport === 'Football') {
      navigate('/sports/football')
      return
    }
    if (sport === 'F1') {
      navigate('/sports/formula-1')
      return
    }
    setActiveSport(sport)
    if (sport !== 'Esports') document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const toggleFollowing = (id) => setFollowing((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])

  return <div className="home-page">
    <div className="home-main">
      <div className="page-container">
        <section className="welcome-row" aria-labelledby="welcome-title">
          <div className="welcome-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR GLOBAL SPORTS DESK <span className="eyebrow-divider" /> {dateLabel.toUpperCase()}</div>
            <h1 id="welcome-title">Every sport.<br /><span>Every match.</span></h1>
            <p>One place for the moments that move the world.</p>
            <div className="welcome-actions"><a className="button button-primary" href="#featured">Explore the action <Icon name="arrow" size={16} /></a><span className="welcome-note"><Icon name="globe" size={15} /> 7 sports. One global view.</span></div>
          </div>
          <div className="spotlight-card" aria-label="ATHLIVO global sports hub introduction">
            <div className="spotlight-glow spotlight-glow-one" /><div className="spotlight-glow spotlight-glow-two" />
            <div className="spotlight-topline"><span>THE WORLD OF SPORT</span><span className="spotlight-live"><i /> ALL IN ONE PLACE</span></div>
            <div className="spotlight-art" aria-hidden="true"><div className="spotlight-ring ring-one" /><div className="spotlight-ring ring-two" /><div className="spotlight-ring ring-three" /><div className="spotlight-ball"><span /></div><div className="spotlight-orbit orbit-one" /><div className="spotlight-orbit orbit-two" /><div className="spotlight-caption caption-one">90’</div><div className="spotlight-caption caption-two">MATCHDAY</div></div>
            <div className="spotlight-bottom"><div><span className="spotlight-kicker">YOUR FRONT ROW STARTS HERE</span><h2>Find your next<br />favorite moment.</h2></div><a href="#fixtures" className="spotlight-link" aria-label="Explore upcoming fixtures"><Icon name="arrow" size={18} /></a></div>
          </div>
        </section>

        <SportsNav sports={sports} activeSport={activeSport} onSelect={handleSportSelect} />
        <div className="demo-notice" role="note"><span className="demo-tag">DEMO DATA</span><span>Scores, match states and schedules are illustrative examples — they are not live results.</span>{query && <button type="button" className="clear-search" onClick={() => setQuery('')}>Clear search <Icon name="close" size={13} /></button>}</div>

        <section className="content-section" id="featured"><SectionHeading eyebrow="HAPPENING NOW · DEMO" title="Featured live matches" detail="A global view of the action, in one place." action={<a href="#fixtures" className="text-link">All fixtures <Icon name="arrow" size={15} /></a>} />{visibleLive.length ? <div className="match-grid">{visibleLive.map((match) => <MatchCard key={match.id} match={match} variant="live" />)}</div> : <EmptyState query={query} />}</section>
        <section className="content-section" id="fixtures"><SectionHeading eyebrow="PLAN YOUR WATCHLIST" title="Upcoming fixtures" detail="Demo schedule shown in your local time zone." action={<span className="date-chip"><Icon name="calendar" size={15} /> Next 24 hours</span>} />{visibleFixtures.length ? <div className="fixture-grid">{visibleFixtures.map((fixture) => <MatchCard key={fixture.id} match={fixture} variant="fixture" />)}</div> : <EmptyState query={query} />}</section>
        <section className="content-section" id="results"><SectionHeading eyebrow="THE FINAL WHISTLE · DEMO" title="Recent results" detail="Illustrative scores from across the sports world." action={<span className="result-legend"><span /> DEMO RESULTS</span>} />{visibleResults.length ? <div className="results-list">{visibleResults.map((match) => <MatchCard key={match.id} match={match} variant="result" />)}</div> : <EmptyState query={query} />}</section>
        <section className="content-section" id="competitions"><SectionHeading eyebrow="FOLLOW THE BIG STAGES" title="Popular competitions" detail="The tournaments and leagues fans follow most." action={<a href="#sports" className="text-link">Browse sports <Icon name="arrow" size={15} /></a>} />{visibleCompetitions.length ? <div className="competition-grid">{visibleCompetitions.map((item) => <Link className="competition-card" key={item.id} to={`/competitions/${item.id}`}><span className={`competition-mark mark-${item.mark}`}>{item.short}</span><span className="competition-copy"><strong>{item.name}</strong><small>{item.sport} <i /> {item.subtitle}</small></span><span className="competition-arrow"><Icon name="arrow" size={16} /></span></Link>)}</div> : <EmptyState query={query} />}</section>
        {showEsports && <section className="content-section esports-section" id="esports"><SectionHeading eyebrow="COMPETE AT THE HIGHEST LEVEL" title="Esports tournaments" detail="Demo events from the competitive gaming calendar." action={<span className="esports-label"><span className="esports-pulse" /> ESPORTS</span>} />{visibleTournaments.length ? <div className="esports-grid">{visibleTournaments.map((event) => <article className="esports-card" key={event.id}><div className={`esports-art game-${event.theme}`}><div className="esports-art-lines" /><span className="game-pill">{event.game}</span><span className="event-symbol">{event.symbol}</span><span className="event-edition">{event.edition}</span></div><div className="esports-card-copy"><div className="event-meta"><span>{event.status}</span><span>{event.date}</span></div><h3><Link to={`/matches/${event.id}`}>{event.title}</Link></h3><p>{event.teams} teams <i /> {event.prize}</p><button className={`follow-button ${following.includes(event.id) ? 'is-following' : ''}`} type="button" onClick={() => toggleFollowing(event.id)}>{following.includes(event.id) ? 'Following' : 'Follow event'}<Icon name={following.includes(event.id) ? 'check' : 'plus'} size={14} /></button></div></article>)}</div> : <EmptyState query={query} />}</section>}
      </div>
    </div>
  </div>
}

function EmptyState({ query }) {
  return <div className="empty-state"><span className="empty-icon"><Icon name="search" size={20} /></span><strong>No matches found</strong><p>{query ? 'Try another search or clear the filter.' : 'There is no demo data for this sport yet.'}</p></div>
}

export default HomePage
