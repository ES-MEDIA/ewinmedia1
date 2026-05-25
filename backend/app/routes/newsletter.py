from flask import Blueprint, request, jsonify
from app.models.models import db, Newsletter

newsletter_bp = Blueprint('newsletter', __name__)

@newsletter_bp.route('/subscribe', methods=['POST'])
def subscribe():
    data = request.get_json()
    email = (data.get('email') or '').strip().lower()
    if not email or '@' not in email:
        return jsonify({'error': 'Valid email required'}), 400

    existing = Newsletter.query.filter_by(email=email).first()
    if existing:
        if not existing.is_active:
            existing.is_active = True
            db.session.commit()
        return jsonify({'message': 'Already subscribed!'}), 200

    sub = Newsletter(email=email)
    db.session.add(sub)
    db.session.commit()
    return jsonify({'message': 'Subscribed successfully!'}), 201
