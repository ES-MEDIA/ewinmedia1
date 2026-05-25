from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from slugify import slugify

from app.models.models import db, Category, Tag, Comment, Advertisement
from app.middleware.auth_middleware import require_admin, require_super_admin, require_role

categories_bp = Blueprint('categories', __name__)
tags_bp = Blueprint('tags', __name__)
comments_bp = Blueprint('comments', __name__)
ads_bp = Blueprint('ads', __name__)


# ─── Categories ───────────────────────────────────────────────────────────────

@categories_bp.route('/', methods=['GET'])
def get_categories():
    cats = Category.query.filter_by(is_active=True).all()
    return jsonify({'categories': [c.to_dict() for c in cats]}), 200


@categories_bp.route('/admin', methods=['GET'])
@jwt_required()
@require_admin
def get_all_categories():
    cats = Category.query.all()
    return jsonify({'categories': [c.to_dict() for c in cats]}), 200


@categories_bp.route('/', methods=['POST'])
@jwt_required()
@require_admin
def create_category():
    data = request.get_json()
    name = data.get('name', '').strip()
    if not name:
        return jsonify({'error': 'Name required'}), 400

    slug = slugify(name)
    if Category.query.filter_by(slug=slug).first():
        return jsonify({'error': 'Category already exists'}), 409

    cat = Category(
        name=name, slug=slug,
        description=data.get('description', ''),
        color=data.get('color', '#e63946'),
        icon=data.get('icon', ''),
    )
    db.session.add(cat)
    db.session.commit()
    return jsonify({'category': cat.to_dict(), 'message': 'Category created'}), 201


@categories_bp.route('/<int:cat_id>', methods=['PUT'])
@jwt_required()
@require_admin
def update_category(cat_id):
    cat = Category.query.get_or_404(cat_id)
    data = request.get_json()
    for field in ['name', 'description', 'color', 'icon', 'is_active']:
        if field in data:
            setattr(cat, field, data[field])
    db.session.commit()
    return jsonify({'category': cat.to_dict()}), 200


@categories_bp.route('/<int:cat_id>', methods=['DELETE'])
@jwt_required()
@require_super_admin
def delete_category(cat_id):
    cat = Category.query.get_or_404(cat_id)
    db.session.delete(cat)
    db.session.commit()
    return jsonify({'message': 'Category deleted'}), 200


# ─── Tags ─────────────────────────────────────────────────────────────────────

@tags_bp.route('/', methods=['GET'])
def get_tags():
    tags = Tag.query.order_by(Tag.name).all()
    return jsonify({'tags': [t.to_dict() for t in tags]}), 200


# ─── Comments ─────────────────────────────────────────────────────────────────

@comments_bp.route('/public', methods=['POST'])
def submit_comment():
    data = request.get_json()
    from app.models.models import Article
    article = Article.query.filter_by(slug=data.get('article_slug'), status='published').first_or_404()

    ip = request.environ.get('HTTP_X_FORWARDED_FOR', request.remote_addr)
    comment = Comment(
        article_id=article.id,
        author_name=data.get('author_name', '').strip(),
        author_email=data.get('author_email', '').strip().lower(),
        content=data.get('content', '').strip()[:2000],
        status='pending',
        ip_address=ip[:45] if ip else None,
    )
    db.session.add(comment)
    db.session.commit()
    return jsonify({'message': 'Comment submitted for review'}), 201


@comments_bp.route('/public/<slug>', methods=['GET'])
def get_article_comments(slug):
    from app.models.models import Article
    article = Article.query.filter_by(slug=slug).first_or_404()
    comments = Comment.query.filter_by(
        article_id=article.id, status='approved'
    ).order_by(Comment.created_at.desc()).all()
    return jsonify({'comments': [c.to_dict() for c in comments]}), 200


@comments_bp.route('/', methods=['GET'])
@jwt_required()
@require_admin
def get_comments():
    page = request.args.get('page', 1, type=int)
    status = request.args.get('status', 'pending')
    query = Comment.query
    if status:
        query = query.filter_by(status=status)
    paginated = query.order_by(Comment.created_at.desc()).paginate(
        page=page, per_page=20, error_out=False
    )
    return jsonify({
        'comments': [c.to_dict() for c in paginated.items],
        'total': paginated.total,
        'pages': paginated.pages,
    }), 200


@comments_bp.route('/<int:comment_id>/approve', methods=['PUT'])
@jwt_required()
@require_role('super_admin', 'moderator')
def approve_comment(comment_id):
    comment = Comment.query.get_or_404(comment_id)
    comment.status = 'approved'
    # Update article comment count
    comment.article.comment_count = Comment.query.filter_by(
        article_id=comment.article_id, status='approved'
    ).count()
    db.session.commit()
    return jsonify({'message': 'Comment approved'}), 200


@comments_bp.route('/<int:comment_id>/reject', methods=['PUT'])
@jwt_required()
@require_role('super_admin', 'moderator')
def reject_comment(comment_id):
    comment = Comment.query.get_or_404(comment_id)
    comment.status = 'rejected'
    db.session.commit()
    return jsonify({'message': 'Comment rejected'}), 200


@comments_bp.route('/<int:comment_id>/spam', methods=['PUT'])
@jwt_required()
@require_role('super_admin', 'moderator')
def mark_spam(comment_id):
    comment = Comment.query.get_or_404(comment_id)
    comment.status = 'spam'
    db.session.commit()
    return jsonify({'message': 'Comment marked as spam'}), 200


@comments_bp.route('/<int:comment_id>', methods=['DELETE'])
@jwt_required()
@require_role('super_admin', 'moderator')
def delete_comment(comment_id):
    comment = Comment.query.get_or_404(comment_id)
    db.session.delete(comment)
    db.session.commit()
    return jsonify({'message': 'Comment deleted'}), 200


# ─── Ads ──────────────────────────────────────────────────────────────────────

@ads_bp.route('/public', methods=['GET'])
def get_public_ads():
    position = request.args.get('position')
    query = Advertisement.query.filter_by(is_active=True)
    if position:
        query = query.filter_by(position=position)
    ads = query.all()
    return jsonify({'ads': [a.to_dict() for a in ads]}), 200


@ads_bp.route('/', methods=['GET'])
@jwt_required()
@require_admin
def get_ads():
    ads = Advertisement.query.order_by(Advertisement.created_at.desc()).all()
    return jsonify({'ads': [a.to_dict() for a in ads]}), 200


@ads_bp.route('/', methods=['POST'])
@jwt_required()
@require_admin
def create_ad():
    data = request.get_json()
    ad = Advertisement(
        name=data.get('name', ''),
        position=data.get('position', ''),
        ad_type=data.get('ad_type', 'html'),
        content=data.get('content', ''),
        image_url=data.get('image_url', ''),
        link_url=data.get('link_url', ''),
        is_active=data.get('is_active', True),
    )
    db.session.add(ad)
    db.session.commit()
    return jsonify({'ad': ad.to_dict(), 'message': 'Ad created'}), 201


@ads_bp.route('/<int:ad_id>', methods=['PUT'])
@jwt_required()
@require_admin
def update_ad(ad_id):
    ad = Advertisement.query.get_or_404(ad_id)
    data = request.get_json()
    for field in ['name', 'position', 'ad_type', 'content', 'image_url', 'link_url', 'is_active']:
        if field in data:
            setattr(ad, field, data[field])
    db.session.commit()
    return jsonify({'ad': ad.to_dict()}), 200


@ads_bp.route('/<int:ad_id>', methods=['DELETE'])
@jwt_required()
@require_admin
def delete_ad(ad_id):
    ad = Advertisement.query.get_or_404(ad_id)
    db.session.delete(ad)
    db.session.commit()
    return jsonify({'message': 'Ad deleted'}), 200
