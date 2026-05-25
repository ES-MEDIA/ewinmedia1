import re
import unicodedata
from datetime import datetime, timezone


def slugify(text: str) -> str:
    """Convert text to URL-friendly slug."""
    text = unicodedata.normalize('NFKD', text)
    text = text.encode('ascii', 'ignore').decode('ascii')
    text = re.sub(r'[^\w\s-]', '', text.lower())
    text = re.sub(r'[-\s]+', '-', text)
    return text.strip('-')


def paginate_query(query, page: int, per_page: int):
    """Helper to paginate a SQLAlchemy query."""
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)
    return {
        'items': paginated.items,
        'total': paginated.total,
        'pages': paginated.pages,
        'current_page': page,
        'has_next': paginated.has_next,
        'has_prev': paginated.has_prev,
    }


def now_utc():
    return datetime.now(timezone.utc)


def truncate(text: str, max_len: int = 160) -> str:
    if not text:
        return ''
    if len(text) <= max_len:
        return text
    return text[:max_len - 3].rsplit(' ', 1)[0] + '...'


def sanitize_html_basic(html: str) -> str:
    """Strip all tags - for plain text extraction."""
    clean = re.compile('<.*?>')
    return re.sub(clean, '', html)


def get_reading_time(content: str) -> int:
    """Estimate reading time in minutes (200 wpm average)."""
    plain = sanitize_html_basic(content)
    words = len(plain.split())
    return max(1, round(words / 200))


def is_valid_url(url: str) -> bool:
    pattern = re.compile(
        r'^https?://'
        r'(?:(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z]{2,6}\.?|'
        r'localhost|'
        r'\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})'
        r'(?::\d+)?'
        r'(?:/?|[/?]\S+)$', re.IGNORECASE)
    return bool(pattern.match(url))
