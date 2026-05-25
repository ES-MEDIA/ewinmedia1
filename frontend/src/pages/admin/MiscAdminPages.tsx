import { useEffect, useState } from 'react'
import { Check, X, Trash2, AlertTriangle, MessageSquare, Plus, Edit, Grid3X3, Megaphone, ToggleLeft, ToggleRight } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import type { Comment, Category, Advertisement } from '@/types'

// ─── Comments Page ─────────────────────────────────────────────────────────────

export function CommentsPage() {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('pending')
  const [total, setTotal] = useState(0)

  const fetchComments = async () => {
    setLoading(true)
    try {
      const res = await api.get(`/comments/?status=${statusFilter}`)
      setComments(res.data.comments || [])
      setTotal(res.data.total || 0)
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchComments() }, [statusFilter])

  const action = async (id: number, endpoint: string, successMsg: string) => {
    try {
      await api.put(`/comments/${id}/${endpoint}`)
      toast.success(successMsg)
      fetchComments()
    } catch { toast.error('Action failed') }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this comment?')) return
    try {
      await api.delete(`/comments/${id}`)
      toast.success('Comment deleted')
      fetchComments()
    } catch { toast.error('Failed') }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Comments</h1>
          <p className="text-text-muted text-sm">{total} {statusFilter} comments</p>
        </div>
        <div className="flex gap-2">
          {['pending', 'approved', 'rejected', 'spam'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${statusFilter === s ? 'bg-accent-red text-white' : 'bg-bg-secondary border border-bg-border text-text-muted hover:text-text-primary'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="admin-card !p-0 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">{Array(5).fill(0).map((_, i) => <div key={i} className="skeleton h-20 rounded-lg" />)}</div>
        ) : comments.length === 0 ? (
          <div className="py-16 text-center text-text-muted">
            <MessageSquare size={32} className="mx-auto mb-3 opacity-30" />
            <p>No {statusFilter} comments</p>
          </div>
        ) : (
          <div className="divide-y divide-bg-border">
            {comments.map(c => (
              <div key={c.id} className="p-4 hover:bg-bg-tertiary/30 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-semibold text-sm text-text-primary">{c.author_name}</span>
                      <span className="text-text-muted text-xs">{c.author_email}</span>
                      <span className="text-text-muted text-xs">•</span>
                      <span className="text-text-muted text-xs">{format(new Date(c.created_at), 'MMM d, yyyy HH:mm')}</span>
                    </div>
                    <p className="text-sm text-text-secondary">{c.content}</p>
                    {c.article_title && (
                      <p className="text-xs text-text-muted mt-1">On: <span className="text-accent-red">{c.article_title}</span></p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {statusFilter === 'pending' && <>
                      <button onClick={() => action(c.id, 'approve', 'Approved')}
                        className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-emerald-400 hover:bg-emerald-400/10 transition-colors" title="Approve">
                        <Check size={14} />
                      </button>
                      <button onClick={() => action(c.id, 'reject', 'Rejected')}
                        className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-amber-400 hover:bg-amber-400/10 transition-colors" title="Reject">
                        <X size={14} />
                      </button>
                      <button onClick={() => action(c.id, 'spam', 'Marked as spam')}
                        className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-orange-400 hover:bg-orange-400/10 transition-colors" title="Spam">
                        <AlertTriangle size={14} />
                      </button>
                    </>}
                    <button onClick={() => handleDelete(c.id)}
                      className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-accent-red hover:bg-accent-red/10 transition-colors" title="Delete">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Categories Page ────────────────────────────────────────────────────────

function CategoryModal({ cat, onClose, onSave }: { cat: Partial<Category> | null; onClose: () => void; onSave: () => void }) {
  const [form, setForm] = useState({ name: cat?.name || '', description: cat?.description || '', color: cat?.color || '#e63946', icon: cat?.icon || '' })
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    try {
      if (cat?.id) await api.put(`/categories/${cat.id}`, form)
      else await api.post('/categories/', form)
      toast.success(cat?.id ? 'Category updated' : 'Category created')
      onSave(); onClose()
    } catch (err: any) { toast.error(err.response?.data?.error || 'Failed') }
    finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="admin-card w-full max-w-md animate-slide-up">
        <h2 className="text-lg font-bold text-text-primary mb-5">{cat?.id ? 'Edit Category' : 'New Category'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Category name" className="input-field" />
          <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Description..." rows={2} className="input-field resize-none" />
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="text-xs text-text-muted uppercase tracking-wider mb-1.5 block">Accent Color</label>
              <div className="flex gap-2 items-center">
                <input type="color" value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))} className="w-10 h-9 rounded cursor-pointer bg-transparent border border-bg-border" />
                <input value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))} className="input-field flex-1 text-sm" />
              </div>
            </div>
            <div className="flex-1">
              <label className="text-xs text-text-muted uppercase tracking-wider mb-1.5 block">Icon (lucide name)</label>
              <input value={form.icon} onChange={e => setForm(p => ({ ...p, icon: e.target.value }))} placeholder="e.g. star" className="input-field" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Saving...' : cat?.id ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function CategoriesPage() {
  const [cats, setCats] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [modalCat, setModalCat] = useState<Partial<Category> | null | undefined>(undefined)

  const fetchCats = async () => {
    setLoading(true)
    try { const res = await api.get('/categories/admin'); setCats(res.data.categories || []) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchCats() }, [])

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this category?')) return
    try { await api.delete(`/categories/${id}`); toast.success('Deleted'); fetchCats() }
    catch { toast.error('Failed') }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Categories</h1>
        <button onClick={() => setModalCat({})} className="btn-primary"><Plus size={16} /> New Category</button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? Array(6).fill(0).map((_, i) => <div key={i} className="skeleton h-24 rounded-xl" />) :
          cats.map(c => (
            <div key={c.id} className="admin-card flex items-center gap-4 group">
              <div className="w-12 h-12 rounded-xl flex-shrink-0" style={{ backgroundColor: c.color + '22' }}>
                <div className="w-full h-full flex items-center justify-center">
                  <Grid3X3 size={20} style={{ color: c.color }} />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-text-primary">{c.name}</p>
                <p className="text-xs text-text-muted">{c.article_count || 0} articles</p>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => setModalCat(c)} className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-blue-400 hover:bg-blue-400/10 transition-colors"><Edit size={14} /></button>
                <button onClick={() => handleDelete(c.id)} className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-accent-red hover:bg-accent-red/10 transition-colors"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
      </div>
      {modalCat !== undefined && <CategoryModal cat={modalCat} onClose={() => setModalCat(undefined)} onSave={fetchCats} />}
    </div>
  )
}

// ─── Ads Page ───────────────────────────────────────────────────────────────

function AdModal({ ad, onClose, onSave }: { ad: Partial<Advertisement> | null; onClose: () => void; onSave: () => void }) {
  const [form, setForm] = useState({
    name: ad?.name || '', position: ad?.position || 'sidebar_top',
    ad_type: ad?.ad_type || 'html', content: ad?.content || '',
    image_url: ad?.image_url || '', link_url: ad?.link_url || '',
    is_active: ad?.is_active !== false,
  })
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    try {
      if (ad?.id) await api.put(`/ads/${ad.id}`, form)
      else await api.post('/ads/', form)
      toast.success(ad?.id ? 'Ad updated' : 'Ad created')
      onSave(); onClose()
    } catch { toast.error('Failed') }
    finally { setSaving(false) }
  }

  const positions = ['header_banner', 'sidebar_top', 'sidebar_bottom', 'in_article', 'footer_banner', 'homepage_hero']

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="admin-card w-full max-w-lg animate-slide-up max-h-[90vh] overflow-y-auto">
        <h2 className="text-lg font-bold text-text-primary mb-5">{ad?.id ? 'Edit Ad' : 'New Ad'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Ad name" className="input-field" />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-text-muted uppercase tracking-wider mb-1.5 block">Position</label>
              <select value={form.position} onChange={e => setForm(p => ({ ...p, position: e.target.value }))} className="input-field text-sm">
                {positions.map(p => <option key={p} value={p}>{p.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-text-muted uppercase tracking-wider mb-1.5 block">Type</label>
              <select value={form.ad_type} onChange={e => setForm(p => ({ ...p, ad_type: e.target.value as any }))} className="input-field text-sm">
                <option value="html">HTML</option>
                <option value="image">Image</option>
                <option value="script">Script</option>
              </select>
            </div>
          </div>
          {form.ad_type === 'image' ? (
            <input value={form.image_url} onChange={e => setForm(p => ({ ...p, image_url: e.target.value }))} placeholder="Image URL" className="input-field" />
          ) : (
            <textarea value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))} placeholder="HTML/script content..." rows={5} className="input-field resize-none font-mono text-sm text-green-400" />
          )}
          <input value={form.link_url} onChange={e => setForm(p => ({ ...p, link_url: e.target.value }))} placeholder="Click destination URL (optional)" className="input-field" />
          <label className="flex items-center gap-3 cursor-pointer">
            <div className={`w-10 h-5 rounded-full transition-colors relative ${form.is_active ? 'bg-emerald-500' : 'bg-bg-border'}`}
              onClick={() => setForm(p => ({ ...p, is_active: !p.is_active }))}>
              <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_active ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
            <span className="text-sm text-text-secondary">Active</span>
          </label>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function AdsPage() {
  const [ads, setAds] = useState<Advertisement[]>([])
  const [loading, setLoading] = useState(true)
  const [modalAd, setModalAd] = useState<Partial<Advertisement> | null | undefined>(undefined)

  const fetchAds = async () => {
    setLoading(true)
    try { const res = await api.get('/ads/'); setAds(res.data.ads || []) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchAds() }, [])

  const toggleActive = async (ad: Advertisement) => {
    try {
      await api.put(`/ads/${ad.id}`, { is_active: !ad.is_active })
      toast.success(ad.is_active ? 'Ad disabled' : 'Ad enabled')
      fetchAds()
    } catch { toast.error('Failed') }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this ad?')) return
    try { await api.delete(`/ads/${id}`); toast.success('Ad deleted'); fetchAds() }
    catch { toast.error('Failed') }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Advertisements</h1>
        <button onClick={() => setModalAd({})} className="btn-primary"><Plus size={16} /> New Ad</button>
      </div>

      <div className="admin-card !p-0 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">{Array(4).fill(0).map((_, i) => <div key={i} className="skeleton h-16 rounded-lg" />)}</div>
        ) : ads.length === 0 ? (
          <div className="py-16 text-center text-text-muted">
            <Megaphone size={32} className="mx-auto mb-3 opacity-30" />
            <p>No ads yet. <button onClick={() => setModalAd({})} className="text-accent-red hover:underline">Create one</button></p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-bg-border bg-bg-tertiary">
                <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">Ad</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider hidden md:table-cell">Position</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider hidden lg:table-cell">Impressions</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bg-border">
              {ads.map(a => (
                <tr key={a.id} className="hover:bg-bg-tertiary/50 transition-colors group">
                  <td className="px-4 py-3">
                    <p className="font-medium text-sm text-text-primary">{a.name}</p>
                    <p className="text-xs text-text-muted capitalize">{a.ad_type}</p>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-xs bg-bg-tertiary px-2 py-1 rounded-md text-text-secondary">{a.position.replace(/_/g, ' ')}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-text-muted hidden lg:table-cell">
                    {a.impression_count.toLocaleString()} / {a.click_count.toLocaleString()} clicks
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${a.is_active ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-gray-500/10 text-gray-400 border-gray-500/20'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${a.is_active ? 'bg-emerald-400' : 'bg-gray-400'}`} />
                      {a.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => toggleActive(a)} className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-emerald-400 hover:bg-emerald-400/10 transition-colors">
                        {a.is_active ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                      </button>
                      <button onClick={() => setModalAd(a)} className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-blue-400 hover:bg-blue-400/10 transition-colors">
                        <Edit size={14} />
                      </button>
                      <button onClick={() => handleDelete(a.id)} className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-accent-red hover:bg-accent-red/10 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {modalAd !== undefined && <AdModal ad={modalAd} onClose={() => setModalAd(undefined)} onSave={fetchAds} />}
    </div>
  )
}
