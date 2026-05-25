import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { formatDistanceToNow, format } from 'date-fns'

// ─── Tailwind class merge ─────────────────────────────────────────────────────

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ─── Date formatting ──────────────────────────────────────────────────────────

export function timeAgo(dateStr?: string): string {
  if (!dateStr) return ''
  try {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true })
  } catch {
    return ''
  }
}

export function formatDate(dateStr?: string, fmt = 'MMM d, yyyy'): string {
  if (!dateStr) return ''
  try {
    return format(new Date(dateStr), fmt)
  } catch {
    return ''
  }
}

// ─── Number formatting ────────────────────────────────────────────────────────

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toString()
}

// ─── Text utils ───────────────────────────────────────────────────────────────

export function truncate(text: string, maxLen: number): string {
  if (!text || text.length <= maxLen) return text
  return text.slice(0, maxLen).trimEnd() + '...'
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, '')
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// ─── Reading time ─────────────────────────────────────────────────────────────

export function readingTime(content: string): number {
  const text = stripHtml(content)
  const words = text.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}

// ─── URL utils ────────────────────────────────────────────────────────────────

export function buildArticleUrl(slug: string): string {
  return `${window.location.origin}/article/${slug}`
}

export function buildCategoryUrl(slug: string): string {
  return `${window.location.origin}/category/${slug}`
}

// ─── Share ────────────────────────────────────────────────────────────────────

export function shareToTwitter(title: string, url: string) {
  window.open(
    `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    '_blank', 'width=600,height=400'
  )
}

export function shareToFacebook(url: string) {
  window.open(
    `https://facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    '_blank', 'width=600,height=400'
  )
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

// ─── Image placeholder ────────────────────────────────────────────────────────

export function getPlaceholderImage(seed: string, w = 800, h = 450): string {
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/${w}/${h}`
}

// ─── Debounce ─────────────────────────────────────────────────────────────────

export function debounce<T extends (...args: any[]) => any>(fn: T, delay: number) {
  let timer: ReturnType<typeof setTimeout>
  return (...args: Parameters<T>) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}
