# 🌍 Trend World — Premium Media Platform

A full-stack, production-ready news & media platform built with **Flask + React + TypeScript**.

![Tech Stack](https://img.shields.io/badge/Flask-3.0-blue) ![React](https://img.shields.io/badge/React-18-61DAFB) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-38BDF8) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791)

---

## ✨ Features

### Public Website
- 🏠 **Homepage** — Hero featured article, breaking news ticker, trending section, most viewed, newsletter signup
- 📰 **Article Pages** — Rich content, SEO meta, social sharing, related articles, comments
- 📂 **Categories** — Social Media, Celebrities, Football, Technology, Trending, Entertainment
- 🔍 **Search** — Full-text article search
- 📱 **Responsive** — Mobile-first design

### Admin Dashboard
- 📊 **Analytics** — Views charts, category breakdown, top articles
- ✍️ **Article Editor** — TipTap rich text OR raw HTML mode, AI generation, image upload, scheduling
- 🤖 **AI Generator** — Claude AI-powered article generation (title, content, tags, SEO)
- 👥 **User Management** — Create/edit/deactivate users, role management, password reset
- 💬 **Comment Moderation** — Approve/reject/spam filtering
- 📢 **Advertisements** — Manage ad positions, HTML/image ads, enable/disable
- 🗂️ **Categories** — Create and manage article categories with custom colors

### Technical
- 🔐 JWT authentication with refresh tokens
- 🛡️ Role-based access control (Super Admin / Editor / Moderator)
- 🖼️ Image upload with WebP optimization (Local / Cloudinary / S3)
- 🗺️ Sitemap.xml, robots.txt, RSS feed
- 🏷️ OpenGraph, Twitter cards, JSON-LD NewsArticle schema
- 🐳 Docker + docker-compose ready

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 20+
- PostgreSQL 16
- Docker (optional)

### Option 1: Docker (Recommended)

```bash
# 1. Clone and configure
cp .env.example .env
# Edit .env with your values

# 2. Start everything
docker-compose up -d

# 3. Visit
# Frontend: http://localhost
# Backend API: http://localhost:5000
# Admin: http://localhost/admin/login
```

### Option 2: Manual Development

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env: set DATABASE_URL, SECRET_KEY, JWT_SECRET_KEY

python main.py
# API runs at http://localhost:5000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# Runs at http://localhost:5173
```

---

## 🔑 Default Admin Credentials

```
Email:    admin@trendworld.com
Password: Admin@123456
```

> ⚠️ Change these immediately in production via the `.env` file.

---

## 📁 Project Structure

```
trend-world/
├── backend/
│   ├── app/
│   │   ├── config/        # Settings
│   │   ├── models/        # SQLAlchemy models
│   │   ├── routes/        # Flask blueprints
│   │   ├── middleware/     # Auth decorators
│   │   ├── services/      # Upload service
│   │   └── __init__.py    # App factory
│   ├── requirements.txt
│   ├── main.py
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable UI
│   │   ├── pages/         # Route pages
│   │   │   ├── admin/     # Dashboard pages
│   │   │   └── public/    # Website pages
│   │   ├── store/         # Zustand stores
│   │   ├── lib/           # API client
│   │   └── types/         # TypeScript types
│   ├── package.json
│   └── Dockerfile
└── docker-compose.yml
```

---

## 🗃️ Database Schema

| Table | Description |
|-------|-------------|
| `users` | Admins/editors with roles |
| `articles` | Full articles with SEO fields |
| `categories` | Article categories |
| `tags` | Article tags (many-to-many) |
| `comments` | User comments with moderation |
| `ads` | Advertisement slots |
| `article_views` | Per-view analytics |
| `analytics` | Daily aggregated stats |
| `newsletter_subscribers` | Email subscribers |

---

## 🌐 API Endpoints

### Public
```
GET  /api/articles/public          # List published articles
GET  /api/articles/public/:slug    # Single article (tracks view)
GET  /api/articles/public/trending # Trending articles
GET  /api/articles/public/breaking # Breaking news
GET  /api/categories/              # All categories
GET  /api/ads/public?position=...  # Active ads by position
POST /api/comments/public          # Submit comment
GET  /api/comments/public/:slug    # Approved comments
POST /api/newsletter/subscribe     # Newsletter signup
GET  /sitemap.xml
GET  /robots.txt
GET  /rss.xml
```

### Admin (JWT Required)
```
POST /api/auth/login
POST /api/auth/refresh
GET  /api/auth/me

GET|POST       /api/articles/
GET|PUT|DELETE /api/articles/:id
GET|POST       /api/categories/
GET|POST       /api/ads/
GET            /api/comments/
PUT            /api/comments/:id/approve|reject|spam
DELETE         /api/comments/:id
GET            /api/analytics/overview
POST           /api/ai/generate
POST           /api/upload/

# Super Admin only:
GET|POST       /api/admin/users/
GET|PUT|DELETE /api/admin/users/:id
PUT            /api/admin/users/:id/activate|deactivate|reset-password
```

---

## ☁️ Deployment

### Railway / Render
1. Set environment variables from `.env.example`
2. Deploy backend as Python service: `gunicorn main:app`
3. Deploy frontend as static site after `npm run build`

### DigitalOcean / AWS / VPS
```bash
# With Docker
git clone your-repo
cp .env.example .env && nano .env
docker-compose up -d
```

### Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `SECRET_KEY` | Flask secret key |
| `JWT_SECRET_KEY` | JWT signing key |
| `STORAGE_MODE` | `local`, `cloudinary`, or `s3` |
| `CLOUDINARY_*` | Cloudinary credentials |
| `ANTHROPIC_API_KEY` | Claude AI key for article generation |
| `SUPER_ADMIN_EMAIL` | Initial admin email |
| `SUPER_ADMIN_PASSWORD` | Initial admin password |

---

## 🤖 AI Article Generator

Powered by **Anthropic Claude**. Set `ANTHROPIC_API_KEY` to enable.

Generates:
- SEO title (50–60 chars)
- Article headline
- Summary
- Full HTML article body (600+ words)
- Tags
- Meta description

---

## 📸 Image Storage

| Mode | Config |
|------|--------|
| `local` | Saves to `/uploads/`, served via Flask |
| `cloudinary` | Auto WebP + CDN delivery |
| `s3` | AWS S3 with public-read ACL |

All uploads are automatically compressed and converted to **WebP**.

---

## 🔒 Security

- **bcrypt** password hashing (cost factor 12)
- **JWT** access tokens (1h) + refresh tokens (30d)
- HTML content sanitized with **bleach**
- CORS restricted to configured origins
- Inactive accounts cannot login
- Role-based route protection

---

## 📄 License

MIT — Free to use for personal and commercial projects.
