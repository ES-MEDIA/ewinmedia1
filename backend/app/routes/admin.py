from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from app.middleware.auth_middleware import require_super_admin

admin_bp = Blueprint('admin', __name__)


@admin_bp.route('/recalculate-trending', methods=['POST'])
@jwt_required()
@require_super_admin
def recalculate_trending():
    """Manually trigger trending score recalculation."""
    try:
        from app.services.trending_service import calculate_trending_scores
        count = calculate_trending_scores()
        return jsonify({'message': f'Recalculated scores for {count} articles'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@admin_bp.route('/publish-scheduled', methods=['POST'])
@jwt_required()
@require_super_admin
def publish_scheduled():
    """Publish all articles whose scheduled_at <= now."""
    from datetime import datetime, timezone
    from app.models.models import db, Article

    now = datetime.now(timezone.utc)
    due = Article.query.filter(
        Article.status == 'scheduled',
        Article.scheduled_at <= now
    ).all()

    for a in due:
        a.status = 'published'
        a.published_at = a.scheduled_at

    db.session.commit()
    return jsonify({'message': f'Published {len(due)} scheduled articles'}), 200


@admin_bp.route('/stats/quick', methods=['GET'])
@jwt_required()
def quick_stats():
    """Fast stats for the dashboard header badge."""
    from app.models.models import Comment, Article

    pending = Comment.query.filter_by(status='pending').count()
    drafts = Article.query.filter_by(status='draft').count()
    return jsonify({'pending_comments': pending, 'draft_articles': drafts}), 200
