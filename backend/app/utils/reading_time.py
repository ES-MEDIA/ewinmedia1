"""
Patch: Add reading_time to Article.to_dict()
This file monkey-patches the model after import if needed,
or use it as a reference to add reading_time to articles API responses.
"""


def get_reading_time_from_content(content: str) -> int:
    import re
    clean = re.sub('<.*?>', '', content or '')
    words = len(clean.split())
    return max(1, round(words / 200))
