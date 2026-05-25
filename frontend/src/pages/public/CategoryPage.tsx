import { useEffect, useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ChevronRight } from 'lucide-react'
import api from '@/lib/api'
import type { Article, Category } from '@/types'
import { ArticleCard, ArticleCardSkeleton } from '@/components/public/ArticleCard'
import { AdBlock } from '@/components/public/AdBlock'
import { InfiniteScrollSentinel } from '@/components/ui/InfiniteScroll'

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>()
  const [articles, setArticles] = useState<Article[]>([])
  const [category, setCategory] = useState<Category | null>(null)
  const [allCategories, setAllCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [sort, setSort] = useState<'latest' | 'popular' | 'trending'>('latest')

  // Reset on slug change
  useEffect(() => {
    setPage(1)
    setArticles([])
    setHasMore(true)
  }, [slug, sort])

  // Load categories
  useEffect(() => {
    api.get('/categories/').then(res => {
      const cats: Category[] = res.data.categories || []
      setAllCategories(cats)
      const found = cats.find(c => c.slug === slug)
      if (found) setCategory(found)
    })
  }, [slug])

  const fetchArticles = useCallback(async (p: number) => {
    if (p === 1) setLoading(true)
    else setLoadingMore(true)
    try {
      const params = new URLSearchParams({
        category: slug || '',
        page: p.toString(),
        per_page: '12',
        ...(sort === 'trending' && { trending: 'true' }),
      })
      const res = await api.get(`/articles/public?${params}`)
      const newArticles: Article[] = res.data.articles || []
      setArticles(prev => p === 1 ? newArticles : [...prev, ...newArticles])
      setHasMore(p < (res.data.pages || 1))
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [slug, sort])

  useEffect(() => {
    if (slug) fetchArticles(1)
  }, [slug, sort, fetchArticles])

  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore) {
      const next = page + 1
      setPage(next)
      fetchArticles(next)
    }
  }, [page, loadingMore, hasMore, fetchArticles])

  const categoryName = category?.name || (slug || '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
  const canonicalUrl = `${window.location.origin}/category/${slug}`

  return (
    <>
      <Helmet>
        <title>{categoryName} — Trend World</title>
        <meta name="description" content={category?.description || `Latest ${categoryName} news and trending stories on Trend World.`} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={`${categoryName} — Trend World`} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="website" />
      </Helmet>

      {/* Category header */}
      <div className="border-b border-bg-border bg-bg-secondary">
        <div className="max-w-7xl mx-auto px-4 py-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-text-muted mb-4">
            <Link to="/" className="hover:text-text-primary transition-colors">Home</Link>
            <ChevronRight size={14} />
            <span className="text-text-primary font-medium">{categoryName}</span>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            {/* Color strip + title */}
            <div className="flex items-center gap-3">
              {category && (
                <div className="w-1.5 h-10 rounded-full" style={{ backgroundColor: category.color }} />
              )}
              <div>
                <h1 className="font-display text-4xl text-text-primary tracking-wide">{categoryName.toUpperCase()}</h1>
                {category?.description && (
                  <p className="text-text-muted text-sm mt-1">{category.description}</p>
                )}
              </div>
            </div>

            {/* Article count */}
            {category?.article_count !== undefined && (
              <span className="ml-auto text-sm text-text-muted">
                {category.article_count} articles
              </span>
            )}
          </div>

          {/* Sort tabs */}
          <div className="flex gap-1 mt-4 bg-bg-primary border border-bg-border rounded-lg p-1 w-fit">
            {(['latest', 'popular', 'trending'] as const).map(s => (
              <button key={s} onClick={() => setSort(s)}
                className={`px-4 py-1.5 rounded-md text-sm font-semibold capitalize transition-all ${sort === s ? 'bg-accent-red text-white' : 'text-text-muted hover:text-text-primary'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main grid */}
          <div className="lg:col-span-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {loading
                ? Array(9).fill(0).map((_, i) => <ArticleCardSkeleton key={i} />)
                : articles.map(a => <ArticleCard key={a.id} article={a} />)
              }
            </div>

            {!loading && articles.length === 0 && (
              <div className="text-center py-20 text-text-muted">
                <p className="text-lg font-medium mb-2">No articles yet</p>
                <p className="text-sm">Check back soon for {categoryName} content.</p>
              </div>
            )}

            <InfiniteScrollSentinel onLoadMore={loadMore} hasMore={hasMore} loading={loadingMore} />
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <AdBlock position="sidebar_top" className="h-60" />

            {/* Other categories */}
            <div className="card p-5">
              <h3 className="font-display text-lg text-text-primary mb-4">MORE CATEGORIES</h3>
              <div className="space-y-2">
                {allCategories.filter(c => c.slug !== slug).map(cat => (
                  <Link key={cat.id} to={`/category/${cat.slug}`}
                    className="flex items-center justify-between py-2 border-b border-bg-border last:border-0 group">
                    <span className="text-sm font-medium group-hover:text-accent-red transition-colors"
                      style={{ color: activeCategory(cat.slug, slug) ? cat.color : undefined }}>
                      {cat.name}
                    </span>
                    <span className="text-xs text-text-muted">{cat.article_count || 0}</span>
                  </Link>
                ))}
              </div>
            </div>

            <AdBlock position="sidebar_bottom" className="h-60" />
          </aside>
        </div>
      </div>
    </>
  )
}

function activeCategory(catSlug: string, currentSlug?: string) {
  return catSlug === currentSlug
}
