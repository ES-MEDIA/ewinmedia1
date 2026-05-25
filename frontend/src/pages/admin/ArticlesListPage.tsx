import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Search, Edit, Trash2, Eye, Filter, CheckCircle, Clock, Archive, FileText } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import type { Article } from '@/types'

const STATUS_COLORS: Record<string, string> = {
  published: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  draft: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  scheduled: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  archived: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
}

const STATUS_ICONS: Record<string, any> = {
  published: CheckCircle, draft: FileText, scheduled: Clock, archived: Archive
}

export default function ArticlesListPage() {
  const navigate = useNavigate()
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [deleting, setDeleting] = useState<number | null>(null)

  const fetchArticles = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(), per_page: '20',
        ...(search && { search }),
        ...(statusFilter && { status: statusFilter }),
      })
      const res = await api.get(`/articles/?${params}`)
      setArticles(res.data.articles || [])
      setTotalPages(res.data.pages || 1)
      setTotal(res.data.total || 0)
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchArticles() }, [page, statusFilter])
  useEffect(() => {
    const timeout = setTimeout(() => { setPage(1); fetchArticles() }, 400)
    return () => clearTimeout(timeout)
  }, [search])

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this article? This cannot be undone.')) return
    setDeleting(id)
    try {
      await api.delete(`/articles/${id}`)
      toast.success('Article deleted')
      fetchArticles()
    } catch { toast.error('Delete failed') }
    finally { setDeleting(null) }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Articles</h1>
          <p className="text-text-muted text-sm mt-0.5">{total} total articles</p>
        </div>
        <Link to="/admin/articles/new" className="btn-primary">
          <Plus size={16} /> New Article
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search articles..." className="input-field pl-9 text-sm" />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
          className="input-field w-40 text-sm">
          <option value="">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="scheduled">Scheduled</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Table */}
      <div className="admin-card !p-0 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {Array(8).fill(0).map((_, i) => <div key={i} className="skeleton h-14 rounded-lg" />)}
          </div>
        ) : articles.length === 0 ? (
          <div className="py-16 text-center text-text-muted">
            <FileText size={32} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">No articles found</p>
            <Link to="/admin/articles/new" className="text-accent-red text-sm hover:underline mt-1 inline-block">Create one</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-bg-border bg-bg-tertiary">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">Article</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider hidden md:table-cell">Category</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider hidden lg:table-cell">Views</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider hidden lg:table-cell">Date</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bg-border">
                {articles.map(a => {
                  const StatusIcon = STATUS_ICONS[a.status] || FileText
                  return (
                    <tr key={a.id} className="hover:bg-bg-tertiary/50 transition-colors group">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {a.featured_image && (
                            <img src={a.featured_image} alt="" className="w-10 h-7 object-cover rounded-md flex-shrink-0 hidden sm:block" />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-text-primary truncate max-w-xs">{a.title}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              {a.is_featured && <span className="text-xs text-amber-400">★ Featured</span>}
                              {a.is_trending && <span className="text-xs text-accent-red">🔥 Trending</span>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        {a.category ? (
                          <span className="text-xs px-2 py-0.5 rounded-md font-medium"
                            style={{ backgroundColor: a.category.color + '22', color: a.category.color }}>
                            {a.category.name}
                          </span>
                        ) : <span className="text-text-muted text-xs">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${STATUS_COLORS[a.status]}`}>
                          <StatusIcon size={11} />
                          {a.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <span className="text-sm text-text-muted flex items-center gap-1"><Eye size={12} />{a.view_count.toLocaleString()}</span>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <span className="text-xs text-text-muted">
                          {a.published_at ? format(new Date(a.published_at), 'MMM d, yyyy') : format(new Date(a.created_at), 'MMM d, yyyy')}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link to={`/article/${a.slug}`} target="_blank"
                            className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-text-primary hover:bg-bg-border transition-colors">
                            <Eye size={14} />
                          </Link>
                          <Link to={`/admin/articles/${a.id}/edit`}
                            className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-blue-400 hover:bg-blue-400/10 transition-colors">
                            <Edit size={14} />
                          </Link>
                          <button onClick={() => handleDelete(a.id)} disabled={deleting === a.id}
                            className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-accent-red hover:bg-accent-red/10 transition-colors">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-secondary px-3 py-1.5 text-sm disabled:opacity-40">← Prev</button>
          <span className="text-text-muted text-sm">Page {page} of {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="btn-secondary px-3 py-1.5 text-sm disabled:opacity-40">Next →</button>
        </div>
      )}
    </div>
  )
}
