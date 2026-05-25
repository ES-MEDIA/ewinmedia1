import { useState, useEffect } from 'react'
import { Wand2, Sparkles, Copy, Send, BarChart2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import type { Analytics } from '@/types'

// ─── AI Generator Page ─────────────────────────────────────────────────────

export function AIGeneratorPage() {
  const navigate = useNavigate()
  const [topic, setTopic] = useState('')
  const [articleType, setArticleType] = useState('news')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleGenerate = async () => {
    if (!topic.trim()) { toast.error('Please enter a topic'); return }
    setLoading(true)
    try {
      const res = await api.post('/ai/generate', { topic, type: articleType })
      setResult(res.data.generated)
      toast.success('Article generated!')
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Generation failed. Check your ANTHROPIC_API_KEY.')
    } finally { setLoading(false) }
  }

  const handleUseArticle = () => {
    if (!result) return
    sessionStorage.setItem('aiGeneratedArticle', JSON.stringify(result))
    navigate('/admin/articles/new?from=ai')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
          <Wand2 size={24} className="text-accent-red" /> AI Article Generator
        </h1>
        <p className="text-text-muted text-sm mt-1">Generate SEO-optimized articles powered by Claude AI</p>
      </div>

      <div className="admin-card space-y-5">
        <div>
          <label className="text-xs text-text-muted uppercase tracking-wider mb-2 block">Article Type</label>
          <div className="flex flex-wrap gap-2">
            {[
              { value: 'news', label: '📰 News' },
              { value: 'trending', label: '🔥 Trending' },
              { value: 'sports', label: '⚽ Football' },
              { value: 'tech', label: '💻 Technology' },
              { value: 'celebrity', label: '⭐ Celebrity' },
              { value: 'social', label: '📱 Social Media' },
            ].map(t => (
              <button key={t.value} onClick={() => setArticleType(t.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${articleType === t.value ? 'bg-accent-red text-white' : 'bg-bg-secondary border border-bg-border text-text-muted hover:text-text-primary hover:border-accent-red/30'}`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs text-text-muted uppercase tracking-wider mb-2 block">Topic / Prompt</label>
          <textarea
            value={topic} onChange={e => setTopic(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && e.ctrlKey && handleGenerate()}
            placeholder="e.g. Ronaldo breaks all-time scoring record in Champions League final..."
            rows={3} className="input-field resize-none"
          />
          <p className="text-xs text-text-muted mt-1">Be specific for best results. Press Ctrl+Enter to generate.</p>
        </div>

        <button onClick={handleGenerate} disabled={loading || !topic.trim()} className="btn-primary w-full sm:w-auto justify-center py-3 disabled:opacity-50 disabled:cursor-not-allowed">
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Generating with AI...
            </span>
          ) : (
            <span className="flex items-center gap-2"><Sparkles size={16} /> Generate Article</span>
          )}
        </button>
      </div>

      {result && (
        <div className="admin-card space-y-5 border border-accent-red/20 animate-slide-up">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h3 className="font-bold text-text-primary flex items-center gap-2">
              <Sparkles size={16} className="text-accent-red" /> Generated Article
            </h3>
            <div className="flex gap-2">
              <button onClick={() => { navigator.clipboard.writeText(result.content || ''); toast.success('Content copied!') }}
                className="btn-ghost text-sm"><Copy size={14} /> Copy HTML</button>
              <button onClick={handleUseArticle} className="btn-primary text-sm">
                <Send size={14} /> Use in Editor
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-bg-tertiary rounded-lg p-4 space-y-1">
              <p className="text-xs text-text-muted uppercase tracking-wider">SEO Title</p>
              <p className="text-sm text-text-primary font-medium">{result.seo_title}</p>
            </div>
            <div className="bg-bg-tertiary rounded-lg p-4 space-y-1">
              <p className="text-xs text-text-muted uppercase tracking-wider">Article Title</p>
              <p className="text-sm text-text-primary font-medium">{result.article_title}</p>
            </div>
          </div>

          <div className="bg-bg-tertiary rounded-lg p-4 space-y-1">
            <p className="text-xs text-text-muted uppercase tracking-wider">Summary</p>
            <p className="text-sm text-text-secondary">{result.summary}</p>
          </div>

          <div className="bg-bg-tertiary rounded-lg p-4 space-y-1">
            <p className="text-xs text-text-muted uppercase tracking-wider">Meta Description</p>
            <p className="text-sm text-text-secondary">{result.meta_description}</p>
          </div>

          {result.suggested_category && (
            <div className="bg-bg-tertiary rounded-lg p-4 space-y-1">
              <p className="text-xs text-text-muted uppercase tracking-wider">Suggested Category</p>
              <p className="text-sm text-text-primary">{result.suggested_category}</p>
            </div>
          )}

          {result.tags && (
            <div className="space-y-2">
              <p className="text-xs text-text-muted uppercase tracking-wider">Tags</p>
              <div className="flex flex-wrap gap-1.5">
                {result.tags.map((t: string, i: number) => (
                  <span key={i} className="px-2.5 py-1 bg-bg-tertiary border border-bg-border rounded-full text-xs text-text-secondary">#{t}</span>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <p className="text-xs text-text-muted uppercase tracking-wider">Content Preview</p>
            <div className="bg-bg-tertiary rounded-lg p-4 max-h-72 overflow-y-auto">
              <div className="article-content text-sm" dangerouslySetInnerHTML={{ __html: result.content || '' }} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Analytics Page ─────────────────────────────────────────────────────────

const COLORS = ['#e63946', '#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6']

export function AnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/analytics/overview').then(res => setData(res.data)).finally(() => setLoading(false))
  }, [])

  const chartData = data?.views_chart?.map(d => ({
    date: (() => { try { return format(new Date(d.date), 'MMM d') } catch { return d.date } })(),
    views: d.views
  })) || []

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
          <BarChart2 size={22} className="text-accent-red" /> Analytics
        </h1>
        <p className="text-text-muted text-sm mt-0.5">Platform performance overview — last 30 days</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? Array(4).fill(0).map((_, i) => <div key={i} className="admin-card skeleton h-24" />)
          : [
            { label: 'Published Articles', value: data?.overview.total_articles || 0, color: 'text-accent-red', bg: 'bg-accent-red/10' },
            { label: 'Total Views', value: data?.overview.total_views || 0, color: 'text-blue-400', bg: 'bg-blue-500/10' },
            { label: 'Pending Comments', value: data?.overview.pending_comments || 0, color: 'text-amber-400', bg: 'bg-amber-500/10' },
            { label: 'Team Members', value: data?.overview.total_users || 0, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          ].map(({ label, value, color, bg }) => (
            <div key={label} className="admin-card text-center">
              <p className={`text-3xl font-bold ${color}`}>{value.toLocaleString()}</p>
              <p className="text-text-muted text-sm mt-1">{label}</p>
            </div>
          ))
        }
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="admin-card">
          <h3 className="font-semibold text-text-primary mb-4">Daily Views</h3>
          {loading ? <div className="skeleton h-56 rounded" /> : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="vGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#e63946" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#e63946" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                <XAxis dataKey="date" tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 8, color: '#f5f5f5' }} />
                <Area type="monotone" dataKey="views" stroke="#e63946" strokeWidth={2} fill="url(#vGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="admin-card">
          <h3 className="font-semibold text-text-primary mb-4">Articles by Category</h3>
          {loading ? <div className="skeleton h-56 rounded" /> : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data?.category_stats || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fill: '#a0a0a0', fontSize: 11 }} axisLine={false} tickLine={false} width={90} />
                <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 8, color: '#f5f5f5' }} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {(data?.category_stats || []).map((_, i) => (
                    <rect key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Top Articles */}
      <div className="admin-card">
        <h3 className="font-semibold text-text-primary mb-5">Top Articles by Views</h3>
        {loading ? (
          <div className="space-y-3">{Array(5).fill(0).map((_, i) => <div key={i} className="skeleton h-10 rounded" />)}</div>
        ) : (data?.top_articles || []).length === 0 ? (
          <p className="text-text-muted text-sm text-center py-10">No article data yet. Publish some articles to see analytics!</p>
        ) : (
          <div className="space-y-4">
            {(data?.top_articles || []).map((a, i) => {
              const max = data?.top_articles?.[0]?.view_count || 1
              const pct = Math.round((a.view_count / max) * 100)
              return (
                <div key={a.id} className="flex items-center gap-4 group">
                  <span className="font-display text-2xl text-bg-border group-hover:text-accent-red/40 transition-colors w-8 text-center flex-shrink-0 select-none">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {a.featured_image && (
                    <img src={a.featured_image} alt="" className="w-12 h-8 object-cover rounded-md flex-shrink-0 hidden sm:block" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <p className="text-sm text-text-primary truncate font-medium">{a.title}</p>
                      <span className="text-xs text-text-muted flex-shrink-0 tabular-nums">{a.view_count.toLocaleString()} views</span>
                    </div>
                    <div className="h-1.5 bg-bg-border rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: COLORS[i % COLORS.length] }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
