from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from datetime import datetime, timezone
from slugify import slugify
import bleach

from app.models.models import db, Article, Category, Tag, ArticleView
from app.middleware.auth_middleware import require_admin, require_role

articles_bp = Blueprint('articles', __name__)

ALLOWED_TAGS = bleach.sanitizer.ALLOWED_TAGS | {
    'p', 'br', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'img', 'figure', 'figcaption', 'blockquote',
    'ul', 'ol', 'li', 'hr', 'table', 'thead', 'tbody',
    'tr', 'th', 'td', 'div', 'span', 'iframe'
}
ALLOWED_ATTRS = {
    **bleach.sanitizer.ALLOWED_ATTRIBUTES,
    'img': ['src', 'alt', 'class', 'width', 'height'],
    'a': ['href', 'title', 'target', 'rel'],
    'iframe': ['src', 'width', 'height', 'frameborder', 'allowfullscreen'],
    '*': ['class', 'id', 'style'],
}


def generate_unique_slug(title, exclude_id=None):
    base_slug = slugify(title)
    slug = base_slug
    counter = 1
    while True:
        query = Article.query.filter_by(slug=slug)
        if exclude_id:
            query = query.filter(Article.id != exclude_id)
        if not query.first():
            return slug
        slug = f"{base_slug}-{counter}"
        counter += 1


# ─── Public Routes ────────────────────────────────────────────────────────────

@articles_bp.route('/public', methods=['GET'])
def get_public_articles():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 12, type=int)
    category = request.args.get('category')
    tag = request.args.get('tag')
    featured = request.args.get('featured', type=bool)
    trending = request.args.get('trending', type=bool)
    search = request.args.get('search', '')

    query = Article.query.filter_by(status='published')

    if category:
        cat = Category.query.filter_by(slug=category).first()
        if cat:
            query = query.filter_by(category_id=cat.id)

    if tag:
        t = Tag.query.filter_by(slug=tag).first()
        if t:
            query = query.filter(Article.tags.contains(t))

    if featured:
        query = query.filter_by(is_featured=True)

    if trending:
        query = query.filter_by(is_trending=True)

    if search:
        query = query.filter(
            db.or_(
                Article.title.ilike(f'%{search}%'),
                Article.summary.ilike(f'%{search}%'),
            )
        )

    query = query.order_by(Article.published_at.desc())
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'articles': [a.to_dict() for a in paginated.items],
        'total': paginated.total,
        'pages': paginated.pages,
        'current_page': page,
    }), 200


@articles_bp.route('/public/<slug>', methods=['GET'])
def get_public_article(slug):
    article = Article.query.filter_by(slug=slug, status='published').first_or_404()

    # Track view
    ip = request.environ.get('HTTP_X_FORWARDED_FOR', request.remote_addr)
    view = ArticleView(
        article_id=article.id,
        ip_address=ip[:45] if ip else None,
        user_agent=request.user_agent.string[:500] if request.user_agent else None,
        referrer=request.referrer[:500] if request.referrer else None,
    )
    db.session.add(view)
    article.view_count = (article.view_count or 0) + 1
    db.session.commit()

    # Related articles
    related = Article.query.filter(
        Article.status == 'published',
        Article.id != article.id,
        Article.category_id == article.category_id
    ).order_by(Article.published_at.desc()).limit(4).all()

    data = article.to_dict(full=True)
    data['related'] = [a.to_dict() for a in related]
    return jsonify({'article': data}), 200


@articles_bp.route('/public/trending', methods=['GET'])
def get_trending():
    limit = request.args.get('limit', 10, type=int)
    articles = Article.query.filter_by(status='published', is_trending=True)\
        .order_by(Article.trending_score.desc())\
        .limit(limit).all()
    return jsonify({'articles': [a.to_dict() for a in articles]}), 200


@articles_bp.route('/public/breaking', methods=['GET'])
def get_breaking():
    articles = Article.query.filter_by(status='published', is_breaking=True)\
        .order_by(Article.published_at.desc()).limit(10).all()
    return jsonify({'articles': [a.to_dict() for a in articles]}), 200


# ─── Admin Routes ─────────────────────────────────────────────────────────────

@articles_bp.route('/', methods=['GET'])
@jwt_required()
@require_admin
def get_articles():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    status = request.args.get('status', '')
    category = request.args.get('category', '')
    search = request.args.get('search', '')

    claims = get_jwt()
    user_id = int(get_jwt_identity())
    role = claims.get('role')

    query = Article.query
    # Editors can only see their own articles
    if role == 'editor':
        query = query.filter_by(author_id=user_id)

    if status:
        query = query.filter_by(status=status)
    if category:
        cat = Category.query.filter_by(slug=category).first()
        if cat:
            query = query.filter_by(category_id=cat.id)
    if search:
        query = query.filter(Article.title.ilike(f'%{search}%'))

    paginated = query.order_by(Article.created_at.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )

    return jsonify({
        'articles': [a.to_dict() for a in paginated.items],
        'total': paginated.total,
        'pages': paginated.pages,
        'current_page': page,
    }), 200


@articles_bp.route('/<int:article_id>', methods=['GET'])
@jwt_required()
@require_admin
def get_article(article_id):
    article = Article.query.get_or_404(article_id)
    return jsonify({'article': article.to_dict(full=True)}), 200


@articles_bp.route('/', methods=['POST'])
@jwt_required()
@require_admin
def create_article():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    user_id = int(get_jwt_identity())
    title = data.get('title', '').strip()
    if not title:
        return jsonify({'error': 'Title is required'}), 400

    content = data.get('content', '')
    content_type = data.get('content_type', 'rich')
    if content_type == 'html':
        content = bleach.clean(content, tags=ALLOWED_TAGS, attributes=ALLOWED_ATTRS)

    slug = generate_unique_slug(title)

    status = data.get('status', 'draft')
    published_at = None
    if status == 'published':
        published_at = datetime.now(timezone.utc)
    elif data.get('scheduled_at'):
        status = 'scheduled'
        published_at = None

    # Handle tags
    tag_names = data.get('tags', [])
    tags = []
    for tag_name in tag_names:
        tag_slug = slugify(tag_name)
        tag = Tag.query.filter_by(slug=tag_slug).first()
        if not tag:
            tag = Tag(name=tag_name, slug=tag_slug)
            db.session.add(tag)
        tags.append(tag)

    article = Article(
        title=title,
        slug=slug,
        summary=data.get('summary', ''),
        content=content,
        content_type=content_type,
        featured_image=data.get('featured_image', ''),
        featured_image_alt=data.get('featured_image_alt', ''),
        author_id=user_id,
        category_id=data.get('category_id'),
        status=status,
        is_featured=data.get('is_featured', False),
        is_trending=data.get('is_trending', False),
        is_breaking=data.get('is_breaking', False),
        meta_title=data.get('meta_title') or title,
        meta_description=data.get('meta_description') or data.get('summary', '')[:160],
        og_image=data.get('og_image') or data.get('featured_image', ''),
        published_at=published_at,
        scheduled_at=datetime.fromisoformat(data['scheduled_at']) if data.get('scheduled_at') else None,
        tags=tags,
    )
    db.session.add(article)
    db.session.commit()

    return jsonify({'article': article.to_dict(full=True), 'message': 'Article created'}), 201


@articles_bp.route('/<int:article_id>', methods=['PUT'])
@jwt_required()
@require_admin
def update_article(article_id):
    article = Article.query.get_or_404(article_id)
    data = request.get_json()

    claims = get_jwt()
    user_id = int(get_jwt_identity())
    role = claims.get('role')

    # Editors can only edit their own articles
    if role == 'editor' and article.author_id != user_id:
        return jsonify({'error': 'Permission denied'}), 403

    if 'title' in data:
        article.title = data['title']
        article.slug = generate_unique_slug(data['title'], exclude_id=article_id)

    if 'content' in data:
        content = data['content']
        if data.get('content_type') == 'html':
            content = bleach.clean(content, tags=ALLOWED_TAGS, attributes=ALLOWED_ATTRS)
        article.content = content

    fields = ['summary', 'content_type', 'featured_image', 'featured_image_alt',
              'category_id', 'is_featured', 'is_trending', 'is_breaking',
              'meta_title', 'meta_description', 'og_image', 'canonical_url']
    for field in fields:
        if field in data:
            setattr(article, field, data[field])

    if 'status' in data:
        old_status = article.status
        article.status = data['status']
        if data['status'] == 'published' and old_status != 'published':
            article.published_at = datetime.now(timezone.utc)

    if 'tags' in data:
        tags = []
        for tag_name in data['tags']:
            tag_slug = slugify(tag_name)
            tag = Tag.query.filter_by(slug=tag_slug).first()
            if not tag:
                tag = Tag(name=tag_name, slug=tag_slug)
                db.session.add(tag)
            tags.append(tag)
        article.tags = tags

    article.updated_at = datetime.now(timezone.utc)
    db.session.commit()

    return jsonify({'article': article.to_dict(full=True), 'message': 'Article updated'}), 200


@articles_bp.route('/<int:article_id>', methods=['DELETE'])
@jwt_required()
@require_admin
def delete_article(article_id):
    article = Article.query.get_or_404(article_id)
    claims = get_jwt()
    user_id = int(get_jwt_identity())
    role = claims.get('role')

    if role == 'editor' and article.author_id != user_id:
        return jsonify({'error': 'Permission denied'}), 403

    db.session.delete(article)
    db.session.commit()
    return jsonify({'message': 'Article deleted'}), 200
