import { Link } from 'react-router-dom'

const socialProfiles = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/zuhayersalim/', icon: 'linkedin' },
  { label: 'X', href: 'https://x.com/zuhayersalim_05', icon: 'x' },
  { label: 'Instagram', href: 'https://www.instagram.com/yourx_zuhayer/', icon: 'instagram' },
  { label: 'Facebook', href: 'https://www.facebook.com/zuhayersalim05', icon: 'facebook' },
]

function SocialIcon({ name }) {
  if (name === 'linkedin') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 8.5v10M6.5 5.5v.1M10.5 18.5v-10h3v1.6c.8-1.2 1.8-1.8 3.1-1.8 2.2 0 3.4 1.4 3.4 4.1v6.1h-3.1v-5.5c0-1.3-.5-2-1.5-2s-1.8.8-1.8 2.2v5.3h-3.1ZM5 8.5h3v10H5z" /></svg>
  if (name === 'x') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h4.8l11.2 18h-4.8L4 3Zm15.9 0L5.2 21M4 3l7.3 11.7M12.7 9.3 20 21" /></svg>
  if (name === 'instagram') return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle className="social-dot" cx="17.7" cy="6.7" r=".8" /></svg>
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.4 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.6V3.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2.2H7.4V13h2.7v8h3.3Z" /></svg>
}

function SiteFooter() {
  return <footer className="site-footer athlivo-footer">
    <div className="page-container footer-inner">
      <div className="footer-main">
        <div className="footer-copy">
          <span className="footer-kicker">ATHLIVO · GLOBAL SPORTS HUB</span>
          <p>Every Sport. Every Match.<br />One Platform.</p>
          <span className="footer-copyright">© {new Date().getFullYear()} ZUHAYER SALIM. All rights reserved.</span>
        </div>
        <nav className="footer-shortcuts" aria-label="Social profiles">
          {socialProfiles.map((item) => <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer" aria-label={item.label} title={item.label}><SocialIcon name={item.icon} /></a>)}
        </nav>
      </div>
      <div className="footer-watermark" aria-hidden="true">ZUHAYER SALIM</div>
      <div className="footer-bottom"><Link to="/" className="footer-home"><span className="brand-mark">A</span> ATHLIVO</Link><span className="footer-demo"><span /> Demo experience</span></div>
    </div>
  </footer>
}

export default SiteFooter
