import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { Toaster } from 'react-hot-toast'
import { useEffect } from 'react'

import { useAuthStore } from '@/store/authStore'
import PublicLayout from '@/components/layout/PublicLayout'
import AdminLayout from '@/components/layout/AdminLayout'

// Public pages
import HomePage from '@/pages/public/HomePage'
import ArticlePage from '@/pages/public/ArticlePage'
import CategoryPage from '@/pages/public/CategoryPage'
import TrendingPage from '@/pages/public/TrendingPage'
import SearchPage from '@/pages/public/SearchPage'
import NotFoundPage from '@/pages/public/NotFoundPage'
import { StaticPage } from '@/pages/public/OtherPages'

// Admin pages
import AdminLoginPage from '@/pages/admin/LoginPage'
import DashboardPage from '@/pages/admin/DashboardPage'
import ArticlesListPage from '@/pages/admin/ArticlesListPage'
import ArticleEditorPage from '@/pages/admin/ArticleEditorPage'
import UsersPage from '@/pages/admin/UsersPage'
import { CommentsPage, CategoriesPage, AdsPage } from '@/pages/admin/MiscAdminPages'
import { AIGeneratorPage, AnalyticsPage } from '@/pages/admin/AIAndAnalyticsPages'

// Auth guard
function RequireAuth() {
  const { isAuthenticated } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />
  return <Outlet />
}

function RequireSuperAdmin() {
  const { user } = useAuthStore()
  if (user?.role !== 'super_admin') return <Navigate to="/admin" replace />
  return <Outlet />
}

export default function App() {
  const { isAuthenticated, fetchMe } = useAuthStore()

  useEffect(() => {
    if (isAuthenticated) fetchMe()
  }, [])

  return (
    <HelmetProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a1a',
              color: '#f5f5f5',
              border: '1px solid #2a2a2a',
              borderRadius: '10px',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#e63946', secondary: '#fff' } },
          }}
        />

        <Routes>
          {/* Public routes */}
          <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
          <Route path="/article/:slug" element={<PublicLayout><ArticlePage /></PublicLayout>} />
          <Route path="/category/:slug" element={<PublicLayout><CategoryPage /></PublicLayout>} />
          <Route path="/trending" element={<PublicLayout><TrendingPage /></PublicLayout>} />
          <Route path="/search" element={<PublicLayout><SearchPage /></PublicLayout>} />
          <Route path="/about" element={<PublicLayout><StaticPage page="about" /></PublicLayout>} />
          <Route path="/contact" element={<PublicLayout><StaticPage page="contact" /></PublicLayout>} />
          <Route path="/privacy-policy" element={<PublicLayout><StaticPage page="privacy-policy" /></PublicLayout>} />
          <Route path="/terms" element={<PublicLayout><StaticPage page="terms" /></PublicLayout>} />
          <Route path="/dmca" element={<PublicLayout><StaticPage page="dmca" /></PublicLayout>} />

          {/* Admin auth */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Protected admin routes */}
          <Route element={<RequireAuth />}>
            <Route path="/admin" element={<AdminLayout><DashboardPage /></AdminLayout>} />
            <Route path="/admin/articles" element={<AdminLayout><ArticlesListPage /></AdminLayout>} />
            <Route path="/admin/articles/new" element={<AdminLayout><ArticleEditorPage /></AdminLayout>} />
            <Route path="/admin/articles/:id/edit" element={<AdminLayout><ArticleEditorPage /></AdminLayout>} />
            <Route path="/admin/categories" element={<AdminLayout><CategoriesPage /></AdminLayout>} />
            <Route path="/admin/comments" element={<AdminLayout><CommentsPage /></AdminLayout>} />
            <Route path="/admin/ads" element={<AdminLayout><AdsPage /></AdminLayout>} />
            <Route path="/admin/ai-generator" element={<AdminLayout><AIGeneratorPage /></AdminLayout>} />
            <Route path="/admin/analytics" element={<AdminLayout><AnalyticsPage /></AdminLayout>} />

            {/* Super admin only */}
            <Route element={<RequireSuperAdmin />}>
              <Route path="/admin/users" element={<AdminLayout><UsersPage /></AdminLayout>} />
            </Route>
          </Route>

          {/* 404 */}
          <Route path="*" element={<PublicLayout><NotFoundPage /></PublicLayout>} />
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  )
}
