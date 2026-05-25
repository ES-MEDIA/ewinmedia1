"""
Trending score calculation.
Run this periodically (cron / Celery beat) to update trending scores.
Score = (views_last_24h * 3) + (views_last_7d) + (comment_count * 2) + recency_bonus
"""
from datetime import datetime, timezone, timedelta
from sqlalchemy import func

from app.models.models import db, Article, ArticleView


def calculate_trending_scores():
    """Recalculate trending_score for all published articles."""
    now = datetime.now(timezone.utc)
    h24 = now - timedelta(hours=24)
    d7 = now - timedelta(days=7)

    articles = Article.query.filter_by(status='published').all()

    for article in articles:
        views_24h = ArticleView.query.filter(
            ArticleView.article_id == article.id,
            ArticleView.viewed_at >= h24
        ).count()

        views_7d = ArticleView.query.filter(
            ArticleView.article_id == article.id,
            ArticleView.viewed_at >= d7
        ).count()

        # Recency bonus: articles published in last 48h get a boost
        recency_bonus = 0
        if article.published_at:
            age_hours = (now - article.published_at.replace(tzinfo=timezone.utc)).total_seconds() / 3600
            if age_hours < 48:
                recency_bonus = max(0, 100 - age_hours * 2)

        score = (views_24h * 3) + views_7d + (article.comment_count * 2) + recency_bonus
        article.trending_score = round(score, 2)

        # Auto-mark as trending if score > threshold
        article.is_trending = score > 50

    try:
        db.session.commit()
        return len(articles)
    except Exception as e:
        db.session.rollback()
        raise e


def update_daily_analytics():
    """Aggregate daily analytics snapshot."""
    from app.models.models import Analytics
    from datetime import date

    today = date.today()
    existing = Analytics.query.filter_by(date=today).first()
    if not existing:
        existing = Analytics(date=today)
        db.session.add(existing)

    existing.total_views = db.session.query(func.count(ArticleView.id)).filter(
        func.date(ArticleView.viewed_at) == today
    ).scalar() or 0

    existing.unique_visitors = db.session.query(
        func.count(func.distinct(ArticleView.ip_address))
    ).filter(func.date(ArticleView.viewed_at) == today).scalar() or 0

    existing.new_articles = Article.query.filter(
        func.date(Article.published_at) == today,
        Article.status == 'published'
    ).count()

    from app.models.models import Comment
    existing.new_comments = Comment.query.filter(
        func.date(Comment.created_at) == today
    ).count()

    # Top 5 articles today
    top = db.session.query(
        Article.id, Article.title, Article.slug,
        func.count(ArticleView.id).label('views')
    ).join(ArticleView).filter(
        func.date(ArticleView.viewed_at) == today
    ).group_by(Article.id).order_by(func.count(ArticleView.id).desc()).limit(5).all()

    existing.top_articles = [
        {'id': r.id, 'title': r.title, 'slug': r.slug, 'views': r.views}
        for r in top
    ]

    db.session.commit()
