import { useEffect, useState, useCallback } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Search as SearchIcon } from 'lucide-react'
import api from '@/lib/api'
import type { Article, Category } from '@/types'
import { ArticleCard, ArticleCardSkeleton } from '@/components/public/ArticleCard'
import { AdBlock } from '@/components/public/AdBlock'

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>()
  const [articles, setArticles] = useState<Article[]>([])
  const [category, setCategory] = useState<Category | null>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setPage(1)
    setArticles([])
  }, [slug])

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    api.get(`/articles/public?category=${slug}&page=${page}&per_page=12`).then(res => {
      if (page === 1) setArticles(res.data.articles || [])
      else setArticles(prev => [...prev, ...(res.data.articles || [])])
      setTotalPages(res.data.pages || 1)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [slug, page])

  useEffect(() => {
    api.get('/categories/').then(res => {
      const cats: Category[] = res.data.categories || []
      const cat = cats.find(c => c.slug === slug)
      if (cat) setCategory(cat)
    }).catch(() => {})
  }, [slug])

  return (
    <>
      <Helmet>
        <title>{category?.name || slug} — Trend World</title>
      </Helmet>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Category header */}
        <div className="mb-8 pb-6 border-b border-bg-border">
          <div className="flex items-center gap-3">
            {category && (
              <div className="w-3 h-8 rounded-full" style={{ backgroundColor: category.color }} />
            )}
            <h1 className="font-display text-5xl text-text-primary">{category?.name || slug?.toUpperCase()}</h1>
          </div>
          {category?.description && (
            <p className="text-text-muted mt-2">{category.description}</p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {articles.map(a => <ArticleCard key={a.id} article={a} />)}
              {loading && Array(6).fill(0).map((_, i) => <ArticleCardSkeleton key={i} />)}
            </div>
            {!loading && articles.length === 0 && (
              <div className="text-center py-16 text-text-muted">No articles found in this category.</div>
            )}
            {page < totalPages && (
              <div className="text-center mt-8">
                <button onClick={() => setPage(p => p + 1)} className="btn-secondary">
                  Load More
                </button>
              </div>
            )}
          </div>
          <aside className="space-y-4">
            <AdBlock position="sidebar_top" className="h-60" />
            <AdBlock position="sidebar_bottom" className="h-60" />
          </aside>
        </div>
      </div>
    </>
  )
}

export function TrendingPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/articles/public?is_trending=true&per_page=24')
      .then(res => setArticles(res.data.articles || []))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <Helmet><title>Trending — Trend World</title></Helmet>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8 flex items-center gap-3">
          <span className="text-4xl">🔥</span>
          <h1 className="font-display text-5xl text-text-primary">TRENDING NOW</h1>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {loading ? Array(8).fill(0).map((_, i) => <ArticleCardSkeleton key={i} />)
            : articles.map(a => <ArticleCard key={a.id} article={a} />)}
        </div>
      </div>
    </>
  )
}

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const [articles, setArticles] = useState<Article[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [inputVal, setInputVal] = useState(query)

  useEffect(() => {
    setInputVal(query)
    if (!query) { setArticles([]); return }
    setLoading(true)
    api.get(`/articles/public?search=${encodeURIComponent(query)}&per_page=20`)
      .then(res => { setArticles(res.data.articles || []); setTotal(res.data.total || 0) })
      .finally(() => setLoading(false))
  }, [query])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (inputVal.trim()) setSearchParams({ q: inputVal.trim() })
  }

  return (
    <>
      <Helmet><title>Search: {query} — Trend World</title></Helmet>
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1">
            <SearchIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              value={inputVal} onChange={e => setInputVal(e.target.value)}
              placeholder="Search articles..."
              className="input-field pl-10"
            />
          </div>
          <button type="submit" className="btn-primary">Search</button>
        </form>

        {query && (
          <p className="text-text-muted text-sm">
            {loading ? 'Searching...' : `${total} results for "${query}"`}
          </p>
        )}

        <div className="space-y-4">
          {articles.map(a => (
            <Link key={a.id} to={`/article/${a.slug}`} className="card-hover flex gap-4 p-4">
              {a.featured_image && (
                <div className="w-24 h-16 flex-shrink-0 rounded-lg overflow-hidden">
                  <img src={a.featured_image} alt="" className="w-full h-full object-cover" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                {a.category && (
                  <span className="text-xs font-bold uppercase tracking-widest" style={{ color: a.category.color }}>
                    {a.category.name}
                  </span>
                )}
                <h3 className="font-bold text-text-primary mt-1 group-hover:text-accent-red transition-colors">{a.title}</h3>
                <p className="text-text-muted text-sm mt-1 line-clamp-2">{a.summary}</p>
              </div>
            </Link>
          ))}
        </div>

        {!loading && !articles.length && query && (
          <div className="text-center py-16 text-text-muted">No results found for "{query}"</div>
        )}
      </div>
    </>
  )
}

export function StaticPage({ page }: { page: string }) {
  const content: Record<string, { title: string; body: string }> = {
    about: {
      title: 'About Trend World',
      body: `<p>Trend World is a premium media platform covering the latest in social media trends, celebrity news, football, technology, and viral stories.</p><p>Our team of dedicated journalists and content creators delivers breaking news and in-depth coverage for the modern reader aged 20–45.</p><p>We are committed to fast, accurate, and engaging journalism in the digital age.</p>`
    },
    contact: {
      title: 'Contact Us',
      body: `<p>We'd love to hear from you. Reach out at <a href="mailto:hello@trendworld.com">hello@trendworld.com</a></p><p>For press inquiries: <a href="mailto:press@trendworld.com">press@trendworld.com</a></p><p>For advertising: <a href="mailto:ads@trendworld.com">ads@trendworld.com</a></p>`
    },
    'privacy-policy': {
      title: 'Privacy Policy',
      body: `<p>At Trend World, your privacy is important to us. This policy outlines how we collect, use, and protect your personal information.</p><h3>Information We Collect</h3><p>We collect information you provide directly to us, such as when you subscribe to our newsletter or submit a comment.</p><h3>Use of Information</h3><p>We use collected information to provide and improve our services, send newsletters, and analyze site usage.</p>`
    },
    terms: {
      title: 'Terms of Service',
      body: `<p>By using Trend World, you agree to these terms. Our content is for informational purposes only. You may not reproduce our content without permission.</p>`
    },
    dmca: {
      title: 'DMCA Policy',
      body: `<p>Trend World respects intellectual property rights. If you believe your copyrighted work has been used inappropriately, contact us at <a href="mailto:dmca@trendworld.com">dmca@trendworld.com</a> with details of the claimed infringement.</p>`
    },
  }

  const { title, body } = content[page] || { title: 'Page', body: '<p>Content coming soon.</p>' }

  return (
    <>
      <Helmet><title>{title} — Trend World</title></Helmet>
      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="font-display text-5xl text-text-primary mb-8">{title.toUpperCase()}</h1>
        <div className="article-content" dangerouslySetInnerHTML={{ __html: body }} />
      </div>
    </>
  )
}
