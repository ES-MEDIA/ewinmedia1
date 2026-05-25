"""
Patch reading_time into Article.to_dict() full mode.
Import and call patch_article_model() once at app startup.
"""
import re


def get_reading_time(content: str) -> int:
    """Returns estimated reading time in minutes (200 wpm)."""
    if not content:
        return 1
    text = re.sub(r'<[^>]+>', '', content)
    words = len(text.split())
    return max(1, round(words / 200))


def patch_article_model():
    """Monkey-patch reading_time into Article.to_dict when full=True."""
    from app.models.models import Article

    original_to_dict = Article.to_dict

    def patched_to_dict(self, full=False):
        data = original_to_dict(self, full=full)
        if full and self.content:
            data['reading_time'] = get_reading_time(self.content)
        return data

    Article.to_dict = patched_to_dict
