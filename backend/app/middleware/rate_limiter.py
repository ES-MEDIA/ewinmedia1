"""
Simple in-memory rate limiter for the Flask API.
For production, use Flask-Limiter with Redis.
"""
from functools import wraps
from flask import request, jsonify
import time
from collections import defaultdict
import threading


class SimpleRateLimiter:
    """Thread-safe in-memory rate limiter."""

    def __init__(self):
        self._requests: dict = defaultdict(list)
        self._lock = threading.Lock()

    def is_allowed(self, key: str, limit: int, window: int) -> bool:
        """Check if request is allowed. limit = max requests per window (seconds)."""
        now = time.time()
        with self._lock:
            # Clean old entries
            self._requests[key] = [
                ts for ts in self._requests[key]
                if now - ts < window
            ]
            if len(self._requests[key]) >= limit:
                return False
            self._requests[key].append(now)
            return True


_limiter = SimpleRateLimiter()


def rate_limit(limit: int = 60, window: int = 60, per: str = 'ip'):
    """
    Decorator for rate limiting.
    Usage: @rate_limit(limit=10, window=60)  # 10 requests per minute
    """
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            if per == 'ip':
                key = request.environ.get('HTTP_X_FORWARDED_FOR', request.remote_addr) or 'unknown'
                key = f"{fn.__name__}:{key}"
            else:
                key = fn.__name__

            if not _limiter.is_allowed(key, limit, window):
                return jsonify({
                    'error': 'Too many requests. Please slow down.',
                    'retry_after': window
                }), 429
            return fn(*args, **kwargs)
        return wrapper
    return decorator


def apply_rate_limits(app):
    """Apply global rate limits to sensitive endpoints."""
    # This is called after blueprints are registered
    # For production, replace with Flask-Limiter + Redis
    pass
