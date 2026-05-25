from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required
from datetime import datetime, date, timedelta
from sqlalchemy import func

from app.models.models import db, Article, ArticleView, Comment, User, Analytics
from app.middleware.auth_middleware import require_admin

analytics_bp = Blueprint('analytics', __name__)
ai_bp = Blueprint('ai', __name__)


@analytics_bp.route('/overview', methods=['GET'])
@jwt_required()
@require_admin
def get_overview():
    today = date.today()
    thirty_days_ago = today - timedelta(days=30)

    total_articles = Article.query.filter_by(status='published').count()
    total_views = db.session.query(func.sum(Article.view_count)).scalar() or 0
    pending_comments = Comment.query.filter_by(status='pending').count()
    total_users = User.query.count()

    # Views over last 30 days
    views_data = db.session.query(
        func.date(ArticleView.viewed_at).label('date'),
        func.count(ArticleView.id).label('views')
    ).filter(
        ArticleView.viewed_at >= thirty_days_ago
    ).group_by(func.date(ArticleView.viewed_at)).order_by('date').all()

    # Top articles
    top_articles = Article.query.filter_by(status='published')\
        .order_by(Article.view_count.desc()).limit(10).all()

    # Articles by category
    from app.models.models import Category
    category_stats = db.session.query(
        Category.name, func.count(Article.id).label('count')
    ).join(Article, Article.category_id == Category.id)\
    .filter(Article.status == 'published')\
    .group_by(Category.name).all()

    return jsonify({
        'overview': {
            'total_articles': total_articles,
            'total_views': total_views,
            'pending_comments': pending_comments,
            'total_users': total_users,
        },
        'views_chart': [
            {'date': str(row.date), 'views': row.views}
            for row in views_data
        ],
        'top_articles': [
            {
                'id': a.id, 'title': a.title, 'slug': a.slug,
                'view_count': a.view_count, 'featured_image': a.featured_image
            }
            for a in top_articles
        ],
        'category_stats': [
            {'name': row.name, 'count': row.count}
            for row in category_stats
        ],
    }), 200


@analytics_bp.route('/trending', methods=['GET'])
@jwt_required()
@require_admin
def get_trending_analytics():
    articles = Article.query.filter_by(status='published')\
        .order_by(Article.trending_score.desc()).limit(20).all()
    return jsonify({
        'articles': [
            {
                'id': a.id, 'title': a.title,
                'trending_score': a.trending_score,
                'view_count': a.view_count,
            }
            for a in articles
        ]
    }), 200


# ─── AI Routes ────────────────────────────────────────────────────────────────

@ai_bp.route('/generate', methods=['POST'])
@jwt_required()
@require_admin
def generate_article():
    data = request.get_json()
    topic = data.get('topic', '')
    article_type = data.get('type', 'news')  # news, trending, sports, tech, celebrity

    if not topic:
        return jsonify({'error': 'Topic is required'}), 400

    api_key = current_app.config.get('ANTHROPIC_API_KEY')
    if not api_key:
        return jsonify({'error': 'AI service not configured'}), 503

    try:
        import anthropic
        client = anthropic.Anthropic(api_key=api_key)

        prompt = f"""You are a professional journalist for Trend World, a premium media platform.

Generate a complete, SEO-optimized news article about: {topic}
Article type: {article_type}

Respond ONLY in this exact JSON format (no markdown, no extra text):
{{
  "seo_title": "SEO-optimized title (50-60 chars)",
  "article_title": "Engaging article headline",
  "summary": "2-3 sentence compelling summary (150-200 chars)",
  "content": "Full HTML article content with proper h2/h3, paragraphs, and structure. Min 600 words.",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "meta_description": "Meta description 150-160 chars",
  "suggested_category": "one of: Social Media, Celebrities, Football, Technology, Trending, Entertainment"
}}"""

        message = client.messages.create(
            model='claude-opus-4-5',
            max_tokens=4000,
            messages=[{'role': 'user', 'content': prompt}]
        )

        import json
        content = message.content[0].text
        # Strip any accidental markdown
        content = content.strip()
        if content.startswith('```'):
            content = content.split('\n', 1)[1].rsplit('```', 1)[0]

        result = json.loads(content)
        return jsonify({'generated': result}), 200

    except Exception as e:
        return jsonify({'error': f'AI generation failed: {str(e)}'}), 500
