from flask import Blueprint, request, jsonify, send_from_directory, Response, current_app
from flask_jwt_extended import jwt_required
from app.middleware.auth_middleware import require_admin
from app.services.upload_service import handle_upload

upload_bp = Blueprint('uploads', __name__)
seo_bp = Blueprint('seo', __name__)


@upload_bp.route('/', methods=['POST'])
@jwt_required()
@require_admin
def upload_image():
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    file = request.files['file']
    try:
        url = handle_upload(file)
        return jsonify({'url': url}), 200
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': 'Upload failed'}), 500


@upload_bp.route('/<filename>')
def serve_upload(filename):
    import os
    upload_folder = current_app.config['UPLOAD_FOLDER']
    return send_from_directory(upload_folder, filename)


# ─── SEO Routes ───────────────────────────────────────────────────────────────

@seo_bp.route('/sitemap.xml')
def sitemap():
    from app.models.models import Article, Category
    site_url = current_app.config.get('SITE_URL', 'https://trendworld.com')
    articles = Article.query.filter_by(status='published')\
        .order_by(Article.published_at.desc()).limit(1000).all()
    categories = Category.query.filter_by(is_active=True).all()

    xml = ['<?xml version="1.0" encoding="UTF-8"?>']
    xml.append('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')

    # Static pages
    static = ['', '/trending', '/about', '/contact']
    for path in static:
        xml.append(f'  <url><loc>{site_url}{path}</loc><changefreq>daily</changefreq><priority>0.8</priority></url>')

    # Categories
    for cat in categories:
        xml.append(f'  <url><loc>{site_url}/category/{cat.slug}</loc><changefreq>daily</changefreq><priority>0.7</priority></url>')

    # Articles
    for a in articles:
        lastmod = (a.updated_at or a.published_at).strftime('%Y-%m-%d') if a.updated_at or a.published_at else ''
        xml.append(
            f'  <url><loc>{site_url}/article/{a.slug}</loc>'
            f'<lastmod>{lastmod}</lastmod>'
            f'<changefreq>weekly</changefreq><priority>0.9</priority></url>'
        )

    xml.append('</urlset>')
    return Response('\n'.join(xml), mimetype='application/xml')


@seo_bp.route('/robots.txt')
def robots():
    site_url = current_app.config.get('SITE_URL', 'https://trendworld.com')
    content = f"""User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/admin/

Sitemap: {site_url}/sitemap.xml
"""
    return Response(content, mimetype='text/plain')


@seo_bp.route('/rss.xml')
def rss_feed():
    from app.models.models import Article
    site_url = current_app.config.get('SITE_URL', 'https://trendworld.com')
    articles = Article.query.filter_by(status='published')\
        .order_by(Article.published_at.desc()).limit(20).all()

    xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
        '<channel>',
        '<title>Trend World</title>',
        f'<link>{site_url}</link>',
        '<description>Trending news, social media, celebrities, football & tech</description>',
        '<language>en-us</language>',
    ]
    for a in articles:
        pub_date = a.published_at.strftime('%a, %d %b %Y %H:%M:%S +0000') if a.published_at else ''
        xml.append(f'<item><title><![CDATA[{a.title}]]></title>')
        xml.append(f'<link>{site_url}/article/{a.slug}</link>')
        xml.append(f'<description><![CDATA[{a.summary or ""}]]></description>')
        xml.append(f'<pubDate>{pub_date}</pubDate>')
        xml.append(f'<guid>{site_url}/article/{a.slug}</guid>')
        xml.append('</item>')

    xml.extend(['</channel>', '</rss>'])
    return Response('\n'.join(xml), mimetype='application/rss+xml')
