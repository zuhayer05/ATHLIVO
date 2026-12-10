import { Link } from 'react-router-dom'

function NotFoundPage() {
  return <div className="page-container route-page not-found-page"><span className="section-eyebrow">404 · DEMO HUB</span><h1>That page isn’t on this fixture list.</h1><p>The link may be outdated or the demo page may not exist.</p><Link className="button button-primary" to="/">Return to ATHLIVO home</Link></div>
}

export default NotFoundPage
