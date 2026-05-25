import React, { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, FileText, Users, MessageSquare, BarChart2,
  Settings, LogOut, Menu, X, TrendingUp, Tag, Grid3X3,
  Megaphone, Wand2, ChevronRight
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'

const NAV = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { to: '/admin/articles', icon: FileText, label: 'Articles' },
  { to: '/admin/categories', icon: Grid3X3, label: 'Categories' },
  { to: '/admin/comments', icon: MessageSquare, label: 'Comments' },
  { to: '/admin/ads', icon: Megaphone, label: 'Advertisements' },
  { to: '/admin/ai-generator', icon: Wand2, label: 'AI Generator' },
  { to: '/admin/analytics', icon: BarChart2, label: 'Analytics' },
  { to: '/admin/users', icon: Users, label: 'Users', superAdminOnly: true },
]

function Sidebar({ mobile = false, onClose }: { mobile?: boolean; onClose?: () => void }) {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/admin/login')
  }

  const links = NAV.filter(n => !n.superAdminOnly || user?.role === 'super_admin')

  return (
    <div className={`flex flex-col h-full bg-bg-secondary border-r border-bg-border ${mobile ? 'w-full' : 'w-64'}`}>
      {/* Logo */}
      <div className="p-5 border-b border-bg-border flex items-center justify-between">
        <Link to="/" target="_blank" className="flex items-center gap-2">
          <div className="w-7 h-7 bg-accent-red rounded-lg flex items-center justify-center">
            <TrendingUp size={14} className="text-white" />
          </div>
          <span className="font-display text-xl text-text-primary">TREND <span className="text-accent-red">WORLD</span></span>
        </Link>
        {mobile && onClose && (
          <button onClick={onClose} className="text-text-muted hover:text-text-primary">
            <X size={20} />
          </button>
        )}
      </div>

      {/* User */}
      <div className="p-4 border-b border-bg-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-accent-red/20 rounded-full flex items-center justify-center text-accent-red font-bold text-sm">
            {user?.full_name?.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-text-primary truncate">{user?.full_name}</p>
            <p className="text-xs text-text-muted capitalize">{user?.role?.replace('_', ' ')}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {links.map(({ to, icon: Icon, label, exact }) => (
          <NavLink
            key={to} to={to} end={exact}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
              ${isActive ? 'bg-accent-red/10 text-accent-red border border-accent-red/20' : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'}`
            }
          >
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-bg-border space-y-1">
        <Link to="/" target="_blank" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-all">
          <ChevronRight size={17} />
          <span>View Site</span>
        </Link>
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-text-secondary hover:text-accent-red hover:bg-accent-red/10 transition-all">
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileSidebarOpen(false)} />
          <div className="relative z-10 w-64">
            <Sidebar mobile onClose={() => setMobileSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar (mobile) */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-bg-secondary border-b border-bg-border">
          <button onClick={() => setMobileSidebarOpen(true)} className="btn-ghost p-2">
            <Menu size={20} />
          </button>
          <span className="font-display text-xl text-text-primary">TREND <span className="text-accent-red">WORLD</span></span>
          <div />
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-bg-primary p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
