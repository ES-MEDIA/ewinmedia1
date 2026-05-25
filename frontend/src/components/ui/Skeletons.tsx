export function ArticlePageSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-5">
          <div className="skeleton h-5 w-24 rounded" />
          <div className="skeleton h-12 rounded" />
          <div className="skeleton h-12 w-3/4 rounded" />
          <div className="skeleton h-5 w-full rounded" />
          <div className="skeleton h-5 w-5/6 rounded" />
          <div className="skeleton h-64 rounded-2xl" />
          <div className="space-y-3">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="skeleton h-4 rounded" style={{ width: `${85 + Math.random() * 15}%` }} />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="skeleton h-60 rounded-xl" />
          <div className="skeleton h-60 rounded-xl" />
        </div>
      </div>
    </div>
  )
}

export function HomePageSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="skeleton h-[520px] rounded-2xl" />
        </div>
        <div className="space-y-4">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="flex gap-3">
              <div className="skeleton w-24 h-16 rounded-lg flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3 w-16 rounded" />
                <div className="skeleton h-4 rounded" />
                <div className="skeleton h-4 w-3/4 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array(8).fill(0).map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="skeleton aspect-[16/9] rounded-xl" />
            <div className="skeleton h-4 rounded" />
            <div className="skeleton h-4 w-2/3 rounded" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2 p-4">
      {Array(rows).fill(0).map((_, i) => (
        <div key={i} className="skeleton h-12 rounded-lg" />
      ))}
    </div>
  )
}

export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array(count).fill(0).map((_, i) => (
        <div key={i} className="space-y-3">
          <div className="skeleton h-40 rounded-xl" />
          <div className="skeleton h-4 rounded" />
          <div className="skeleton h-4 w-2/3 rounded" />
        </div>
      ))}
    </div>
  )
}
