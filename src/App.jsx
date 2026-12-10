import { useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import Header from './components/Header.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import HomePage from './HomePage.jsx'
import SportPage from './pages/SportPage.jsx'
import FixturesResultsPage from './pages/FixturesResultsPage.jsx'
import { CompetitionIndexPage, CompetitionPage } from './pages/CompetitionPage.jsx'
import TeamPage from './pages/TeamPage.jsx'
import MatchPage from './pages/MatchPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import './App.css'
import './pages/routePages.css'
import './components/SiteFooter.css'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function AppFrame() {
  const [theme, setTheme] = useState(() => localStorage.getItem('athlivo-theme') || 'light')
  const [query, setQuery] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('athlivo-theme', theme)
  }, [theme])

  return <div className="app-shell">
    <Header theme={theme} onToggleTheme={() => setTheme((current) => current === 'light' ? 'dark' : 'light')} query={query} onQueryChange={setQuery} mobileMenuOpen={mobileMenuOpen} onToggleMenu={() => setMobileMenuOpen((open) => !open)} notificationsOpen={notificationsOpen} onToggleNotifications={() => setNotificationsOpen((open) => !open)} />
    <main className="app-main"><Routes>
      <Route path="/" element={<HomePage query={query} setQuery={setQuery} />} />
      <Route path="/sports/:sportSlug" element={<SportPage query={query} />} />
      <Route path="/scores" element={<FixturesResultsPage query={query} />} />
      <Route path="/fixtures" element={<FixturesResultsPage query={query} />} />
      <Route path="/results" element={<FixturesResultsPage query={query} />} />
      <Route path="/competitions" element={<CompetitionIndexPage />} />
      <Route path="/competitions/:competitionSlug" element={<CompetitionPage />} />
      <Route path="/teams/:teamSlug" element={<TeamPage />} />
      <Route path="/matches/:matchId" element={<MatchPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes></main>
    <SiteFooter />
  </div>
}

function App() {
  return <BrowserRouter><ScrollToTop /><AppFrame /></BrowserRouter>
}

export default App
