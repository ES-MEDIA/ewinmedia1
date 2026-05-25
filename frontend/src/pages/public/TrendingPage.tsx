import { useEffect, useState, useCallback } from 'react'
import { Helmet } from 'react-helmet-async'
import { TrendingUp, Flame, Zap } from 'lucide-react'
import api from '@/lib/api'
import type { Article, Category } from '@/types'
import { ArticleCard, ArticleCardSkeleton } from '@/components/public/ArticleCard'
import { AdBlock } from '@/components/public/AdBlock'
import { InfiniteScrollSentinel } from '@/components/ui/InfiniteScroll'

const PERIODS = [
  { label: 'Now', value: 'now' },
  { label: 'Today', value: 'today' },
  { label: 'This Week', value: 'week' },
]

export default function TrendingPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [activeCategory, setActiveCategory] = useState('')
  const [period, setPeriod] = useState('now')

  const fetchArticles = useCallback(async (p: number, reset = false) => {
    if (p === 1) setLoading(true)
    else setLoadingMore(true)
    try {
      const params = new URLSearchParams({
        page: p.toString(),
        per_page: '12',
        trending: 'true',
        ...(activeCategory && { category: activeCategory }),
      })
      const res = await api.get(`/articles/public?${params}`)
      const newArticles: Article[] = res.data.articles || []
      if (reset || p === 1) {
        setArticles(newArticles)
      } else {
        setArticles(prev => [...prev, ...newArticles])
      }
      setHasMore(p < (res.data.pages || 1))
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [activeCategory])

  useEffect(() => {
    setPage(1)
    fetchArticles(1, true)
  }, [activeCategory, period])

  useEffect(() => {
    api.get('/categories/').then(res => setCategories(res.data.categories || []))
  }, [])

  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore) {
      const next = page + 1
      setPage(next)
      fetchArticles(next)
    }
  }, [page, loadingMore, hasMore, fetchArticles])

  return (
    <>
      <Helmet>
        <title>Trending Now — Trend World</title>
        <meta name="description" content="The hottest trending stories in social media, football, celebrities, and technology." />
      </Helmet>

      {/* Header */}
      <div className="bg-gradient-to-b from-bg-secondary to-bg-primary border-b border-bg-border">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-accent-red rounded-xl flex items-center justify-center shadow-red-glow">
              <Flame size={20} className="text-white" />
            </div>
            <h1 className="font-display text-5xl text-text-primary tracking-wide">
              TRENDING <span className="text-accent-red">NOW</span>
            </h1>
          </div>
          <p className="text-text-muted ml-13 pl-1">The hottest stories everyone is talking about</p>

          {/* Period + Category filters */}
          <div className="flex flex-wrap items-center gap-4 mt-6">
            {/* Period */}
            <div className="flex gap-1 bg-bg-secondary border border-bg-border rounded-lg p-1">
              {PERIODS.map(p => (
                <button key={p.value} onClick={() => setPeriod(p.value)}
                  className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${period === p.value ? 'bg-accent-red text-white' : 'text-text-muted hover:text-text-primary'}`}>
                  {p.label}
                </button>
              ))}
            </div>

            {/* Categories */}
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setActiveCategory('')}
                className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all border ${!activeCategory ? 'bg-accent-red/10 text-accent-red border-accent-red/30' : 'text-text-muted border-bg-border hover:border-accent-red/20 hover:text-text-primary'}`}>
                All
              </button>
              {categories.map(cat => (
                <button key={cat.id} onClick={() => setActiveCategory(cat.slug)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all border ${activeCategory === cat.slug ? 'border-current' : 'border-bg-border hover:border-current'}`}
                  style={activeCategory === cat.slug
                    ? { backgroundColor: cat.color + '22', color: cat.color, borderColor: cat.color + '44' }
                    : { color: cat.color }}>
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Articles grid */}
          <div className="lg:col-span-3">
            {/* Top 3 big */}
            {!loading && articles.length >= 3 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
                {articles.slice(0, 3).map((a, i) => (
                  <div key={a.id} className="relative">
                    {i === 0 && (
                      <div className="absolute -top-2 -left-2 z-10 w-8 h-8 bg-accent-red rounded-full flex items-center justify-center shadow-red-glow">
                        <span className="font-display text-sm text-white">1</span>
                      </div>
                    )}
                    <ArticleCard article={a} variant={i === 0 ? 'default' : 'default'} />
                  </div>
                ))}
              </div>
            )}

            {/* Ad in feed */}
            {!loading && <AdBlock position="in_article" className="h-20 mb-5" />}

            {/* Rest of articles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {loading
                ? Array(9).fill(0).map((_, i) => <ArticleCardSkeleton key={i} />)
                : articles.slice(3).map(a => <ArticleCard key={a.id} article={a} />)
              }
            </div>

            {!loading && articles.length === 0 && (
              <div className="text-center py-20">
                <TrendingUp size={40} className="mx-auto text-text-muted/30 mb-4" />
                <p className="text-text-muted">No trending articles yet in this category.</p>
              </div>
            )}

            {/* Infinite scroll */}
            <InfiniteScrollSentinel
              onLoadMore={loadMore}
              hasMore={hasMore}
              loading={loadingMore}
            />
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 hidden lg:block">
            {/* Stats */}
            <div className="card p-5 space-y-3">
              <h3 className="font-display text-lg text-text-primary">TRENDING STATS</h3>
              {[
                { label: 'Articles trending', value: '48', icon: '🔥' },
                { label: 'Views today', value: '1.2M', icon: '👁' },
                { label: 'Active readers', value: '8.4K', icon: '👤' },
              ].map(s => (
                <div key={s.label} className="flex items-center justify-between">
                  <span className="text-text-muted text-sm flex items-center gap-2">
                    {s.icon} {s.label}
                  </span>
                  <span className="font-bold text-text-primary">{s.value}</span>
                </div>
              ))}
            </div>

            <AdBlock position="sidebar_top" className="h-60" />
            <AdBlock position="sidebar_bottom" className="h-60" />
          </aside>
        </div>
      </div>
    </>
  )
}
