import os
from flask import Flask
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from flask_migrate import Migrate

from app.models.models import db
from app.config.settings import config


def create_app(config_name=None):
    if config_name is None:
        config_name = os.environ.get('FLASK_ENV', 'development')

    app = Flask(__name__)
    app.config.from_object(config.get(config_name, config['default']))

    # Extensions
    db.init_app(app)
    jwt = JWTManager(app)
    migrate = Migrate(app, db)
    CORS(app, origins=app.config['CORS_ORIGINS'], supports_credentials=True)

    # Ensure upload folder
    os.makedirs(app.config.get('UPLOAD_FOLDER', 'uploads'), exist_ok=True)

    # Register blueprints
    from app.routes.auth import auth_bp
    from app.routes.users import users_bp
    from app.routes.articles import articles_bp
    from app.routes.misc import categories_bp, tags_bp, comments_bp, ads_bp
    from app.routes.analytics import analytics_bp, ai_bp
    from app.routes.uploads import upload_bp, seo_bp
    from app.routes.newsletter import newsletter_bp
    from app.routes.admin import admin_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(users_bp, url_prefix='/api/admin/users')
    app.register_blueprint(articles_bp, url_prefix='/api/articles')
    app.register_blueprint(categories_bp, url_prefix='/api/categories')
    app.register_blueprint(tags_bp, url_prefix='/api/tags')
    app.register_blueprint(comments_bp, url_prefix='/api/comments')
    app.register_blueprint(ads_bp, url_prefix='/api/ads')
    app.register_blueprint(analytics_bp, url_prefix='/api/analytics')
    app.register_blueprint(ai_bp, url_prefix='/api/ai')
    app.register_blueprint(upload_bp, url_prefix='/api/upload')
    app.register_blueprint(newsletter_bp, url_prefix='/api/newsletter')
    app.register_blueprint(admin_bp, url_prefix='/api/admin/actions')
    app.register_blueprint(seo_bp)

    # Health check
    @app.route('/api/health')
    def health():
        return {'status': 'ok', 'service': 'Trend World API'}, 200

    @app.errorhandler(404)
    def not_found(e):
        return {'error': 'Not found'}, 404

    @app.errorhandler(500)
    def server_error(e):
        return {'error': 'Internal server error'}, 500

    # Patch reading_time into Article serializer
    from app.utils.patch_models import patch_article_model
    patch_article_model()

    # Create tables and seed super admin on first run
    with app.app_context():
        db.create_all()
        _seed_defaults()

    return app


def _seed_defaults():
    """Create default categories and super admin if not exist."""
    from app.models.models import User, Category
    import bcrypt

    # Super admin
    if not User.query.filter_by(role='super_admin').first():
        password = os.environ.get('SUPER_ADMIN_PASSWORD', 'Admin@123456')
        email = os.environ.get('SUPER_ADMIN_EMAIL', 'admin@trendworld.com')
        hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        admin = User(
            full_name='Super Admin',
            email=email,
            password_hash=hashed,
            role='super_admin',
            is_active=True,
        )
        db.session.add(admin)

    # Default categories
    default_categories = [
        {'name': 'Social Media', 'slug': 'social-media', 'color': '#6366f1', 'icon': 'share2'},
        {'name': 'Celebrities', 'slug': 'celebrities', 'color': '#f59e0b', 'icon': 'star'},
        {'name': 'Football', 'slug': 'football', 'color': '#10b981', 'icon': 'target'},
        {'name': 'Technology', 'slug': 'technology', 'color': '#3b82f6', 'icon': 'cpu'},
        {'name': 'Trending', 'slug': 'trending', 'color': '#e63946', 'icon': 'trending-up'},
        {'name': 'Entertainment', 'slug': 'entertainment', 'color': '#8b5cf6', 'icon': 'film'},
    ]
    for cat_data in default_categories:
        if not Category.query.filter_by(slug=cat_data['slug']).first():
            cat = Category(**cat_data)
            db.session.add(cat)

    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
