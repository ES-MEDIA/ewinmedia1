import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Clock, Eye, Share2, Facebook, Twitter, Link2 } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import type { Article, Comment } from '@/types'
import { ArticleCard } from '@/components/public/ArticleCard'
import { AdBlock } from '@/components/public/AdBlock'

export default function ArticlePage() {
  const { slug } = useParams<{ slug: string }>()
  const [article, setArticle] = useState<Article | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [commentForm, setCommentForm] = useState({ author_name: '', author_email: '', content: '' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    Promise.all([
      api.get(`/articles/public/${slug}`),
      api.get(`/comments/public/${slug}`),
    ]).then(([aRes, cRes]) => {
      setArticle(aRes.data.article)
      setComments(cRes.data.comments || [])
    }).catch(() => {}).finally(() => setLoading(false))
  }, [slug])

  const handleShare = async (platform: string) => {
    const url = window.location.href
    const title = article?.title || ''
    if (platform === 'copy') {
      await navigator.clipboard.writeText(url)
      toast.success('Link copied!')
      return
    }
    const urls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
      facebook: `https://facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    }
    window.open(urls[platform], '_blank', 'width=600,height=400')
  }

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await api.post('/comments/public', { ...commentForm, article_slug: slug })
      toast.success('Comment submitted for review!')
      setCommentForm({ author_name: '', author_email: '', content: '' })
    } catch { toast.error('Failed to submit comment') }
    finally { setSubmitting(false) }
  }

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
      <div className="skeleton h-8 w-1/3 rounded" />
      <div className="skeleton h-14 rounded" />
      <div className="skeleton h-6 w-2/3 rounded" />
      <div className="skeleton h-96 rounded-2xl" />
    </div>
  )

  if (!article) return (
    <div className="max-w-4xl mx-auto px-4 py-20 text-center">
      <h1 className="font-display text-4xl text-text-primary mb-4">Article Not Found</h1>
      <Link to="/" className="btn-primary">Go Home</Link>
    </div>
  )

  const canonicalUrl = `${window.location.origin}/article/${article.slug}`

  return (
    <>
      <Helmet>
        <title>{article.meta_title || article.title} — Trend World</title>
        <meta name="description" content={article.meta_description || article.summary || ''} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={article.meta_title || article.title} />
        <meta property="og:description" content={article.meta_description || article.summary || ''} />
        <meta property="og:image" content={article.og_image || article.featured_image || ''} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="article" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'NewsArticle',
          headline: article.title,
          image: [article.featured_image],
          datePublished: article.published_at,
          dateModified: article.updated_at,
          author: [{ '@type': 'Person', name: article.author?.full_name }],
          publisher: { '@type': 'Organization', name: 'Trend World' },
          description: article.summary,
        })}</script>
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <article className="lg:col-span-2 space-y-6">
            {/* Meta */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 flex-wrap">
                {article.category && (
                  <Link to={`/category/${article.category.slug}`}
                    className="category-badge font-bold"
                    style={{ backgroundColor: article.category.color + '22', color: article.category.color }}>
                    {article.category.name}
                  </Link>
                )}
                {article.is_breaking && (
                  <span className="category-badge bg-accent-red text-white flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" /> Breaking
                  </span>
                )}
              </div>
              <h1 className="font-display text-4xl md:text-5xl text-text-primary leading-tight">{article.title}</h1>
              {article.summary && <p className="text-text-secondary text-lg leading-relaxed">{article.summary}</p>}
              <div className="flex items-center justify-between flex-wrap gap-3 py-4 border-y border-bg-border">
                <div className="flex items-center gap-4 text-text-muted text-sm">
                  {article.author && (
                    <span className="text-text-primary font-semibold">{article.author.full_name}</span>
                  )}
                  {article.published_at && (
                    <span className="flex items-center gap-1.5">
                      <Clock size={14} />
                      {formatDistanceToNow(new Date(article.published_at), { addSuffix: true })}
                    </span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <Eye size={14} />{article.view_count.toLocaleString()} views
                  </span>
                </div>
                {/* Share buttons */}
                <div className="flex items-center gap-2">
                  <span className="text-text-muted text-xs uppercase tracking-widest">Share</span>
                  <button onClick={() => handleShare('twitter')} className="w-8 h-8 bg-[#1da1f2]/10 hover:bg-[#1da1f2]/20 text-[#1da1f2] rounded-lg flex items-center justify-center transition-colors">
                    <Twitter size={14} />
                  </button>
                  <button onClick={() => handleShare('facebook')} className="w-8 h-8 bg-[#1877f2]/10 hover:bg-[#1877f2]/20 text-[#1877f2] rounded-lg flex items-center justify-center transition-colors">
                    <Facebook size={14} />
                  </button>
                  <button onClick={() => handleShare('copy')} className="w-8 h-8 bg-bg-tertiary hover:bg-bg-border text-text-secondary rounded-lg flex items-center justify-center transition-colors">
                    <Link2 size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* Featured Image */}
            {article.featured_image && (
              <figure className="rounded-2xl overflow-hidden">
                <img src={article.featured_image} alt={article.featured_image_alt || article.title} className="w-full object-cover" />
                {article.featured_image_alt && (
                  <figcaption className="text-text-muted text-xs text-center mt-2">{article.featured_image_alt}</figcaption>
                )}
              </figure>
            )}

            {/* In-article ad */}
            <AdBlock position="in_article" className="h-24" />

            {/* Content */}
            <div className="article-content" dangerouslySetInnerHTML={{ __html: article.content || '' }} />

            {/* Tags */}
            {article.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-4 border-t border-bg-border">
                {article.tags.map(tag => (
                  <span key={tag.id} className="px-3 py-1 bg-bg-tertiary border border-bg-border rounded-full text-sm text-text-secondary hover:text-accent-red hover:border-accent-red/30 cursor-pointer transition-colors">
                    #{tag.name}
                  </span>
                ))}
              </div>
            )}

            {/* Comments */}
            <section className="space-y-6 pt-6 border-t border-bg-border">
              <h3 className="font-display text-2xl text-text-primary">COMMENTS ({comments.length})</h3>

              {/* Comment form */}
              <form onSubmit={handleCommentSubmit} className="admin-card space-y-4">
                <h4 className="font-semibold text-text-primary">Leave a Comment</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input required placeholder="Your name" value={commentForm.author_name}
                    onChange={e => setCommentForm(p => ({ ...p, author_name: e.target.value }))}
                    className="input-field" />
                  <input required type="email" placeholder="Your email" value={commentForm.author_email}
                    onChange={e => setCommentForm(p => ({ ...p, author_email: e.target.value }))}
                    className="input-field" />
                </div>
                <textarea required rows={4} placeholder="Write your comment..."
                  value={commentForm.content}
                  onChange={e => setCommentForm(p => ({ ...p, content: e.target.value }))}
                  className="input-field resize-none" />
                <button type="submit" disabled={submitting} className="btn-primary">
                  {submitting ? 'Submitting...' : 'Post Comment'}
                </button>
              </form>

              {/* Comments list */}
              <div className="space-y-4">
                {comments.map(comment => (
                  <div key={comment.id} className="admin-card">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-text-primary">{comment.author_name}</span>
                      <span className="text-text-muted text-xs">
                        {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-text-secondary text-sm">{comment.content}</p>
                  </div>
                ))}
              </div>
            </section>
          </article>

          {/* Sidebar */}
          <aside className="space-y-6">
            <AdBlock position="sidebar_top" className="h-60" />

            {/* Related */}
            {article.related && article.related.length > 0 && (
              <div>
                <h3 className="font-display text-xl text-text-primary mb-4">RELATED STORIES</h3>
                <div className="space-y-4">
                  {article.related.map(a => (
                    <ArticleCard key={a.id} article={a} variant="horizontal" />
                  ))}
                </div>
              </div>
            )}

            <AdBlock position="sidebar_bottom" className="h-60" />
          </aside>
        </div>
      </div>
    </>
  )
}
