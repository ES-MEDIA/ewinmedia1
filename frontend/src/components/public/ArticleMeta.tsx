import { Clock, Eye, Share2 } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface ArticleMetaProps {
  publishedAt?: string
  viewCount?: number
  authorName?: string
  readingTime?: number
  className?: string
}

export function ArticleMeta({ publishedAt, viewCount, authorName, readingTime, className = '' }: ArticleMetaProps) {
  return (
    <div className={`flex items-center flex-wrap gap-4 text-text-muted text-sm ${className}`}>
      {authorName && (
        <span className="text-text-primary font-semibold">{authorName}</span>
      )}
      {publishedAt && (
        <span className="flex items-center gap-1.5">
          <Clock size={13} />
          {formatDistanceToNow(new Date(publishedAt), { addSuffix: true })}
        </span>
      )}
      {viewCount !== undefined && (
        <span className="flex items-center gap-1.5">
          <Eye size={13} />
          {viewCount.toLocaleString()}
        </span>
      )}
      {readingTime && (
        <span className="flex items-center gap-1.5">
          📖 {readingTime} min read
        </span>
      )}
    </div>
  )
}

export function SocialShare({ title, url }: { title: string; url: string }) {
  const share = (platform: string) => {
    const urls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
      facebook: `https://facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`,
      telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    }
    if (urls[platform]) window.open(urls[platform], '_blank', 'width=600,height=400')
  }

  const copyLink = async () => {
    await navigator.clipboard.writeText(url)
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-text-muted text-xs uppercase tracking-widest">Share</span>
      <button onClick={() => share('twitter')}
        className="w-8 h-8 bg-[#1da1f2]/10 hover:bg-[#1da1f2]/20 text-[#1da1f2] rounded-lg flex items-center justify-center transition-colors text-xs font-bold"
        aria-label="Share on Twitter">𝕏</button>
      <button onClick={() => share('facebook')}
        className="w-8 h-8 bg-[#1877f2]/10 hover:bg-[#1877f2]/20 text-[#1877f2] rounded-lg flex items-center justify-center transition-colors text-xs font-bold"
        aria-label="Share on Facebook">f</button>
      <button onClick={() => share('whatsapp')}
        className="w-8 h-8 bg-[#25d366]/10 hover:bg-[#25d366]/20 text-[#25d366] rounded-lg flex items-center justify-center transition-colors text-xs"
        aria-label="Share on WhatsApp">W</button>
      <button onClick={() => share('telegram')}
        className="w-8 h-8 bg-[#0088cc]/10 hover:bg-[#0088cc]/20 text-[#0088cc] rounded-lg flex items-center justify-center transition-colors text-xs"
        aria-label="Share on Telegram">T</button>
      <button onClick={copyLink}
        className="w-8 h-8 bg-bg-tertiary hover:bg-bg-border text-text-secondary rounded-lg flex items-center justify-center transition-colors"
        aria-label="Copy link">
        <Share2 size={13} />
      </button>
    </div>
  )
}
