import React, { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Search, Menu, X, TrendingUp, Zap } from 'lucide-react'
import api from '@/lib/api'
import type { Article } from '@/types'

const NAV_LINKS = [
  { label: 'Trending', to: '/trending' },
  { label: 'Social Media', to: '/category/social-media' },
  { label: 'Celebrities', to: '/category/celebrities' },
  { label: 'Football', to: '/category/football' },
  { label: 'Technology', to: '/category/technology' },
]

function BreakingTicker() {
  const [headlines, setHeadlines] = useState<Article[]>([])

  useEffect(() => {
    api.get('/articles/public/breaking').then(res => setHeadlines(res.data.articles || []))
  }, [])

  if (!headlines.length) return null

  return (
    <div className="bg-accent-red text-white text-sm flex items-center overflow-hidden h-9">
      <div className="flex-shrink-0 flex items-center gap-2 px-4 bg-red-700 h-full font-bold uppercase tracking-widest">
        <span className="breaking-dot" />
        <Zap size={14} />
        <span>Breaking</span>
      </div>
      <div className="ticker-wrap flex-1">
        <div className="ticker-inner">
          {[...headlines, ...headlines].map((a, i) => (
            <Link key={i} to={`/article/${a.slug}`} className="hover:underline mx-8 inline-block">
              {a.title}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-bg-primary/95 backdrop-blur-md border-b border-bg-border shadow-card' : 'bg-bg-primary border-b border-bg-border/50'}`}>
        <BreakingTicker />
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 bg-accent-red rounded-lg flex items-center justify-center">
              <TrendingUp size={18} className="text-white" />
            </div>
            <span className="font-display text-2xl tracking-wider text-text-primary">
              TREND <span className="text-accent-red">WORLD</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map(link => (
              <NavLink key={link.to} to={link.to}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg text-sm font-semibold uppercase tracking-wide transition-all
                  ${isActive ? 'text-accent-red bg-accent-red-glow' : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'}`
                }>
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Search */}
          <form onSubmit={handleSearch} className="hidden md:flex items-center gap-2 bg-bg-secondary border border-bg-border rounded-lg px-3 py-2 w-56 focus-within:border-accent-red/50 transition-colors">
            <Search size={16} className="text-text-muted flex-shrink-0" />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className="bg-transparent text-sm text-text-primary placeholder-text-muted focus:outline-none flex-1 min-w-0"
            />
          </form>

          {/* Mobile menu toggle */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden btn-ghost p-2">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="lg:hidden bg-bg-secondary border-t border-bg-border px-4 py-4 space-y-1 animate-slide-up">
            {NAV_LINKS.map(link => (
              <NavLink key={link.to} to={link.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-3 rounded-lg font-semibold uppercase text-sm tracking-wide transition-all
                  ${isActive ? 'text-accent-red bg-accent-red-glow' : 'text-text-secondary'}`
                }>
                {link.label}
              </NavLink>
            ))}
            <form onSubmit={handleSearch} className="flex items-center gap-2 bg-bg-primary border border-bg-border rounded-lg px-3 py-2 mt-3">
              <Search size={16} className="text-text-muted" />
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search..." className="bg-transparent text-sm text-text-primary placeholder-text-muted focus:outline-none flex-1" />
            </form>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-bg-secondary border-t border-bg-border mt-16">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <Link to="/" className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-accent-red rounded-lg flex items-center justify-center">
                  <TrendingUp size={18} className="text-white" />
                </div>
                <span className="font-display text-2xl text-text-primary">TREND <span className="text-accent-red">WORLD</span></span>
              </Link>
              <p className="text-text-muted text-sm leading-relaxed">
                Your premium source for trending news, social media, celebrities, football, and technology. Stay ahead of the curve.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-text-primary mb-4 uppercase text-sm tracking-wider">Sections</h4>
              <ul className="space-y-2">
                {NAV_LINKS.map(link => (
                  <li key={link.to}><Link to={link.to} className="text-text-muted hover:text-accent-red text-sm transition-colors">{link.label}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-text-primary mb-4 uppercase text-sm tracking-wider">Company</h4>
              <ul className="space-y-2">
                {[['About', '/about'], ['Contact', '/contact'], ['Privacy Policy', '/privacy-policy'], ['Terms', '/terms'], ['DMCA', '/dmca']].map(([label, to]) => (
                  <li key={to}><Link to={to} className="text-text-muted hover:text-accent-red text-sm transition-colors">{label}</Link></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="border-t border-bg-border mt-8 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-text-muted text-sm">© {new Date().getFullYear()} Trend World. All rights reserved.</p>
            <p className="text-text-muted text-sm">Premium media platform</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
