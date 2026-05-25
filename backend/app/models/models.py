from datetime import datetime, timezone
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import Text, JSON

db = SQLAlchemy()

# Many-to-many: articles <-> tags
article_tags = db.Table('article_tags',
    db.Column('article_id', db.Integer, db.ForeignKey('articles.id'), primary_key=True),
    db.Column('tag_id', db.Integer, db.ForeignKey('tags.id'), primary_key=True)
)


class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(50), nullable=False, default='editor')  # super_admin, editor, moderator
    is_active = db.Column(db.Boolean, default=True, nullable=False)
    avatar_url = db.Column(db.String(500))
    bio = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
    last_login = db.Column(db.DateTime)

    articles = db.relationship('Article', backref='author', lazy='dynamic')

    def to_dict(self, include_private=False):
        data = {
            'id': self.id,
            'full_name': self.full_name,
            'email': self.email,
            'role': self.role,
            'is_active': self.is_active,
            'avatar_url': self.avatar_url,
            'bio': self.bio,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'last_login': self.last_login.isoformat() if self.last_login else None,
        }
        return data


class Category(db.Model):
    __tablename__ = 'categories'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    slug = db.Column(db.String(120), nullable=False, unique=True, index=True)
    description = db.Column(db.Text)
    color = db.Column(db.String(20), default='#e63946')
    icon = db.Column(db.String(50))
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    articles = db.relationship('Article', backref='category', lazy='dynamic')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'slug': self.slug,
            'description': self.description,
            'color': self.color,
            'icon': self.icon,
            'is_active': self.is_active,
            'article_count': self.articles.filter_by(status='published').count()
        }


class Tag(db.Model):
    __tablename__ = 'tags'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False, unique=True)
    slug = db.Column(db.String(100), nullable=False, unique=True, index=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {'id': self.id, 'name': self.name, 'slug': self.slug}


class Article(db.Model):
    __tablename__ = 'articles'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(500), nullable=False)
    slug = db.Column(db.String(550), nullable=False, unique=True, index=True)
    summary = db.Column(db.Text)
    content = db.Column(db.Text, nullable=False)
    content_type = db.Column(db.String(20), default='rich')  # 'rich' or 'html'
    featured_image = db.Column(db.String(500))
    featured_image_alt = db.Column(db.String(255))

    # Relations
    author_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    category_id = db.Column(db.Integer, db.ForeignKey('categories.id'))
    tags = db.relationship('Tag', secondary=article_tags, backref='articles', lazy='subquery')

    # Status
    status = db.Column(db.String(20), default='draft', index=True)  # draft, published, scheduled, archived
    is_featured = db.Column(db.Boolean, default=False, index=True)
    is_trending = db.Column(db.Boolean, default=False, index=True)
    is_breaking = db.Column(db.Boolean, default=False)

    # SEO
    meta_title = db.Column(db.String(200))
    meta_description = db.Column(db.String(500))
    canonical_url = db.Column(db.String(500))
    og_image = db.Column(db.String(500))

    # Stats
    view_count = db.Column(db.Integer, default=0)
    share_count = db.Column(db.Integer, default=0)
    comment_count = db.Column(db.Integer, default=0)
    trending_score = db.Column(db.Float, default=0.0, index=True)

    # Timestamps
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
    published_at = db.Column(db.DateTime, index=True)
    scheduled_at = db.Column(db.DateTime)

    comments = db.relationship('Comment', backref='article', lazy='dynamic', cascade='all, delete-orphan')
    views = db.relationship('ArticleView', backref='article', lazy='dynamic', cascade='all, delete-orphan')

    def to_dict(self, full=False):
        data = {
            'id': self.id,
            'title': self.title,
            'slug': self.slug,
            'summary': self.summary,
            'featured_image': self.featured_image,
            'featured_image_alt': self.featured_image_alt,
            'status': self.status,
            'is_featured': self.is_featured,
            'is_trending': self.is_trending,
            'is_breaking': self.is_breaking,
            'view_count': self.view_count,
            'share_count': self.share_count,
            'comment_count': self.comment_count,
            'trending_score': self.trending_score,
            'published_at': self.published_at.isoformat() if self.published_at else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'scheduled_at': self.scheduled_at.isoformat() if self.scheduled_at else None,
            'author': self.author.to_dict() if self.author else None,
            'category': self.category.to_dict() if self.category else None,
            'tags': [t.to_dict() for t in self.tags],
            'meta_title': self.meta_title,
            'meta_description': self.meta_description,
            'og_image': self.og_image or self.featured_image,
        }
        if full:
            data['content'] = self.content
            data['content_type'] = self.content_type
            data['canonical_url'] = self.canonical_url
        return data


class Comment(db.Model):
    __tablename__ = 'comments'

    id = db.Column(db.Integer, primary_key=True)
    article_id = db.Column(db.Integer, db.ForeignKey('articles.id'), nullable=False)
    author_name = db.Column(db.String(120), nullable=False)
    author_email = db.Column(db.String(255), nullable=False)
    content = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(20), default='pending', index=True)  # pending, approved, rejected, spam
    ip_address = db.Column(db.String(45))
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'article_id': self.article_id,
            'article_title': self.article.title if self.article else None,
            'author_name': self.author_name,
            'author_email': self.author_email,
            'content': self.content,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class Advertisement(db.Model):
    __tablename__ = 'ads'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    position = db.Column(db.String(100), nullable=False, index=True)
    # Positions: header_banner, sidebar_top, sidebar_bottom, in_article, footer_banner, homepage_hero
    ad_type = db.Column(db.String(20), default='html')  # html, image, script
    content = db.Column(db.Text)  # HTML content or image URL
    image_url = db.Column(db.String(500))
    link_url = db.Column(db.String(500))
    is_active = db.Column(db.Boolean, default=True, index=True)
    start_date = db.Column(db.DateTime)
    end_date = db.Column(db.DateTime)
    impression_count = db.Column(db.Integer, default=0)
    click_count = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'position': self.position,
            'ad_type': self.ad_type,
            'content': self.content,
            'image_url': self.image_url,
            'link_url': self.link_url,
            'is_active': self.is_active,
            'start_date': self.start_date.isoformat() if self.start_date else None,
            'end_date': self.end_date.isoformat() if self.end_date else None,
            'impression_count': self.impression_count,
            'click_count': self.click_count,
        }


class ArticleView(db.Model):
    __tablename__ = 'article_views'

    id = db.Column(db.Integer, primary_key=True)
    article_id = db.Column(db.Integer, db.ForeignKey('articles.id'), nullable=False, index=True)
    ip_address = db.Column(db.String(45))
    user_agent = db.Column(db.String(500))
    referrer = db.Column(db.String(500))
    country = db.Column(db.String(100))
    viewed_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), index=True)


class Analytics(db.Model):
    __tablename__ = 'analytics'

    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.Date, nullable=False, unique=True, index=True)
    total_views = db.Column(db.Integer, default=0)
    unique_visitors = db.Column(db.Integer, default=0)
    new_articles = db.Column(db.Integer, default=0)
    new_comments = db.Column(db.Integer, default=0)
    top_articles = db.Column(JSON)  # JSON array of {id, title, views}
    traffic_sources = db.Column(JSON)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'date': self.date.isoformat(),
            'total_views': self.total_views,
            'unique_visitors': self.unique_visitors,
            'new_articles': self.new_articles,
            'new_comments': self.new_comments,
            'top_articles': self.top_articles or [],
            'traffic_sources': self.traffic_sources or {},
        }


class Newsletter(db.Model):
    __tablename__ = 'newsletter_subscribers'

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    is_active = db.Column(db.Boolean, default=True)
    subscribed_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
