import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, ChevronRight, Mail } from 'lucide-react'
import { HelmetProvider, Helmet } from 'react-helmet-async'
import api from '@/lib/api'
import type { Article, Category } from '@/types'
import { ArticleCard, ArticleCardSkeleton } from '@/components/public/ArticleCard'
import { AdBlock } from '@/components/public/AdBlock'

function NewsletterSection() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post('/newsletter/subscribe', { email })
      setSubmitted(true)
    } catch { setSubmitted(true) }
  }

  return (
    <section className="bg-gradient-to-r from-accent-red/10 via-bg-secondary to-accent-red/10 border border-accent-red/20 rounded-2xl p-8 md:p-12 text-center">
      <div className="max-w-xl mx-auto">
        <div className="w-12 h-12 bg-accent-red rounded-full flex items-center justify-center mx-auto mb-4">
          <Mail size={20} className="text-white" />
        </div>
        <h3 className="font-display text-4xl text-text-primary mb-2">STAY AHEAD</h3>
        <p className="text-text-muted mb-6">Get the hottest trends delivered to your inbox every morning.</p>
        {submitted ? (
          <p className="text-accent-red font-semibold">🎉 You're subscribed! Welcome to Trend World.</p>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-3 max-w-md mx-auto">
            <input
              type="email" required value={email} onChange={e => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="input-field flex-1"
            />
            <button type="submit" className="btn-primary flex-shrink-0">Subscribe</button>
          </form>
        )}
      </div>
    </section>
  )
}

export default function HomePage() {
  const [featured, setFeatured] = useState<Article | null>(null)
  const [latest, setLatest] = useState<Article[]>([])
  const [trending, setTrending] = useState<Article[]>([])
  const [mostViewed, setMostViewed] = useState<Article[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [featuredRes, latestRes, trendingRes, catRes] = await Promise.all([
          api.get('/articles/public?featured=true&per_page=1'),
          api.get('/articles/public?per_page=12'),
          api.get('/articles/public/trending?limit=6'),
          api.get('/categories/'),
        ])

        const featuredArticles = featuredRes.data.articles || []
        setFeatured(featuredArticles[0] || (latestRes.data.articles || [])[0] || null)
        setLatest((latestRes.data.articles || []).slice(0, 8))
        setTrending(trendingRes.data.articles || [])
        setCategories(catRes.data.categories || [])

        // Most viewed: sort by view_count
        const allArticles = latestRes.data.articles || []
        const sorted = [...allArticles].sort((a: Article, b: Article) => b.view_count - a.view_count)
        setMostViewed(sorted.slice(0, 5))
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  return (
    <>
      <Helmet>
        <title>Trend World — Trending News, Celebrities, Football & Tech</title>
        <meta name="description" content="Your premium source for trending news, social media trends, celebrity news, football, and technology." />
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-12">
        {/* Hero + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Featured */}
          <div className="lg:col-span-2">
            {loading ? (
              <div className="skeleton h-[520px] rounded-2xl" />
            ) : featured ? (
              <ArticleCard article={featured} variant="featured" />
            ) : null}
          </div>

          {/* Sidebar trending */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl text-text-primary flex items-center gap-2">
                <span className="text-accent-red">🔥</span> HOT NOW
              </h2>
              <Link to="/trending" className="text-accent-red text-sm hover:underline flex items-center gap-1">
                See all <ChevronRight size={14} />
              </Link>
            </div>
            <div className="space-y-4">
              {loading
                ? Array(5).fill(0).map((_, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="skeleton w-24 h-16 rounded-lg flex-shrink-0" />
                    <div className="flex-1 space-y-2"><div className="skeleton h-4 rounded" /><div className="skeleton h-4 w-3/4 rounded" /></div>
                  </div>
                ))
                : trending.map(a => <ArticleCard key={a.id} article={a} variant="horizontal" />)
              }
            </div>
          </div>
        </div>

        {/* Ad Banner */}
        <AdBlock position="homepage_hero" className="h-24" />

        {/* Categories */}
        {categories.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {categories.map(cat => (
              <Link key={cat.id} to={`/category/${cat.slug}`}
                className="card-hover text-center py-4 px-2 hover:border-current"
                style={{ '--tw-border-opacity': '1' } as any}
              >
                <div className="w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center text-lg"
                  style={{ backgroundColor: cat.color + '22', color: cat.color }}>
                  {cat.icon ? '📁' : '📰'}
                </div>
                <p className="text-sm font-semibold text-text-primary">{cat.name}</p>
                <p className="text-xs text-text-muted mt-0.5">{cat.article_count} articles</p>
              </Link>
            ))}
          </div>
        )}

        {/* Latest Articles */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-3xl text-text-primary">LATEST <span className="text-accent-red">NEWS</span></h2>
            <Link to="/trending" className="text-accent-red text-sm hover:underline flex items-center gap-1">
              View all <ChevronRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {loading
              ? Array(8).fill(0).map((_, i) => <ArticleCardSkeleton key={i} />)
              : latest.map(a => <ArticleCard key={a.id} article={a} />)
            }
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Most Viewed */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-5">
              <TrendingUp size={20} className="text-accent-red" />
              <h2 className="font-display text-2xl text-text-primary">MOST VIEWED</h2>
            </div>
            <div className="space-y-4">
              {mostViewed.map((a, idx) => (
                <Link key={a.id} to={`/article/${a.slug}`} className="flex items-center gap-4 group">
                  <span className="font-display text-5xl text-bg-border group-hover:text-accent-red/30 transition-colors w-12 text-center flex-shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-text-primary group-hover:text-accent-red transition-colors line-clamp-2 leading-snug">
                      {a.title}
                    </h3>
                    <p className="text-text-muted text-sm mt-1">{a.view_count.toLocaleString()} views</p>
                  </div>
                  {a.featured_image && (
                    <div className="w-16 h-12 rounded-lg overflow-hidden flex-shrink-0">
                      <img src={a.featured_image} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                  )}
                </Link>
              ))}
            </div>
          </div>

          {/* Sidebar ads */}
          <div className="space-y-4">
            <AdBlock position="sidebar_top" className="h-64" />
            <AdBlock position="sidebar_bottom" className="h-64" />
          </div>
        </div>

        {/* Newsletter */}
        <NewsletterSection />
      </div>
    </>
  )
}
