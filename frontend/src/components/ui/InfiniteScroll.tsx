import { useRef, useEffect, useCallback } from 'react'

interface InfiniteScrollProps {
  onLoadMore: () => void
  hasMore: boolean
  loading: boolean
}

/**
 * Sentinel div to attach at the bottom of a list.
 * When visible, triggers onLoadMore().
 */
export function InfiniteScrollSentinel({ onLoadMore, hasMore, loading }: InfiniteScrollProps) {
  const ref = useRef<HTMLDivElement>(null)

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0].isIntersecting && hasMore && !loading) {
        onLoadMore()
      }
    },
    [hasMore, loading, onLoadMore]
  )

  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver(handleObserver, { threshold: 0.1 })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [handleObserver])

  return (
    <div ref={ref} className="flex justify-center py-6">
      {loading && (
        <div className="flex items-center gap-2 text-text-muted text-sm">
          <div className="w-4 h-4 border-2 border-bg-border border-t-accent-red rounded-full animate-spin" />
          Loading more...
        </div>
      )}
      {!hasMore && !loading && (
        <p className="text-text-muted text-sm">You've reached the end</p>
      )}
    </div>
  )
}
