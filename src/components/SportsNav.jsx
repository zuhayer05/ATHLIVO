function SportsNav({ sports, activeSport, onSelect }) {
  return <nav className="sports-nav" id="sports" aria-label="Browse or filter by sport">{sports.map((sport) => <button type="button" key={sport.name} className={`sport-filter ${activeSport === sport.name ? 'is-selected' : ''}`} aria-pressed={activeSport === sport.name} onClick={() => onSelect(sport.name)}><span className={`sport-icon sport-${sport.short.toLowerCase()}`}>{sport.icon}</span><span>{sport.name}</span></button>)}</nav>
}

export default SportsNav
