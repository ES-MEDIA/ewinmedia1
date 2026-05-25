import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Home, ArrowLeft, TrendingUp } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <>
      <Helmet>
        <title>404 — Page Not Found | Trend World</title>
      </Helmet>
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center px-4 text-center relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-accent-red/5 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 max-w-md w-full">
          {/* Logo */}
          <Link to="/" className="inline-flex items-center gap-2 mb-10">
            <div className="w-8 h-8 bg-accent-red rounded-lg flex items-center justify-center">
              <TrendingUp size={16} className="text-white" />
            </div>
            <span className="font-display text-2xl text-text-primary">
              TREND <span className="text-accent-red">WORLD</span>
            </span>
          </Link>

          {/* 404 */}
          <div className="font-display text-[120px] leading-none text-accent-red/20 select-none mb-2">
            404
          </div>

          <h1 className="font-display text-4xl text-text-primary mb-3 tracking-wide">
            PAGE NOT FOUND
          </h1>
          <p className="text-text-muted mb-8 leading-relaxed">
            The page you're looking for has been removed, renamed, or doesn't exist. Let's get you back to trending news.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/" className="btn-primary justify-center">
              <Home size={16} /> Back to Home
            </Link>
            <button onClick={() => window.history.back()} className="btn-secondary justify-center">
              <ArrowLeft size={16} /> Go Back
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
