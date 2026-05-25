import { Link } from 'react-router-dom'
import { Clock, Eye } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import type { Article } from '@/types'

interface ArticleCardProps {
  article: Article
  variant?: 'default' | 'horizontal' | 'featured' | 'compact'
}

export function ArticleCard({ article, variant = 'default' }: ArticleCardProps) {
  const timeAgo = article.published_at
    ? formatDistanceToNow(new Date(article.published_at), { addSuffix: true })
    : ''

  if (variant === 'featured') {
    return (
      <Link to={`/article/${article.slug}`} className="relative block h-[520px] md:h-[600px] rounded-2xl overflow-hidden group">
        <img
          src={article.featured_image || '/placeholder.jpg'}
          alt={article.featured_image_alt || article.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="eager"
        />
        <div className="hero-gradient absolute inset-0" />
        {article.is_breaking && (
          <div className="absolute top-4 left-4 flex items-center gap-2 bg-accent-red text-white text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full animate-pulse-red">
            <span className="w-1.5 h-1.5 bg-white rounded-full" />
            Breaking
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
          {article.category && (
            <span className="category-badge mb-3 inline-block" style={{ backgroundColor: article.category.color + '22', color: article.category.color }}>
              {article.category.name}
            </span>
          )}
          <h2 className="font-display text-3xl md:text-5xl text-white leading-tight mb-3 group-hover:text-accent-red transition-colors">
            {article.title}
          </h2>
          <p className="text-gray-300 text-sm md:text-base line-clamp-2 mb-4 max-w-2xl">
            {article.summary}
          </p>
          <div className="flex items-center gap-4 text-gray-400 text-sm">
            {article.author && <span className="font-medium text-white">{article.author.full_name}</span>}
            <span className="flex items-center gap-1"><Clock size={13} />{timeAgo}</span>
            <span className="flex items-center gap-1"><Eye size={13} />{article.view_count.toLocaleString()}</span>
          </div>
        </div>
      </Link>
    )
  }

  if (variant === 'horizontal') {
    return (
      <Link to={`/article/${article.slug}`} className="flex gap-4 group">
        <div className="w-28 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-bg-tertiary">
          {article.featured_image && (
            <img src={article.featured_image} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          {article.category && (
            <span className="text-xs font-bold uppercase tracking-widest mb-1 block" style={{ color: article.category.color }}>
              {article.category.name}
            </span>
          )}
          <h3 className="font-semibold text-text-primary text-sm leading-snug line-clamp-2 group-hover:text-accent-red transition-colors">
            {article.title}
          </h3>
          <div className="flex items-center gap-3 mt-1 text-text-muted text-xs">
            <span className="flex items-center gap-1"><Clock size={11} />{timeAgo}</span>
            <span className="flex items-center gap-1"><Eye size={11} />{article.view_count.toLocaleString()}</span>
          </div>
        </div>
      </Link>
    )
  }

  if (variant === 'compact') {
    return (
      <Link to={`/article/${article.slug}`} className="flex items-center gap-3 py-3 border-b border-bg-border last:border-0 group">
        <div className="w-2 h-2 bg-accent-red rounded-full flex-shrink-0" />
        <span className="text-sm text-text-secondary group-hover:text-text-primary transition-colors line-clamp-1">{article.title}</span>
      </Link>
    )
  }

  return (
    <Link to={`/article/${article.slug}`} className="card-hover flex flex-col group">
      <div className="relative aspect-[16/9] overflow-hidden bg-bg-tertiary">
        {article.featured_image ? (
          <img
            src={article.featured_image}
            alt={article.featured_image_alt || article.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-bg-tertiary">
            <span className="text-text-muted text-xs">No image</span>
          </div>
        )}
        {article.is_trending && (
          <div className="absolute top-3 right-3 bg-accent-red text-white text-xs font-bold uppercase px-2 py-1 rounded-md">
            🔥 Trending
          </div>
        )}
      </div>
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center justify-between mb-2">
          {article.category && (
            <span className="category-badge text-xs" style={{ backgroundColor: article.category.color + '22', color: article.category.color }}>
              {article.category.name}
            </span>
          )}
          <span className="text-text-muted text-xs flex items-center gap-1"><Clock size={11} />{timeAgo}</span>
        </div>
        <h3 className="font-bold text-text-primary leading-snug mb-2 line-clamp-2 group-hover:text-accent-red transition-colors">
          {article.title}
        </h3>
        {article.summary && (
          <p className="text-text-muted text-sm line-clamp-2 flex-1">{article.summary}</p>
        )}
        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-bg-border text-text-muted text-xs">
          {article.author && <span className="text-text-secondary font-medium">{article.author.full_name}</span>}
          <span className="ml-auto flex items-center gap-1"><Eye size={12} />{article.view_count.toLocaleString()}</span>
        </div>
      </div>
    </Link>
  )
}

export function ArticleCardSkeleton() {
  return (
    <div className="card flex flex-col">
      <div className="skeleton aspect-[16/9]" />
      <div className="p-5 space-y-3">
        <div className="skeleton h-4 w-24 rounded" />
        <div className="skeleton h-5 w-full rounded" />
        <div className="skeleton h-5 w-3/4 rounded" />
        <div className="skeleton h-4 w-1/2 rounded" />
      </div>
    </div>
  )
}
