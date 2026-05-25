import { useEffect, useState } from 'react'
import { Plus, Search, Edit, Trash2, UserCheck, UserX, Key, Shield } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import type { User } from '@/types'
import { useAuthStore } from '@/store/authStore'

const ROLE_COLORS: Record<string, string> = {
  super_admin: 'bg-accent-red/10 text-accent-red border-accent-red/20',
  editor: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  moderator: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
}

function UserModal({ user, onClose, onSave }: { user: Partial<User> | null; onClose: () => void; onSave: () => void }) {
  const isEdit = !!user?.id
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    role: user?.role || 'editor',
    is_active: user?.is_active !== false,
    password: '',
  })
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (isEdit) {
        await api.put(`/admin/users/${user!.id}`, { full_name: form.full_name, email: form.email, role: form.role, is_active: form.is_active })
        toast.success('User updated')
      } else {
        if (!form.password || form.password.length < 8) { toast.error('Password must be 8+ chars'); setSaving(false); return }
        await api.post('/admin/users/', form)
        toast.success('User created')
      }
      onSave()
      onClose()
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed')
    } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="admin-card w-full max-w-md animate-slide-up">
        <h2 className="text-lg font-bold text-text-primary mb-5">{isEdit ? 'Edit User' : 'New User'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-text-muted uppercase tracking-wider mb-1.5 block">Full Name</label>
            <input required value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))}
              placeholder="John Doe" className="input-field" />
          </div>
          <div>
            <label className="text-xs text-text-muted uppercase tracking-wider mb-1.5 block">Email</label>
            <input required type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              placeholder="user@trendworld.com" className="input-field" />
          </div>
          {!isEdit && (
            <div>
              <label className="text-xs text-text-muted uppercase tracking-wider mb-1.5 block">Password</label>
              <input required type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                placeholder="Min 8 characters" className="input-field" />
            </div>
          )}
          <div>
            <label className="text-xs text-text-muted uppercase tracking-wider mb-1.5 block">Role</label>
            <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value as any }))} className="input-field">
              <option value="editor">Editor</option>
              <option value="moderator">Moderator</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <div className={`w-10 h-5 rounded-full transition-colors relative ${form.is_active ? 'bg-emerald-500' : 'bg-bg-border'}`}
              onClick={() => setForm(p => ({ ...p, is_active: !p.is_active }))}>
              <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_active ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
            <span className="text-sm text-text-secondary">Account Active</span>
          </label>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? 'Saving...' : isEdit ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function ResetPasswordModal({ user, onClose }: { user: User; onClose: () => void }) {
  const [password, setPassword] = useState('')
  const [saving, setSaving] = useState(false)

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 8) { toast.error('Min 8 characters'); return }
    setSaving(true)
    try {
      await api.put(`/admin/users/${user.id}/reset-password`, { password })
      toast.success('Password reset successfully')
      onClose()
    } catch { toast.error('Failed') }
    finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="admin-card w-full max-w-sm animate-slide-up">
        <h2 className="text-lg font-bold text-text-primary mb-1">Reset Password</h2>
        <p className="text-text-muted text-sm mb-5">For: {user.full_name}</p>
        <form onSubmit={handleReset} className="space-y-4">
          <input required type="password" value={password} onChange={e => setPassword(e.target.value)}
            placeholder="New password (min 8 chars)" className="input-field" />
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? 'Resetting...' : 'Reset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function UsersPage() {
  const { user: currentUser } = useAuthStore()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalUser, setModalUser] = useState<Partial<User> | null | undefined>(undefined)
  const [resetUser, setResetUser] = useState<User | null>(null)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const res = await api.get(`/admin/users/?search=${search}`)
      setUsers(res.data.users || [])
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchUsers() }, [search])

  const handleToggleActive = async (user: User) => {
    const endpoint = user.is_active ? 'deactivate' : 'activate'
    try {
      await api.put(`/admin/users/${user.id}/${endpoint}`)
      toast.success(`User ${user.is_active ? 'deactivated' : 'activated'}`)
      fetchUsers()
    } catch { toast.error('Failed') }
  }

  const handleDelete = async (user: User) => {
    if (!confirm(`Delete ${user.full_name}? This cannot be undone.`)) return
    try {
      await api.delete(`/admin/users/${user.id}`)
      toast.success('User deleted')
      fetchUsers()
    } catch (err: any) { toast.error(err.response?.data?.error || 'Failed') }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Users</h1>
          <p className="text-text-muted text-sm mt-0.5">{users.length} total users</p>
        </div>
        <button onClick={() => setModalUser({})} className="btn-primary"><Plus size={16} /> New User</button>
      </div>

      <div className="relative max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search users..." className="input-field pl-9 text-sm" />
      </div>

      <div className="admin-card !p-0 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">{Array(5).fill(0).map((_, i) => <div key={i} className="skeleton h-14 rounded-lg" />)}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-bg-border bg-bg-tertiary">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">User</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider hidden md:table-cell">Role</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider hidden lg:table-cell">Last Login</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider hidden lg:table-cell">Joined</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bg-border">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-bg-tertiary/50 transition-colors group">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-accent-red/10 flex items-center justify-center text-accent-red font-bold text-sm flex-shrink-0">
                          {u.full_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-text-primary">{u.full_name}
                            {u.id === currentUser?.id && <span className="text-xs text-text-muted ml-1">(you)</span>}
                          </p>
                          <p className="text-xs text-text-muted">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${ROLE_COLORS[u.role]}`}>
                        <Shield size={10} />
                        {u.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${u.is_active ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${u.is_active ? 'bg-emerald-400' : 'bg-red-400'}`} />
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-text-muted hidden lg:table-cell">
                      {u.last_login ? format(new Date(u.last_login), 'MMM d, HH:mm') : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-text-muted hidden lg:table-cell">
                      {u.created_at ? format(new Date(u.created_at), 'MMM d, yyyy') : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => setModalUser(u)} className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-blue-400 hover:bg-blue-400/10 transition-colors" title="Edit">
                          <Edit size={14} />
                        </button>
                        <button onClick={() => handleToggleActive(u)}
                          className={`w-7 h-7 flex items-center justify-center rounded-md transition-colors ${u.is_active ? 'text-text-muted hover:text-amber-400 hover:bg-amber-400/10' : 'text-text-muted hover:text-emerald-400 hover:bg-emerald-400/10'}`}
                          title={u.is_active ? 'Deactivate' : 'Activate'}>
                          {u.is_active ? <UserX size={14} /> : <UserCheck size={14} />}
                        </button>
                        <button onClick={() => setResetUser(u)} className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-purple-400 hover:bg-purple-400/10 transition-colors" title="Reset Password">
                          <Key size={14} />
                        </button>
                        {u.id !== currentUser?.id && (
                          <button onClick={() => handleDelete(u)} className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-accent-red hover:bg-accent-red/10 transition-colors" title="Delete">
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalUser !== undefined && (
        <UserModal user={modalUser} onClose={() => setModalUser(undefined)} onSave={fetchUsers} />
      )}
      {resetUser && (
        <ResetPasswordModal user={resetUser} onClose={() => setResetUser(null)} />
      )}
    </div>
  )
}
