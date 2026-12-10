import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import Icon from './Icon.jsx'
import { sportPages } from '../data/pageData.js'

const links = [
  { label: 'Home', to: '/' },
  { label: 'Live & scores', to: '/scores' },
  { label: 'Fixtures', to: '/fixtures' },
  { label: 'Competitions', to: '/competitions' },
]

function Header({ theme, onToggleTheme, query, onQueryChange, mobileMenuOpen, onToggleMenu, notificationsOpen, onToggleNotifications }) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [sportsOpen, setSportsOpen] = useState(false)
  const closeMenu = () => { if (mobileMenuOpen) onToggleMenu(); setSportsOpen(false) }
  return <header className="site-header" id="top"><div className="header-inner page-container">
    <Link className="brand" to="/" aria-label="ATHLIVO home" onClick={closeMenu}><span className="brand-mark">A</span><span>ATHLIVO</span></Link>
    <nav className={`main-nav ${mobileMenuOpen ? 'nav-open' : ''}`} aria-label="Main navigation">{links.map((link) => <NavLink key={link.to} to={link.to} onClick={closeMenu}>{link.label}</NavLink>)}<div className={`nav-sports ${sportsOpen ? 'is-open' : ''}`}><button type="button" className="nav-sports-toggle" aria-expanded={sportsOpen} onClick={() => setSportsOpen((open) => !open)}>Sports <Icon name="arrow" size={13} /></button>{sportsOpen && <div className="nav-sports-menu">{sportPages.map((sport) => <Link key={sport.slug} to={`/sports/${sport.slug}`} onClick={closeMenu}>{sport.name}</Link>)}</div>}</div></nav>
    <div className="header-tools">
      <label className={`header-search ${searchOpen ? 'search-open' : ''}`}><Icon name="search" size={17} /><input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Search sports..." aria-label="Search sports, teams, competitions" />{query && <button type="button" className="search-clear" aria-label="Clear search" onClick={() => onQueryChange('')}><Icon name="close" size={14} /></button>}</label>
      <button type="button" className="icon-button search-toggle" aria-label={searchOpen ? 'Close search' : 'Open search'} onClick={() => setSearchOpen((open) => !open)}><Icon name={searchOpen ? 'close' : 'search'} size={19} /></button>
      <div className="notification-wrap"><button type="button" className={`icon-button notification-button ${notificationsOpen ? 'is-active' : ''}`} aria-label="Demo notifications" aria-expanded={notificationsOpen} onClick={onToggleNotifications}><Icon name="bell" size={19} /><span className="notification-dot" /></button>{notificationsOpen && <div className="notification-popover"><strong>You’re all caught up</strong><p>Notifications will be available in a future ATHLIVO update.</p><span className="popover-demo">DEMO EXPERIENCE</span></div>}</div>
      <button type="button" className="icon-button theme-toggle" aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`} onClick={onToggleTheme}><Icon name={theme === 'light' ? 'moon' : 'sun'} size={19} /></button>
      <span className="profile-avatar" aria-label="Guest profile">G</span>
      <button type="button" className="icon-button menu-toggle" aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileMenuOpen} onClick={onToggleMenu}><Icon name={mobileMenuOpen ? 'close' : 'menu'} size={21} /></button>
    </div>
  </div></header>
}

export default Header
