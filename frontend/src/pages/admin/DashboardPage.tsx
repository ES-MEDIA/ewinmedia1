import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, Eye, MessageSquare, Users, TrendingUp, ArrowRight, Clock } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { format } from 'date-fns'
import api from '@/lib/api'
import type { Analytics } from '@/types'

const COLORS = ['#e63946', '#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6']

function StatCard({ icon: Icon, label, value, color = 'red', sub }: {
  icon: any; label: string; value: string | number; color?: string; sub?: string
}) {
  const colors: Record<string, string> = {
    red: 'bg-accent-red/10 text-accent-red',
    blue: 'bg-blue-500/10 text-blue-400',
    green: 'bg-emerald-500/10 text-emerald-400',
    yellow: 'bg-amber-500/10 text-amber-400',
  }
  return (
    <div className="stat-card">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${colors[color]}`}>
        <Icon size={22} />
      </div>
      <div>
        <p className="text-text-muted text-sm">{label}</p>
        <p className="text-2xl font-bold text-text-primary">{typeof value === 'number' ? value.toLocaleString() : value}</p>
        {sub && <p className="text-xs text-text-muted mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [data, setData] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/analytics/overview')
      .then(res => setData(res.data))
      .finally(() => setLoading(false))
  }, [])

  const chartData = data?.views_chart?.map(d => ({
    date: format(new Date(d.date), 'MMM d'),
    views: d.views
  })) || []

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
          <p className="text-text-muted text-sm mt-0.5">Welcome back. Here's what's happening.</p>
        </div>
        <Link to="/admin/articles/new" className="btn-primary">
          + New Article
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading ? Array(4).fill(0).map((_, i) => (
          <div key={i} className="stat-card"><div className="skeleton w-12 h-12 rounded-xl" /><div className="space-y-2 flex-1"><div className="skeleton h-3 w-24 rounded" /><div className="skeleton h-6 w-16 rounded" /></div></div>
        )) : <>
          <StatCard icon={FileText} label="Published Articles" value={data?.overview.total_articles || 0} color="red" />
          <StatCard icon={Eye} label="Total Views" value={data?.overview.total_views || 0} color="blue" />
          <StatCard icon={MessageSquare} label="Pending Comments" value={data?.overview.pending_comments || 0} color="yellow" sub="Awaiting moderation" />
          <StatCard icon={Users} label="Total Users" value={data?.overview.total_users || 0} color="green" />
        </>}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Views Chart */}
        <div className="lg:col-span-2 admin-card">
          <h3 className="font-semibold text-text-primary mb-4">Views (Last 30 Days)</h3>
          {loading ? <div className="skeleton h-56 rounded" /> : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#e63946" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#e63946" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                <XAxis dataKey="date" tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 8, color: '#f5f5f5' }} />
                <Area type="monotone" dataKey="views" stroke="#e63946" strokeWidth={2} fill="url(#viewsGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Category Stats */}
        <div className="admin-card">
          <h3 className="font-semibold text-text-primary mb-4">Articles by Category</h3>
          {loading ? <div className="skeleton h-56 rounded" /> : (
            data?.category_stats?.length ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={data.category_stats} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                    {data.category_stats.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 8, color: '#f5f5f5' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="text-text-muted text-sm text-center py-16">No data yet</p>
          )}
          <div className="mt-2 space-y-1">
            {data?.category_stats?.slice(0, 4).map((c, i) => (
              <div key={c.name} className="flex items-center gap-2 text-xs text-text-secondary">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                <span className="flex-1 truncate">{c.name}</span>
                <span className="font-medium">{c.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Articles */}
      <div className="admin-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-text-primary flex items-center gap-2">
            <TrendingUp size={18} className="text-accent-red" /> Top Performing Articles
          </h3>
          <Link to="/admin/articles" className="text-accent-red text-sm hover:underline flex items-center gap-1">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        {loading ? (
          <div className="space-y-3">
            {Array(5).fill(0).map((_, i) => <div key={i} className="skeleton h-14 rounded-lg" />)}
          </div>
        ) : (
          <div className="space-y-2">
            {data?.top_articles?.map((a, i) => (
              <div key={a.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-bg-tertiary transition-colors group">
                <span className="font-display text-2xl text-bg-border group-hover:text-accent-red/30 transition-colors w-8 text-center flex-shrink-0">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {a.featured_image && (
                  <img src={a.featured_image} alt="" className="w-12 h-8 object-cover rounded-md flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">{a.title}</p>
                </div>
                <span className="text-xs text-text-muted flex items-center gap-1 flex-shrink-0">
                  <Eye size={12} /> {a.view_count.toLocaleString()}
                </span>
                <Link to={`/admin/articles/${a.id}/edit`} className="text-accent-red opacity-0 group-hover:opacity-100 transition-opacity text-xs">
                  Edit
                </Link>
              </div>
            ))}
            {!data?.top_articles?.length && (
              <p className="text-text-muted text-sm text-center py-8">No articles yet. <Link to="/admin/articles/new" className="text-accent-red hover:underline">Create one!</Link></p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
