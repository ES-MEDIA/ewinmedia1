from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, timezone
import bcrypt

from app.models.models import db, User
from app.middleware.auth_middleware import require_super_admin, require_admin

users_bp = Blueprint('users', __name__)


@users_bp.route('/', methods=['GET'])
@jwt_required()
@require_admin
def get_users():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    search = request.args.get('search', '')
    role_filter = request.args.get('role', '')

    query = User.query
    if search:
        query = query.filter(
            db.or_(
                User.full_name.ilike(f'%{search}%'),
                User.email.ilike(f'%{search}%')
            )
        )
    if role_filter:
        query = query.filter(User.role == role_filter)

    paginated = query.order_by(User.created_at.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )

    return jsonify({
        'users': [u.to_dict() for u in paginated.items],
        'total': paginated.total,
        'pages': paginated.pages,
        'current_page': page,
    }), 200


@users_bp.route('/', methods=['POST'])
@jwt_required()
@require_super_admin
def create_user():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    email = data.get('email', '').strip().lower()
    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Email already exists'}), 409

    password = data.get('password', '')
    if len(password) < 8:
        return jsonify({'error': 'Password must be at least 8 characters'}), 400

    password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

    user = User(
        full_name=data.get('full_name', ''),
        email=email,
        password_hash=password_hash,
        role=data.get('role', 'editor'),
        is_active=data.get('is_active', True),
    )
    db.session.add(user)
    db.session.commit()

    return jsonify({'user': user.to_dict(), 'message': 'User created successfully'}), 201


@users_bp.route('/<int:user_id>', methods=['GET'])
@jwt_required()
@require_admin
def get_user(user_id):
    user = User.query.get_or_404(user_id)
    return jsonify({'user': user.to_dict()}), 200


@users_bp.route('/<int:user_id>', methods=['PUT'])
@jwt_required()
@require_super_admin
def update_user(user_id):
    user = User.query.get_or_404(user_id)
    data = request.get_json()

    if 'full_name' in data:
        user.full_name = data['full_name']
    if 'email' in data:
        email = data['email'].strip().lower()
        existing = User.query.filter_by(email=email).first()
        if existing and existing.id != user_id:
            return jsonify({'error': 'Email already in use'}), 409
        user.email = email
    if 'role' in data:
        allowed_roles = ['super_admin', 'editor', 'moderator']
        if data['role'] not in allowed_roles:
            return jsonify({'error': 'Invalid role'}), 400
        user.role = data['role']
    if 'is_active' in data:
        user.is_active = bool(data['is_active'])
    if 'bio' in data:
        user.bio = data['bio']

    user.updated_at = datetime.now(timezone.utc)
    db.session.commit()

    return jsonify({'user': user.to_dict(), 'message': 'User updated'}), 200


@users_bp.route('/<int:user_id>/activate', methods=['PUT'])
@jwt_required()
@require_super_admin
def activate_user(user_id):
    user = User.query.get_or_404(user_id)
    user.is_active = True
    db.session.commit()
    return jsonify({'message': 'User activated'}), 200


@users_bp.route('/<int:user_id>/deactivate', methods=['PUT'])
@jwt_required()
@require_super_admin
def deactivate_user(user_id):
    user = User.query.get_or_404(user_id)
    user.is_active = False
    db.session.commit()
    return jsonify({'message': 'User deactivated'}), 200


@users_bp.route('/<int:user_id>/reset-password', methods=['PUT'])
@jwt_required()
@require_super_admin
def reset_password(user_id):
    user = User.query.get_or_404(user_id)
    data = request.get_json()
    new_password = data.get('password', '')

    if len(new_password) < 8:
        return jsonify({'error': 'Password must be at least 8 characters'}), 400

    user.password_hash = bcrypt.hashpw(
        new_password.encode('utf-8'), bcrypt.gensalt()
    ).decode('utf-8')
    db.session.commit()

    return jsonify({'message': 'Password reset successfully'}), 200


@users_bp.route('/<int:user_id>', methods=['DELETE'])
@jwt_required()
@require_super_admin
def delete_user(user_id):
    current_user_id = int(get_jwt_identity())
    if current_user_id == user_id:
        return jsonify({'error': 'Cannot delete your own account'}), 400

    user = User.query.get_or_404(user_id)
    db.session.delete(user)
    db.session.commit()
    return jsonify({'message': 'User deleted'}), 200
