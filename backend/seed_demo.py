#!/usr/bin/env python3
"""
Seed script — creates demo articles, categories, and sample ads.
Run after the database is initialized:
  cd backend && source venv/bin/activate && python seed_demo.py
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app
from app.models.models import db, User, Category, Article, Tag, Advertisement
from datetime import datetime, timezone, timedelta
from slugify import slugify as _slugify
import bcrypt

app = create_app('development')

DEMO_ARTICLES = [
    {
        "title": "Cristiano Ronaldo Breaks All-Time International Goals Record",
        "summary": "The Portuguese superstar has shattered yet another world record, cementing his legacy as the greatest goalscorer in football history.",
        "content": "<p>In a stunning display of athletic excellence, Cristiano Ronaldo has once again rewritten the history books...</p><h2>The Historic Moment</h2><p>The stadium erupted as Ronaldo's free-kick found the back of the net in the 78th minute...</p><h2>What This Means for Football</h2><p>This record represents not just personal achievement, but a benchmark that may stand for decades...</p>",
        "category": "football",
        "tags": ["ronaldo", "football", "record", "portugal"],
        "is_trending": True, "is_featured": True, "is_breaking": False,
    },
    {
        "title": "TikTok's New AI Feature Is Changing How We Consume Content",
        "summary": "The social media giant has rolled out a revolutionary AI-powered content discovery system that's already reshaping user behavior globally.",
        "content": "<p>TikTok's latest update introduces an unprecedented level of personalization powered by advanced machine learning algorithms...</p><h2>How It Works</h2><p>The new system analyzes over 100 behavioral signals to curate a hyper-personalized feed...</p>",
        "category": "social-media",
        "tags": ["tiktok", "ai", "social-media", "trending"],
        "is_trending": True, "is_featured": False, "is_breaking": True,
    },
    {
        "title": "Apple Announces Vision Pro 2 With Revolutionary Brain-Computer Interface",
        "summary": "Apple's second-generation spatial computing headset features a groundbreaking neural interface that allows control through thought alone.",
        "content": "<p>In its most ambitious product launch since the original iPhone, Apple has unveiled Vision Pro 2...</p><h2>Neural Interface Technology</h2><p>The device uses non-invasive sensors to detect neural patterns associated with intent...</p>",
        "category": "technology",
        "tags": ["apple", "vision-pro", "brain-computer-interface", "tech"],
        "is_trending": True, "is_featured": False, "is_breaking": False,
    },
    {
        "title": "Taylor Swift's 'Eras Tour' Film Breaks Streaming Records Worldwide",
        "summary": "The concert film documenting Taylor Swift's historic Eras Tour has shattered every streaming record in its first week of release.",
        "content": "<p>Taylor Swift's Eras Tour film has achieved what many thought impossible, surpassing 500 million streams in its opening week...</p>",
        "category": "celebrities",
        "tags": ["taylor-swift", "eras-tour", "streaming", "music"],
        "is_trending": False, "is_featured": False, "is_breaking": False,
    },
    {
        "title": "X (Twitter) Introduces Paid DMs Feature for Verified Users",
        "summary": "Elon Musk's platform continues its monetization push with a new feature allowing verified users to charge for direct message access.",
        "content": "<p>X has rolled out one of its most controversial features yet — paid DMs that allow verified users to monetize their inbox...</p>",
        "category": "social-media",
        "tags": ["twitter", "x", "elon-musk", "monetization"],
        "is_trending": False, "is_featured": False, "is_breaking": False,
    },
    {
        "title": "Champions League Draw: The Ties That Could Define This Season",
        "summary": "The Champions League knockout stage draw has produced some mouth-watering clashes that football fans are already counting down to.",
        "content": "<p>This year's Champions League knockout draw has set up some of the most anticipated ties in recent memory...</p>",
        "category": "football",
        "tags": ["champions-league", "football", "uefa", "draw"],
        "is_trending": True, "is_featured": False, "is_breaking": False,
    },
    {
        "title": "OpenAI GPT-5 Leak: What We Know So Far",
        "summary": "Leaked benchmarks and internal documents suggest GPT-5 could represent the biggest leap in AI capability since the release of ChatGPT.",
        "content": "<p>The AI community is buzzing with excitement following the leak of what appears to be internal OpenAI documentation about GPT-5...</p>",
        "category": "technology",
        "tags": ["openai", "gpt-5", "ai", "technology"],
        "is_trending": True, "is_featured": False, "is_breaking": False,
    },
    {
        "title": "Kim Kardashian's SKIMS Valued at $4 Billion in Latest Funding Round",
        "summary": "The shapewear brand co-founded by Kim Kardashian has reached a new milestone with its latest Series C funding round.",
        "content": "<p>SKIMS, the shapewear brand that Kim Kardashian launched in 2019, has officially achieved unicorn status and then some...</p>",
        "category": "celebrities",
        "tags": ["kim-kardashian", "skims", "business", "fashion"],
        "is_trending": False, "is_featured": False, "is_breaking": False,
    },
]

DEMO_ADS = [
    {
        "name": "Header Banner — Demo",
        "position": "header_banner",
        "ad_type": "html",
        "content": '<div style="background:linear-gradient(135deg,#1a1a2e,#16213e);border:1px solid #e63946/30;border-radius:12px;padding:16px;text-align:center;color:#f5f5f5;font-family:sans-serif"><span style="color:#e63946;font-weight:bold;font-size:18px">📢 ADVERTISEMENT</span><p style="margin:4px 0 0;color:#a0a0a0;font-size:12px">Your ad could be here. Contact ads@trendworld.com</p></div>',
        "is_active": True,
    },
    {
        "name": "Sidebar Top — Demo",
        "position": "sidebar_top",
        "ad_type": "html",
        "content": '<div style="background:linear-gradient(135deg,#1a1a2e,#16213e);border:1px solid #2a2a2a;border-radius:12px;padding:24px;text-align:center;color:#f5f5f5;font-family:sans-serif;height:240px;display:flex;flex-direction:column;justify-content:center"><span style="font-size:32px">💡</span><p style="color:#e63946;font-weight:bold;margin:8px 0">ADVERTISE HERE</p><p style="color:#a0a0a0;font-size:12px">300×250 Premium Slot</p></div>',
        "is_active": True,
    },
    {
        "name": "In-Article Banner — Demo",
        "position": "in_article",
        "ad_type": "html",
        "content": '<div style="background:linear-gradient(135deg,#1a1a2e,#16213e);border:1px solid #2a2a2a;border-radius:8px;padding:12px;text-align:center;color:#f5f5f5;font-family:sans-serif"><p style="color:#a0a0a0;font-size:11px;margin:0 0 4px;text-transform:uppercase;letter-spacing:2px">Advertisement</p><p style="color:#e63946;font-weight:bold;margin:0">728×90 Leaderboard Slot</p></div>',
        "is_active": True,
    },
]


def run():
    with app.app_context():
        print("🌍 Seeding Trend World demo data...\n")

        # Get super admin
        admin = User.query.filter_by(role='super_admin').first()
        if not admin:
            print("❌ No super admin found. Run the app first to create one.")
            return

        # Get categories
        cats = {c.slug: c for c in Category.query.all()}
        if not cats:
            print("❌ No categories found. Run the app first.")
            return

        # Create demo articles
        created = 0
        for a_data in DEMO_ARTICLES:
            slug = _slugify(a_data['title'])
            if Article.query.filter_by(slug=slug).first():
                print(f"  ⏭ Skip (exists): {a_data['title'][:50]}")
                continue

            cat = cats.get(a_data['category'])
            if not cat:
                print(f"  ⚠ Category not found: {a_data['category']}")

            tags = []
            for tag_name in a_data.get('tags', []):
                t = Tag.query.filter_by(slug=tag_name).first()
                if not t:
                    t = Tag(name=tag_name, slug=tag_name)
                    db.session.add(t)
                tags.append(t)

            pub_date = datetime.now(timezone.utc) - timedelta(hours=created * 3 + 1)

            article = Article(
                title=a_data['title'],
                slug=slug,
                summary=a_data['summary'],
                content=a_data['content'],
                content_type='html',
                featured_image=f"https://picsum.photos/seed/{slug[:10]}/1200/630",
                featured_image_alt=a_data['title'],
                author_id=admin.id,
                category_id=cat.id if cat else None,
                status='published',
                is_featured=a_data.get('is_featured', False),
                is_trending=a_data.get('is_trending', False),
                is_breaking=a_data.get('is_breaking', False),
                view_count=max(0, 1000 - created * 100 + (50 if a_data.get('is_trending') else 0)),
                trending_score=float(max(0, 200 - created * 20)),
                published_at=pub_date,
                meta_title=a_data['title'],
                meta_description=a_data['summary'][:160],
                tags=tags,
            )
            db.session.add(article)
            print(f"  ✅ Created: {a_data['title'][:60]}")
            created += 1

        # Create demo ads
        for ad_data in DEMO_ADS:
            if Advertisement.query.filter_by(name=ad_data['name']).first():
                continue
            ad = Advertisement(**ad_data)
            db.session.add(ad)
            print(f"  📢 Ad: {ad_data['name']}")

        db.session.commit()
        print(f"\n✅ Done! Created {created} articles and {len(DEMO_ADS)} demo ads.")
        print("\n🔑 Admin login:")
        print(f"   Email:    admin@trendworld.com")
        print(f"   Password: Admin@123456")
        print("\n🌐 Now start the app and visit http://localhost:5173")


if __name__ == '__main__':
    run()
