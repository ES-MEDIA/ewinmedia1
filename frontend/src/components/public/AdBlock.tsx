import { useEffect, useState } from 'react'
import api from '@/lib/api'
import type { Advertisement } from '@/types'

interface AdBlockProps {
  position: string
  className?: string
}

export function AdBlock({ position, className = '' }: AdBlockProps) {
  const [ad, setAd] = useState<Advertisement | null>(null)

  useEffect(() => {
    api.get(`/ads/public?position=${position}`).then(res => {
      const ads = res.data.ads
      if (ads && ads.length > 0) setAd(ads[0])
    }).catch(() => {})
  }, [position])

  if (!ad) {
    return (
      <div className={`bg-bg-tertiary border border-dashed border-bg-border rounded-xl flex items-center justify-center text-text-muted text-xs uppercase tracking-widest font-semibold ${className}`}>
        Advertisement
      </div>
    )
  }

  return (
    <div className={`relative overflow-hidden rounded-xl ${className}`}>
      <div className="absolute top-1 left-2 text-[9px] text-text-muted uppercase tracking-widest z-10">Advertisement</div>
      {ad.ad_type === 'image' && ad.image_url ? (
        <a href={ad.link_url || '#'} target="_blank" rel="noopener noreferrer sponsored">
          <img src={ad.image_url} alt={ad.name} className="w-full h-full object-cover" />
        </a>
      ) : ad.ad_type === 'html' && ad.content ? (
        <div dangerouslySetInnerHTML={{ __html: ad.content }} />
      ) : (
        <div className="bg-bg-tertiary border border-dashed border-bg-border h-full flex items-center justify-center text-text-muted text-xs uppercase tracking-widest font-semibold">
          {ad.name}
        </div>
      )}
    </div>
  )
}
