import { useEffect, useState, useCallback } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Search, TrendingUp, Clock, Eye } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import api from '@/lib/api'
import type { Article, Category } from '@/types'
import { useDebounce } from '@/hooks'

const POPULAR_SEARCHES = ['Ronaldo', 'TikTok', 'Apple', 'Champions League', 'Taylor Swift', 'GPT-5', 'Instagram', 'Messi']

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryParam = searchParams.get('q') || ''

  const [inputVal, setInputVal] = useState(queryParam)
  const [articles, setArticles] = useState<Article[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [activeCategory, setActiveCategory] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const debouncedInput = useDebounce(inputVal, 300)

  useEffect(() => {
    api.get('/categories/').then(res => setCategories(res.data.categories || []))
  }, [])

  const doSearch = useCallback(async (q: string, cat: string, p: number) => {
    if (!q.trim()) { setArticles([]); setTotal(0); return }
    setLoading(true)
    try {
      const params = new URLSearchParams({
        search: q,
        per_page: '10',
        page: p.toString(),
        ...(cat && { category: cat }),
      })
      const res = await api.get(`/articles/public?${params}`)
      setArticles(res.data.articles || [])
      setTotal(res.data.total || 0)
      setTotalPages(res.data.pages || 1)
    } catch { setArticles([]) }
    finally { setLoading(false) }
  }, [])

  // Sync URL ↔ input
  useEffect(() => { setInputVal(queryParam) }, [queryParam])

  // Debounced search
  useEffect(() => {
    if (debouncedInput !== queryParam) {
      if (debouncedInput.trim()) {
        setSearchParams({ q: debouncedInput.trim() })
      }
    }
  }, [debouncedInput])

  useEffect(() => {
    setPage(1)
    doSearch(queryParam, activeCategory, 1)
  }, [queryParam, activeCategory])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (inputVal.trim()) setSearchParams({ q: inputVal.trim() })
  }

  const highlightQuery = (text: string, query: string) => {
    if (!query || !text) return text
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
    return text.split(regex).map((part, i) =>
      regex.test(part) ? `<mark class="bg-yellow-200/20 text-yellow-300 rounded px-0.5">${part}</mark>` : part
    ).join('')
  }

  return (
    <>
      <Helmet>
        <title>{queryParam ? `Search: ${queryParam}` : 'Search'} — Trend World</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Search bar */}
        <div>
          <form onSubmit={handleSubmit} className="flex gap-3">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
              <input
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                placeholder="Search articles, topics, people..."
                autoFocus
                className="input-field pl-12 py-3 text-base"
              />
              {inputVal && (
                <button type="button" onClick={() => { setInputVal(''); setSearchParams({}) }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors text-lg">
                  ×
                </button>
              )}
            </div>
            <button type="submit" className="btn-primary px-6">Search</button>
          </form>

          {/* Popular searches */}
          {!queryParam && (
            <div className="mt-4">
              <p className="text-text-muted text-xs uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <TrendingUp size={12} /> Popular searches
              </p>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SEARCHES.map(s => (
                  <button key={s}
                    onClick={() => { setInputVal(s); setSearchParams({ q: s }) }}
                    className="px-3 py-1.5 bg-bg-secondary border border-bg-border rounded-full text-sm text-text-secondary hover:text-accent-red hover:border-accent-red/30 transition-all">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        {queryParam && (
          <>
            {/* Stats + category filter */}
            <div className="flex items-center justify-between flex-wrap gap-3">
              <p className="text-text-muted text-sm">
                {loading ? 'Searching...' : `${total.toLocaleString()} result${total !== 1 ? 's' : ''} for `}
                {!loading && <span className="text-text-primary font-medium">"{queryParam}"</span>}
              </p>
              <div className="flex gap-2 flex-wrap">
                <button onClick={() => setActiveCategory('')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${!activeCategory ? 'bg-accent-red text-white' : 'bg-bg-secondary text-text-muted hover:text-text-primary'}`}>
                  All
                </button>
                {categories.map(c => (
                  <button key={c.id} onClick={() => setActiveCategory(c.slug)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${activeCategory === c.slug ? 'text-white' : 'bg-bg-secondary text-text-muted hover:text-text-primary'}`}
                    style={activeCategory === c.slug ? { backgroundColor: c.color } : {}}>
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Results list */}
            <div className="space-y-2">
              {loading ? (
                Array(4).fill(0).map((_, i) => (
                  <div key={i} className="card p-4 flex gap-4">
                    <div className="skeleton w-24 h-16 rounded-lg flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-3 w-16 rounded" />
                      <div className="skeleton h-5 rounded" />
                      <div className="skeleton h-4 w-2/3 rounded" />
                    </div>
                  </div>
                ))
              ) : articles.map(a => (
                <Link key={a.id} to={`/article/${a.slug}`}
                  className="card-hover flex gap-4 p-4 block">
                  {a.featured_image && (
                    <div className="w-24 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-bg-tertiary">
                      <img src={a.featured_image} alt={a.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      {a.category && (
                        <span className="text-xs font-bold uppercase tracking-widest"
                          style={{ color: a.category.color }}>
                          {a.category.name}
                        </span>
                      )}
                      {a.is_trending && (
                        <span className="text-xs text-accent-red">🔥 Trending</span>
                      )}
                    </div>
                    <h3 className="font-semibold text-text-primary leading-snug mb-1 group-hover:text-accent-red transition-colors"
                      dangerouslySetInnerHTML={{ __html: highlightQuery(a.title, queryParam) }} />
                    {a.summary && (
                      <p className="text-text-muted text-sm line-clamp-2"
                        dangerouslySetInnerHTML={{ __html: highlightQuery(a.summary, queryParam) }} />
                    )}
                    <div className="flex items-center gap-4 mt-2 text-text-muted text-xs">
                      {a.author && <span className="text-text-secondary font-medium">{a.author.full_name}</span>}
                      {a.published_at && (
                        <span className="flex items-center gap-1">
                          <Clock size={11} />
                          {formatDistanceToNow(new Date(a.published_at), { addSuffix: true })}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Eye size={11} /> {a.view_count.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {!loading && articles.length === 0 && (
              <div className="text-center py-16 space-y-4">
                <Search size={40} className="mx-auto text-text-muted/30" />
                <p className="text-text-primary font-medium">No results for "{queryParam}"</p>
                <p className="text-text-muted text-sm">Try different keywords or remove filters</p>
                <div className="flex flex-wrap gap-2 justify-center mt-4">
                  {POPULAR_SEARCHES.slice(0, 4).map(s => (
                    <button key={s}
                      onClick={() => { setInputVal(s); setSearchParams({ q: s }) }}
                      className="px-3 py-1.5 bg-bg-secondary border border-bg-border rounded-full text-sm text-text-secondary hover:text-accent-red transition-all">
                      Try "{s}"
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && !loading && (
              <div className="flex items-center justify-center gap-2">
                <button disabled={page === 1} onClick={() => { setPage(p => p - 1); doSearch(queryParam, activeCategory, page - 1) }}
                  className="btn-secondary px-4 py-2 text-sm disabled:opacity-40">← Prev</button>
                <span className="text-text-muted text-sm">Page {page} of {totalPages}</span>
                <button disabled={page === totalPages} onClick={() => { setPage(p => p + 1); doSearch(queryParam, activeCategory, page + 1) }}
                  className="btn-secondary px-4 py-2 text-sm disabled:opacity-40">Next →</button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}
