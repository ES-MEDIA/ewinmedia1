export interface Article {
  id: number
  title: string
  slug: string
  summary?: string
  content?: string
  content_type?: 'rich' | 'html'
  featured_image?: string
  featured_image_alt?: string
  status: 'draft' | 'published' | 'scheduled' | 'archived'
  is_featured: boolean
  is_trending: boolean
  is_breaking: boolean
  view_count: number
  share_count: number
  comment_count: number
  trending_score: number
  published_at?: string
  created_at: string
  updated_at?: string
  author?: User
  category?: Category
  tags: Tag[]
  meta_title?: string
  meta_description?: string
  og_image?: string
  related?: Article[]
}

export interface Category {
  id: number
  name: string
  slug: string
  description?: string
  color: string
  icon?: string
  is_active: boolean
  article_count?: number
}

export interface Tag {
  id: number
  name: string
  slug: string
}

export interface User {
  id: number
  full_name: string
  email: string
  role: 'super_admin' | 'editor' | 'moderator'
  is_active: boolean
  avatar_url?: string
  bio?: string
  created_at?: string
  last_login?: string
}

export interface Comment {
  id: number
  article_id: number
  article_title?: string
  author_name: string
  author_email: string
  content: string
  status: 'pending' | 'approved' | 'rejected' | 'spam'
  created_at: string
}

export interface Advertisement {
  id: number
  name: string
  position: string
  ad_type: 'html' | 'image' | 'script'
  content?: string
  image_url?: string
  link_url?: string
  is_active: boolean
  impression_count: number
  click_count: number
}

export interface Analytics {
  overview: {
    total_articles: number
    total_views: number
    pending_comments: number
    total_users: number
  }
  views_chart: { date: string; views: number }[]
  top_articles: {
    id: number
    title: string
    slug: string
    view_count: number
    featured_image?: string
  }[]
  category_stats: { name: string; count: number }[]
}

export interface PaginatedResponse<T> {
  items?: T[]
  articles?: T[]
  users?: T[]
  comments?: T[]
  total: number
  pages: number
  current_page: number
}
